/** 游戏房间：本机双人同屏 + 房间号联机（本地通道模拟，同设备可测；跨设备需双方进入同一房间码并由主机同步） */

const ROOM_PREFIX = 'coffee_game_room_';

function randomRoomId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 6; i++) {
    s += chars[Math.floor(Math.random() * chars.length)];
  }
  return s;
}

function roomKey(roomId) {
  return ROOM_PREFIX + String(roomId || '').toUpperCase();
}

function getUserBrief() {
  const app = getApp();
  const u = (app && app.globalData && app.globalData.userInfo) || {};
  return {
    nickName: u.nickName || '玩家',
    avatarUrl: u.avatarUrl || ''
  };
}

function createRoom(gameType) {
  const roomId = randomRoomId();
  const host = getUserBrief();
  const room = {
    roomId,
    gameType,
    host,
    guest: null,
    status: 'waiting', // waiting | playing | finished
    turn: 'host',
    payload: {},
    updatedAt: Date.now()
  };
  wx.setStorageSync(roomKey(roomId), room);
  return room;
}

function readRoom(roomId) {
  try {
    return wx.getStorageSync(roomKey(roomId)) || null;
  } catch (e) {
    return null;
  }
}

function writeRoom(room) {
  room.updatedAt = Date.now();
  wx.setStorageSync(roomKey(room.roomId), room);
  return room;
}

function joinRoom(roomId) {
  const id = String(roomId || '').trim().toUpperCase();
  const room = readRoom(id);
  if (!room) return { ok: false, message: '房间不存在或已过期' };
  if (room.guest && room.guest.nickName) {
    // 允许同名重进
  }
  room.guest = getUserBrief();
  room.status = 'playing';
  writeRoom(room);
  return { ok: true, room };
}

function updatePayload(roomId, payloadPatch, extra) {
  const room = readRoom(roomId);
  if (!room) return null;
  room.payload = Object.assign({}, room.payload || {}, payloadPatch || {});
  if (extra) Object.assign(room, extra);
  return writeRoom(room);
}

module.exports = {
  randomRoomId,
  createRoom,
  readRoom,
  writeRoom,
  joinRoom,
  updatePayload,
  getUserBrief
};
