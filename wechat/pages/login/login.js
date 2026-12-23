const { saveUser, isLoggedIn, getUser } = require('../../utils/userStore');

Page({
  data: {
    avatarUrl: '',
    nickName: '',
    loading: false
  },

  onShow() {
    if (isLoggedIn()) {
      wx.reLaunch({ url: '/pages/index/index' });
      return;
    }
    const user = getUser();
    if (user) {
      this.setData({
        avatarUrl: user.avatarUrl || '',
        nickName: user.nickName || ''
      });
    }
    // 静默获取登录凭证（有服务端时可换 openid）
    wx.login({
      success: (res) => {
        if (res.code) {
          getApp().globalData.loginCode = res.code;
        }
      }
    });
  },

  onChooseAvatar(e) {
    const url = e.detail && e.detail.avatarUrl;
    if (!url) return;
    // 头像临时路径持久化，避免失效
    const fs = wx.getFileSystemManager();
    const dest = `${wx.env.USER_DATA_PATH}/avatar_${Date.now()}.jpg`;
    fs.saveFile({
      tempFilePath: url,
      filePath: dest,
      success: () => {
        this.setData({ avatarUrl: dest });
      },
      fail: () => {
        fs.saveFile({
          tempFilePath: url,
          success: (res) => {
            this.setData({ avatarUrl: res.savedFilePath });
          },
          fail: () => {
            this.setData({ avatarUrl: url });
          }
        });
      }
    });
  },

  onNickInput(e) {
    this.setData({ nickName: e.detail.value || '' });
  },

  onNickBlur(e) {
    this.setData({ nickName: (e.detail.value || '').trim() });
  },

  onLogin() {
    const nickName = (this.data.nickName || '').trim();
    const avatarUrl = this.data.avatarUrl || '';

    if (!nickName) {
      wx.showToast({ title: '请填写昵称', icon: 'none' });
      return;
    }

    this.setData({ loading: true });

    wx.login({
      success: (res) => {
        const profile = saveUser({
          nickName,
          avatarUrl,
          loginAt: Date.now(),
          code: res.code || ''
        });
        getApp().globalData.userInfo = profile;
        wx.showToast({ title: '登录成功', icon: 'success' });
        setTimeout(() => {
          wx.reLaunch({ url: '/pages/index/index' });
        }, 400);
      },
      fail: () => {
        // 即使 login 失败，也允许本地资料登录进入
        const profile = saveUser({
          nickName,
          avatarUrl,
          loginAt: Date.now()
        });
        getApp().globalData.userInfo = profile;
        wx.reLaunch({ url: '/pages/index/index' });
      },
      complete: () => {
        this.setData({ loading: false });
      }
    });
  }
});
