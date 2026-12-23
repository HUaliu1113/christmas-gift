const { buildOrderText } = require('../../utils/data');
const { sendOrderEmail, config } = require('../../utils/email');

const DEFAULT_EMAIL = (config && config.toEmail) || '1369538692@qq.com';

Page({
  data: {
    order: null,
    orderText: '',
    recipientName: '',
    recipientEmail: DEFAULT_EMAIL,
    sending: false
  },

  onShow() {
    const app = getApp();
    const order = app.globalData.currentOrder;
    const recipientName = app.globalData.recipientName || '建华';
    const recipientEmail =
      app.globalData.recipientEmail || DEFAULT_EMAIL;

    if (!order) {
      wx.showToast({ title: '暂无订单', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1000);
      return;
    }

    this.setData({
      order,
      recipientName,
      recipientEmail,
      orderText: buildOrderText(order, recipientName, recipientEmail)
    });
  },

  goHome() {
    wx.reLaunch({ url: '/pages/index/index' });
  },

  onConfirm() {
    const { order, orderText, recipientEmail, sending } = this.data;
    if (sending || !order) return;

    this.setData({ sending: true });
    wx.showLoading({ title: '发送中…', mask: true });

    sendOrderEmail({
      to: recipientEmail || DEFAULT_EMAIL,
      subject: `【Hello Miss Han】${order.brandName} · ${order.productName}`,
      body: orderText,
      fields: {
        动作: '确认点单',
        品牌: order.brandName || '',
        产品: order.productName || '',
        收件人: this.data.recipientName || '建华',
        邮箱: recipientEmail || DEFAULT_EMAIL
      }
    })
      .then(() => {
        wx.hideLoading();
        wx.showToast({
          title: '发送成功，耐心等待您的咖啡吧',
          icon: 'none',
          duration: 2200
        });
        setTimeout(() => this.goHome(), 2200);
      })
      .catch((err) => {
        wx.hideLoading();
        console.error('[email]', err);
        wx.showModal({
          title: '发送失败',
          content:
            (err && err.message) ||
            '邮件发送失败。体验版必须在公众平台配置 request 合法域名 https://api.web3forms.com',
          confirmText: '回首页',
          cancelText: '知道了',
          success: (res) => {
            if (res.confirm) this.goHome();
          }
        });
      })
      .then(() => {
        this.setData({ sending: false });
      });
  }
});
