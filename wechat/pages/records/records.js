const { getRecords, removeRecord } = require('../../utils/feedbackStore');

Page({
  data: {
    records: []
  },

  onShow() {
    this.setData({ records: getRecords() });
  },

  onPreview(e) {
    const { src, urls } = e.currentTarget.dataset;
    wx.previewImage({
      current: src,
      urls: urls || [src]
    });
  },

  onDelete(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '删除记录',
      content: '确定删除这条奖励记录吗？',
      success: (res) => {
        if (!res.confirm) return;
        removeRecord(id);
        this.setData({ records: getRecords() });
      }
    });
  }
});
