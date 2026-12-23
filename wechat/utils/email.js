/**
 * 与 index.html 相同：仅用 Web3Forms
 * 任一 key 成功即返回，不再等其它通道
 */
const config = require('./emailConfig');
const { uploadFeedbackImages } = require('./cloudStorage');

function postWeb3Forms(accessKey, body, timeout) {
  return new Promise(function (resolve, reject) {
    wx.request({
      url: 'https://api.web3forms.com/submit',
      method: 'POST',
      header: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      data: Object.assign({ access_key: accessKey }, body),
      timeout: timeout || 12000,
      success: function (res) {
        const data = res.data || {};
        const ok =
          res.statusCode >= 200 &&
          res.statusCode < 300 &&
          (data.success === true || data.success === 'true');
        if (ok) {
          resolve({ channel: 'web3forms', data: data });
          return;
        }
        reject(
          new Error(
            (data && data.message) ||
              '接口返回失败（HTTP ' + res.statusCode + '）'
          )
        );
      },
      fail: function (err) {
        const msg = (err && (err.errMsg || err.message)) || '网络错误';
        if (
          msg.indexOf('domain list') >= 0 ||
          msg.indexOf('url not in domain') >= 0
        ) {
          reject(
            new Error('未配置合法域名 https://api.web3forms.com')
          );
          return;
        }
        reject(new Error(msg));
      }
    });
  });
}

/** 第一个成功的 key 立即返回 */
function submitFast(body, timeout) {
  const keys = (config.web3formsKeys || []).filter(Boolean);
  if (!keys.length) {
    return Promise.reject(new Error('未配置 Web3Forms access_key'));
  }

  const t = timeout || 12000;
  return new Promise(function (resolve, reject) {
    let pending = keys.length;
    let lastErr = null;
    let done = false;
    keys.forEach(function (key) {
      postWeb3Forms(key, body, t)
        .then(function (hit) {
          if (done) return;
          done = true;
          try {
            wx.setStorageSync(
              'last_email_ok',
              JSON.stringify({
                at: Date.now(),
                subject: body.subject,
                channel: hit.channel
              })
            );
          } catch (e) {}
          resolve({
            channels: hit.channel,
            data: hit.data,
            submitId: hit.channel
          });
        })
        .catch(function (err) {
          lastErr = err;
          pending -= 1;
          if (!done && pending === 0) {
            reject(lastErr || new Error('邮件发送失败'));
          }
        });
    });
  });
}

/**
 * @param {{ subject: string, body: string, fields?: object, images?: string[] }} options
 */
function sendOrderEmail(options) {
  const imagePaths = (options.images || []).filter(Boolean).slice(0, 3);
  const stamp = Date.now().toString().slice(-8);
  const when = new Date().toLocaleString('zh-CN', { hour12: false });
  const baseSubject = options.subject || '【Hello Miss Han】';
  const textSubject = baseSubject + ' #' + stamp;
  const message = String(options.body || '');
  const fields = options.fields || {};

  const uploadP = imagePaths.length
    ? uploadFeedbackImages(imagePaths).catch(function (err) {
        return { __uploadError: (err && err.message) || '照片上传失败' };
      })
    : Promise.resolve([]);

  return uploadP.then(function (listOrErr) {
    const uploadError =
      listOrErr && listOrErr.__uploadError ? listOrErr.__uploadError : '';
    const list = uploadError ? [] : listOrErr || [];

    let finalMessage = message;
    if (imagePaths.length) {
      if (list.length) {
        const lines = ['', '—— 照片链接 ——'];
        list.forEach(function (item) {
          lines.push('照片' + item.index + '：' + item.url);
        });
        finalMessage = message + '\n' + lines.join('\n');
      } else {
        finalMessage =
          message +
          '\n\n（共 ' +
          imagePaths.length +
          ' 张照片未能附上链接' +
          (uploadError ? '：' + uploadError : '') +
          '，请在小程序反馈记录查看）';
      }
    }

    const body = Object.assign(
      {
        subject: textSubject,
        from_name: config.fromName || 'Hello Miss Han',
        时间: when,
        message: finalMessage
      },
      fields
    );
    if (imagePaths.length) {
      body.照片数 = String(list.length || imagePaths.length);
    }

    return submitFast(body, 12000).then(function (result) {
      return {
        result: result,
        photoUploaded: list.length,
        photoLocal: imagePaths.length,
        uploadError: uploadError,
        subject: textSubject,
        channels: result.channels || '',
        submitId: result.submitId || ''
      };
    });
  });
}

module.exports = {
  sendOrderEmail: sendOrderEmail,
  config: config
};
