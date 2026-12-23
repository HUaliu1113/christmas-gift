/**
 * 反馈照片：压缩后存 MantleDB，邮件里放可打开的网页链接
 */
(function (global) {
  'use strict';

  var NS = 'hello-miss-han-coffee';
  var BASE = 'https://mantledb.sh/v2/' + NS + '/photos/';
  // JSON 条目上限约 64KB，预留字段空间
  var MAX_JSON = 62000;

  function viewerUrl(id) {
    var u = new URL(location.href);
    u.hash = '#/photo?id=' + encodeURIComponent(id);
    // 去掉本地调试参数噪音
    u.searchParams.delete('_v');
    return u.toString();
  }

  function compressDataUrl(dataUrl, maxEdge, quality) {
    return new Promise(function (resolve) {
      if (!dataUrl || dataUrl.indexOf('data:image') !== 0) {
        resolve(null);
        return;
      }
      var img = new Image();
      img.onload = function () {
        var w = img.naturalWidth || img.width;
        var h = img.naturalHeight || img.height;
        var edge = Math.max(w, h);
        var scale = edge > maxEdge ? maxEdge / edge : 1;
        var cw = Math.max(1, Math.round(w * scale));
        var ch = Math.max(1, Math.round(h * scale));
        var canvas = document.createElement('canvas');
        canvas.width = cw;
        canvas.height = ch;
        var ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, cw, ch);
        ctx.drawImage(img, 0, 0, cw, ch);
        var q = quality;
        var out = canvas.toDataURL('image/jpeg', q);
        while (out.length > MAX_JSON - 80 && q > 0.28) {
          q = Math.max(0.28, q - 0.08);
          out = canvas.toDataURL('image/jpeg', q);
        }
        if (out.length > MAX_JSON - 80 && maxEdge > 480) {
          compressDataUrl(dataUrl, Math.floor(maxEdge * 0.75), q).then(resolve);
          return;
        }
        resolve(out);
      };
      img.onerror = function () {
        resolve(null);
      };
      img.src = dataUrl;
    });
  }

  function parseDataUrl(dataUrl) {
    var m = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(dataUrl || '');
    if (!m) return null;
    return { type: m[1], base64: m[2] };
  }

  function putPhoto(id, dataUrl) {
    var parsed = parseDataUrl(dataUrl);
    if (!parsed) return Promise.reject(new Error('照片格式无效'));
    var payload = {
      t: parsed.type || 'image/jpeg',
      b: parsed.base64,
      at: Date.now()
    };
    var body = JSON.stringify(payload);
    if (body.length > MAX_JSON) {
      return Promise.reject(new Error('照片过大，请换一张更小的图'));
    }
    return fetch(BASE + encodeURIComponent(id), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: body
    }).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (t) {
          throw new Error(
            (t && t.slice(0, 100)) || '照片上传失败（' + res.status + '）'
          );
        });
      }
      return { id: id, url: viewerUrl(id) };
    });
  }

  function getPhoto(id) {
    return fetch(BASE + encodeURIComponent(id), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    }).then(function (res) {
      if (!res.ok) throw new Error('照片不存在或已失效');
      return res.json();
    }).then(function (data) {
      if (!data || !data.b) throw new Error('照片数据损坏');
      return 'data:' + (data.t || 'image/jpeg') + ';base64,' + data.b;
    });
  }

  /**
   * @param {string[]} dataUrls
   * @returns {Promise<{id:string,url:string}[]>}
   */
  function uploadFeedbackImages(dataUrls) {
    var list = (dataUrls || []).filter(Boolean).slice(0, 3);
    if (!list.length) return Promise.resolve([]);

    var tasks = list.map(function (src, i) {
      return compressDataUrl(src, 960, 0.62).then(function (compressed) {
        if (!compressed) throw new Error('第' + (i + 1) + '张照片处理失败');
        var id =
          'ph_' +
          Date.now().toString(36) +
          '_' +
          i +
          '_' +
          Math.floor(Math.random() * 1e6).toString(36);
        return putPhoto(id, compressed);
      });
    });

    return Promise.all(tasks);
  }

  global.PhotoStore = {
    uploadFeedbackImages: uploadFeedbackImages,
    getPhoto: getPhoto,
    viewerUrl: viewerUrl
  };
})(window);
