const { initMenu } = require('./utils/menuLoader');
const { getMenuMeta } = require('./utils/data');
const { getUser } = require('./utils/userStore');

App({
  globalData: {
    recipientName: '咖啡小助手',
    recipientEmail: '1369538692@qq.com',
    currentOrder: null,
    menuReady: true,
    menuMeta: null,
    userInfo: null,
    loginCode: ''
  },

  onLaunch() {
    try {
      if (wx.cloud) {
        const emailConfig = require('./utils/emailConfig');
        const opt = { traceUser: true };
        if (emailConfig.cloudEnv) opt.env = emailConfig.cloudEnv;
        wx.cloud.init(opt);
      }
    } catch (e) {
      // ignore
    }

    try {
      this.globalData.userInfo = getUser();

      const savedName = wx.getStorageSync('recipientName');
      if (savedName) {
        this.globalData.recipientName = savedName;
      }
      const savedEmail = wx.getStorageSync('recipientEmail');
      const defaultEmail = '1369538692@qq.com';
      if (savedEmail) {
        this.globalData.recipientEmail = savedEmail;
      } else {
        this.globalData.recipientEmail = defaultEmail;
        try {
          wx.setStorageSync('recipientEmail', defaultEmail);
        } catch (err) {
          // ignore
        }
      }
    } catch (e) {
      // ignore
    }

    const meta = getMenuMeta();
    this.globalData.menuMeta = meta;
    if (!wx.getStorageSync('recipientName') && meta.defaultRecipientName) {
      this.globalData.recipientName = meta.defaultRecipientName;
    }

    this.menuReadyPromise = initMenu()
      .then((result) => {
        this.globalData.menuMeta = result.meta;
        return result;
      })
      .catch((err) => {
        console.error('[app] 菜单初始化失败', err);
        return { meta: getMenuMeta(), updated: false };
      });
  },

  whenMenuReady() {
    return this.menuReadyPromise || Promise.resolve({ meta: getMenuMeta() });
  }
});
