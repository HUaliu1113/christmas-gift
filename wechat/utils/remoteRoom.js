/**
 * 跨手机房间同步
 * 1) 优先微信云开发数据库 game_rooms（推荐，国内稳定）
 * 2) 其次 jsonblob（国外，可能被墙）
 */

function uuid() {
  return (
    'r' +
    Date.now().toString(36) +
    Math.random().toString(36).slice(2, 10)
  );
}

function request(options) {
  return new Promise(function (resolve, reject) {
    wx.request({
      url: options.url,
      method: options.method || 'GET',
      header: Object.assign(
        {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        options.header || {}
      ),
      data: options.data,
      timeout: 12000,
      success: function (res) {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res);
        } else {
          reject(new Error('http ' + res.statusCode));
        }
      },
      fail: reject
    });
  });
}

function ensureCloud() {
  if (!wx.cloud) return false;
  try {
    if (!ensureCloud._inited) {
      wx.cloud.init({ traceUser: true });
      ensureCloud._inited = true;
    }
    return true;
  } catch (e) {
    return false;
  }
}

function createByCloud(room) {
  return new Promise(function (resolve, reject) {
    if (!ensureCloud()) {
      reject(new Error('no cloud'));
      return;
    }
    const db = wx.cloud.database();
    db.collection('game_rooms')
      .add({ data: room })
      .then(function (res) {
        room.remoteId = res._id;
        room.syncType = 'cloud';
        resolve(room);
      })
      .catch(reject);
  });
}

function getByCloud(remoteId) {
  return new Promise(function (resolve, reject) {
    if (!ensureCloud()) {
      reject(new Error('no cloud'));
      return;
    }
    const db = wx.cloud.database();
    db.collection('game_rooms')
      .doc(remoteId)
      .get()
      .then(function (res) {
        const data = res.data || {};
        data.remoteId = remoteId;
        resolve(data);
      })
      .catch(reject);
  });
}

function updateByCloud(remoteId, room) {
  return new Promise(function (resolve, reject) {
    if (!ensureCloud()) {
      reject(new Error('no cloud'));
      return;
    }
    const db = wx.cloud.database();
    const data = Object.assign({}, room);
    delete data._id;
    db.collection('game_rooms')
      .doc(remoteId)
      .set({ data: data })
      .then(function () {
        resolve(room);
      })
      .catch(reject);
  });
}

/** 不依赖 Location 响应头：自己生成 id 再 PUT */
function createByJsonblob(room) {
  const id = uuid();
  const BASE = 'https://jsonblob.com/api/jsonBlob/' + id;
  return request({
    url: BASE,
    method: 'PUT',
    data: room
  }).then(function () {
    room.remoteId = id;
    room.syncType = 'jsonblob';
    return room;
  });
}

function getByJsonblob(remoteId) {
  return request({
    url: 'https://jsonblob.com/api/jsonBlob/' + remoteId,
    method: 'GET'
  }).then(function (res) {
    const data = res.data || {};
    data.remoteId = remoteId;
    return data;
  });
}

function updateByJsonblob(remoteId, room) {
  return request({
    url: 'https://jsonblob.com/api/jsonBlob/' + remoteId,
    method: 'PUT',
    data: room
  }).then(function () {
    return room;
  });
}

function createRemoteRoom(room) {
  return createByCloud(room).catch(function () {
    return createByJsonblob(room);
  });
}

function getRemoteRoom(remoteId) {
  // cloud 的 id 通常较长且不含我们 jsonblob 的前缀规律，两边都试
  return getByCloud(remoteId).catch(function () {
    return getByJsonblob(remoteId);
  });
}

function updateRemoteRoom(remoteId, room) {
  if (room && room.syncType === 'cloud') {
    return updateByCloud(remoteId, room).catch(function () {
      return updateByJsonblob(remoteId, room);
    });
  }
  if (room && room.syncType === 'jsonblob') {
    return updateByJsonblob(remoteId, room);
  }
  return updateByCloud(remoteId, room).catch(function () {
    return updateByJsonblob(remoteId, room);
  });
}

function mapRoomLocal(roomId, remoteId) {
  const map = wx.getStorageSync('coffee_remote_room_map') || {};
  map[String(roomId || '').toUpperCase()] = remoteId;
  wx.setStorageSync('coffee_remote_room_map', map);
}

function getRemoteIdByRoomId(roomId) {
  const map = wx.getStorageSync('coffee_remote_room_map') || {};
  return map[String(roomId || '').toUpperCase()] || '';
}

module.exports = {
  createRemoteRoom,
  getRemoteRoom,
  updateRemoteRoom,
  mapRoomLocal,
  getRemoteIdByRoomId,
  ensureCloud
};
