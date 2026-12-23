/**
 * 微信云开发云存储（底层腾讯云 COS，国内真机可用）
 */
const config = require('./emailConfig');

let inited = false;

function ensureCloud() {
  if (!wx.cloud) {
    return {
      ok: false,
      message: '当前基础库不支持云开发，请升级微信或开发者工具'
    };
  }
  try {
    if (!inited) {
      const opt = { traceUser: true };
      if (config.cloudEnv) opt.env = config.cloudEnv;
      wx.cloud.init(opt);
      inited = true;
    }
    return { ok: true };
  } catch (e) {
    return {
      ok: false,
      message: (e && e.message) || '云开发初始化失败'
    };
  }
}

function compressImage(path) {
  return new Promise(function (resolve) {
    if (!path) {
      resolve('');
      return;
    }
    wx.compressImage({
      src: path,
      quality: 60,
      compressedWidth: 1280,
      success: function (res) {
        resolve((res && res.tempFilePath) || path);
      },
      fail: function () {
        resolve(path);
      }
    });
  });
}

function uploadOne(filePath, index) {
  return new Promise(function (resolve, reject) {
    if (!filePath) {
      reject(new Error('file path invalid：本地图片路径为空'));
      return;
    }
    const extMatch = String(filePath).match(/\.[a-zA-Z0-9]+$/);
    const ext = (extMatch && extMatch[0]) || '.jpg';
    const bucket = (config.storageBucket || 'user-photo').replace(/\/$/, '');
    const cloudPath =
      bucket +
      '/feedback/' +
      Date.now() +
      '_' +
      index +
      '_' +
      Math.floor(Math.random() * 1e6) +
      ext;

    wx.cloud.uploadFile({
      cloudPath: cloudPath,
      filePath: filePath,
      success: function (res) {
        if (res.fileID) resolve(res.fileID);
        else reject(new Error('上传未返回 fileID'));
      },
      fail: function (err) {
        const msg = (err && (err.errMsg || err.message)) || '上传失败';
        if (
          msg.indexOf('-601034') >= 0 ||
          msg.indexOf('没有权限') >= 0 ||
          msg.indexOf('开通云开发') >= 0
        ) {
          reject(
            new Error(
              '未开通云开发。请在微信开发者工具顶部点「云开发」开通环境，并把环境 ID 填进 utils/emailConfig.js 的 cloudEnv'
            )
          );
          return;
        }
        if (
          msg.indexOf('PERMISSION') >= 0 ||
          msg.indexOf('permission') >= 0 ||
          msg.indexOf('RLS') >= 0
        ) {
          reject(
            new Error(
              '存储权限不足。请在云开发 SQL 工作台执行 cloud-storage-rls.sql'
            )
          );
          return;
        }
        reject(new Error(msg));
      }
    });
  });
}

function getTempUrls(fileIDs) {
  return new Promise(function (resolve, reject) {
    if (!fileIDs.length) {
      resolve([]);
      return;
    }
    wx.cloud.getTempFileURL({
      fileList: fileIDs,
      success: function (res) {
        const list = (res.fileList || [])
          .map(function (item, i) {
            if (item.status === 0 && item.tempFileURL) {
              return { index: i + 1, url: item.tempFileURL, fileID: item.fileID };
            }
            return null;
          })
          .filter(Boolean);
        resolve(list);
      },
      fail: function (err) {
        reject(new Error((err && (err.errMsg || err.message)) || '获取图片链接失败'));
      }
    });
  });
}

/**
 * 压缩并上传到云存储，返回可放进邮件的 https 临时链接（约 2 小时有效）
 * @param {string[]} paths 本地临时路径
 */
function uploadFeedbackImages(paths) {
  const list = (paths || []).filter(Boolean).slice(0, 3);
  if (!list.length) return Promise.resolve([]);

  const ready = ensureCloud();
  if (!ready.ok) {
    return Promise.reject(new Error(ready.message));
  }

  return Promise.all(
    list.map(function (path, index) {
      return compressImage(path).then(function (compressed) {
        return uploadOne(compressed, index + 1);
      });
    })
  ).then(function (fileIDs) {
    return getTempUrls(fileIDs);
  });
}

module.exports = {
  ensureCloud: ensureCloud,
  uploadFeedbackImages: uploadFeedbackImages
};
