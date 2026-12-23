const STORAGE_KEY = 'coffee_feedback_records_v1';

function readAll() {
  try {
    const list = wx.getStorageSync(STORAGE_KEY);
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

function writeAll(list) {
  wx.setStorageSync(STORAGE_KEY, list || []);
}

/** 把临时图片保存到本地用户目录，避免临时路径失效 */
function persistImage(tempPath) {
  return new Promise(function (resolve, reject) {
    const fs = wx.getFileSystemManager();
    const ext = (/\.\w+$/.exec(tempPath) || ['.jpg'])[0];
    const dest =
      `${wx.env.USER_DATA_PATH}/feedback_${Date.now()}_${Math.floor(
        Math.random() * 10000
      )}${ext}`;
    fs.saveFile({
      tempFilePath: tempPath,
      filePath: dest,
      success: function () {
        resolve(dest);
      },
      fail: function () {
        // 部分基础库 saveFile 不支持自定义 filePath，退回默认
        fs.saveFile({
          tempFilePath: tempPath,
          success: function (res) {
            resolve(res.savedFilePath);
          },
          fail: reject
        });
      }
    });
  });
}

function persistImages(tempPaths) {
  const tasks = (tempPaths || []).map(function (p) {
    return persistImage(p);
  });
  return Promise.all(tasks);
}

function addRecord(record) {
  const list = readAll();
  list.unshift(record);
  // 最多保留 50 条
  writeAll(list.slice(0, 50));
  return record;
}

function getRecords() {
  return readAll();
}

function removeRecord(id) {
  const list = readAll().filter(function (r) {
    return r.id !== id;
  });
  writeAll(list);
}

module.exports = {
  persistImages,
  addRecord,
  getRecords,
  removeRecord
};
