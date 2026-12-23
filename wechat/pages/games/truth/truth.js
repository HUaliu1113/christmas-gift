const QUESTIONS = require('../../../utils/truthQuestions');

const ITEM_H = 60;

Page({
  data: {
    total: QUESTIONS.length,
    reel: [],
    offsetY: 0,
    transition: 'none',
    spinning: false,
    result: '',
    selectedUid: -1
  },

  itemH: ITEM_H,

  onLoad() {
    try {
      const sys = wx.getSystemInfoSync();
      this.itemH = Math.round((120 / 750) * sys.windowWidth);
    } catch (e) {
      this.itemH = ITEM_H;
    }
    this.buildReel();
  },

  buildReel() {
    const rounds = 8;
    const reel = [];
    let uid = 0;
    for (let r = 0; r < rounds; r++) {
      for (let i = 0; i < QUESTIONS.length; i++) {
        reel.push({
          uid: uid++,
          text: QUESTIONS[i],
          qIndex: i
        });
      }
    }
    const startRound = 2;
    const startIndex = startRound * QUESTIONS.length;
    // 初始让中间高亮格对准某一题，但保持模糊
    const offsetY = -(startIndex * this.itemH - this.itemH);
    this.baseRound = startRound;
    this.setData({
      reel,
      offsetY,
      transition: 'none',
      result: '',
      selectedUid: -1
    });
  },

  onSpin() {
    if (this.data.spinning) return;
    const total = QUESTIONS.length;
    const targetQ = Math.floor(Math.random() * total);
    const extraRounds = 3 + Math.floor(Math.random() * 3);
    const stopIndex = (this.baseRound + extraRounds) * total + targetQ;
    const offsetY = -(stopIndex * this.itemH - this.itemH);
    const selectedUid = this.data.reel[stopIndex]
      ? this.data.reel[stopIndex].uid
      : -1;

    // 开始抽取：全部恢复模糊，不展示结果
    this.setData({
      spinning: true,
      result: '',
      selectedUid: -1,
      transition: 'none',
      offsetY: this.data.offsetY
    });

    setTimeout(() => {
      this.setData({
        transition: 'transform 3.6s cubic-bezier(0.12, 0.75, 0.12, 1)',
        offsetY
      });
    }, 40);

    setTimeout(() => {
      this.baseRound = this.baseRound + extraRounds;
      const finish = () => {
        this.setData({
          spinning: false,
          result: QUESTIONS[targetQ],
          selectedUid
        });
        wx.vibrateShort({ type: 'medium' });
      };

      if (this.baseRound > 4) {
        this.baseRound = 2;
        const resetIndex = this.baseRound * total + targetQ;
        const resetY = -(resetIndex * this.itemH - this.itemH);
        const resetUid = this.data.reel[resetIndex]
          ? this.data.reel[resetIndex].uid
          : selectedUid;
        this.setData({
          transition: 'none',
          offsetY: resetY,
          selectedUid: resetUid,
          spinning: false,
          result: QUESTIONS[targetQ]
        });
        wx.vibrateShort({ type: 'medium' });
      } else {
        finish();
      }
    }, 3700);
  }
});
