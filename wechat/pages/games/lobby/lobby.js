const truthQuestions = require('../../../utils/truthQuestions');

Page({
  data: {
    truthCount: Array.isArray(truthQuestions) ? truthQuestions.length : 0
  },

  onShow() {
    this.setData({
      truthCount: Array.isArray(truthQuestions) ? truthQuestions.length : 0
    });
  },

  onOpenGame(e) {
    const type = e.currentTarget.dataset.type;
    wx.navigateTo({
      url: '/pages/games/play/play?type=' + type
    });
  },

  onOpenTruth() {
    wx.navigateTo({
      url: '/pages/games/truth/truth'
    });
  }
});
