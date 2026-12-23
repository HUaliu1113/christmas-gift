const { persistImages, addRecord } = require('../../utils/feedbackStore');
const { buildOrderText } = require('../../utils/data');
const { sendOrderEmail } = require('../../utils/email');

function nowText() {
  const now = new Date();
  const pad = (n) => (n < 10 ? `0${n}` : `${n}`);
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(
    now.getHours()
  )}:${pad(now.getMinutes())}`;
}

Page({
  data: {
    order: null,
    images: [],
    note: '',
    busy: false,
    recipientName: ''
  },

  onLoad() {
    const app = getApp();
    this.setData({
      order: app.globalData.currentOrder || null,
      recipientName: app.globalData.recipientName || '建华'
    });
  },

  onNoteInput(e) {
    this.setData({ note: e.detail.value });
  },

  onChooseImage() {
    const remain = 6 - this.data.images.length;
    if (remain <= 0) return;

    wx.chooseMedia({
      count: remain,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      sizeType: ['compressed'],
      success: (res) => {
        const paths = (res.tempFiles || []).map((f) => f.tempFilePath);
        this.setData({
          images: this.data.images.concat(paths).slice(0, 6)
        });
      }
    });
  },

  onRemoveImage(e) {
    const index = e.currentTarget.dataset.index;
    const images = this.data.images.slice();
    images.splice(index, 1);
    this.setData({ images });
  },

  onPreview(e) {
    const src = e.currentTarget.dataset.src;
    wx.previewImage({
      current: src,
      urls: this.data.images
    });
  },

  buildFeedbackText() {
    const app = getApp();
    const { order, note, images } = this.data;
    const lines = ['【拍照奖励】'];
    if (order) {
      lines.push(
        buildOrderText(
          order,
          app.globalData.recipientName || '',
          app.globalData.recipientEmail || ''
        )
      );
    } else {
      lines.push('（未关联本次点单）');
    }
    lines.push(
      `说点什么：${note || '（无）'}`,
      `照片：${images.length} 张`,
      `时间：${nowText()}`
    );
    return lines.join('\n');
  },

  async createRecord(extra) {
    const { order, images, note } = this.data;
    let savedImages = [];
    if (images.length) {
      try {
        savedImages = await persistImages(images);
      } catch (e) {
        savedImages = [];
      }
    }
    const record = {
      id: `fb_${Date.now()}`,
      createdAt: nowText(),
      order: order
        ? {
            brandName: order.brandName,
            productName: order.productName,
            selections: order.selections || [],
            remark: order.remark || ''
          }
        : {
            brandName: '未关联订单',
            productName: '',
            selections: [],
            remark: ''
          },
      note: (note || '').trim(),
      images: savedImages,
      ...extra
    };
    addRecord(record);
    return record;
  },

  onSendEmail() {
    if (this.data.busy) return;
    if (!this.data.images.length && !(this.data.note || '').trim()) {
      wx.showToast({ title: '请先拍照或说点什么', icon: 'none' });
      return;
    }
    this.setData({ busy: true });
    wx.showLoading({ title: '发送中…', mask: true });

    const text = this.buildFeedbackText();
    const order = this.data.order;
    const images = this.data.images.slice(0, 3);

    sendOrderEmail({
      subject: order
        ? `【Hello Miss Han】拍照奖励 ${order.brandName} · ${order.productName}`
        : '【Hello Miss Han】拍照奖励',
      body: text,
      images: images,
      fields: {
        动作: '确认点单',
        品牌: (order && order.brandName) || '',
        产品: (order && order.productName) || '拍照奖励',
        收件人: this.data.recipientName || '建华',
        邮箱: '1369538692@qq.com'
      }
    })
      .then((info) => {
        wx.hideLoading();
        wx.showToast({
          title: info.photoUploaded
            ? '已发送（含照片）'
            : '发送成功',
          icon: 'success',
          duration: 1800
        });
        // 本地存档不挡成功提示
        this.createRecord({
          sentToContact: true,
          emailSubject: info.subject
        }).catch(function () {});
        this.setData({ busy: false });
      })
      .catch((err) => {
        wx.hideLoading();
        console.error(err);
        this.createRecord({ sentToContact: false }).catch(function () {});
        wx.showModal({
          title: '发送失败',
          content: (err && err.message) || '发送失败',
          showCancel: false
        });
        this.setData({ busy: false });
      });
  },

  onSaveRecord() {
    if (this.data.busy) return;
    if (!this.data.images.length && !(this.data.note || '').trim()) {
      wx.showToast({ title: '请先拍照或说点什么', icon: 'none' });
      return;
    }
    this.setData({ busy: true });

    this.createRecord({ sentToContact: false })
      .then(() => {
        wx.showToast({ title: '已保存记录', icon: 'success' });
        setTimeout(() => {
          wx.redirectTo({ url: '/pages/records/records' });
        }, 600);
      })
      .catch((err) => {
        console.error(err);
        wx.showToast({ title: '保存失败', icon: 'none' });
        this.setData({ busy: false });
      });
  },

  onSkip() {
    wx.navigateBack({
      fail: () => wx.reLaunch({ url: '/pages/index/index' })
    });
  }
});
