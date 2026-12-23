const STORAGE_KEY = 'coffee_user_profile_v1';

function getUser() {
  try {
    const user = wx.getStorageSync(STORAGE_KEY);
    if (user && user.nickName) return user;
  } catch (e) {
    // ignore
  }
  return null;
}

function saveUser(user) {
  const profile = {
    nickName: (user.nickName || '').trim(),
    avatarUrl: user.avatarUrl || '',
    loginAt: user.loginAt || Date.now()
  };
  wx.setStorageSync(STORAGE_KEY, profile);
  return profile;
}

function clearUser() {
  try {
    wx.removeStorageSync(STORAGE_KEY);
  } catch (e) {
    // ignore
  }
}

function isLoggedIn() {
  const user = getUser();
  return !!(user && user.nickName);
}

module.exports = {
  getUser,
  saveUser,
  clearUser,
  isLoggedIn
};
