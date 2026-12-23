const DICE_EMOJI = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
const RPS_MAP = { rock: '✊', scissors: '✌️', paper: '✋' };

function titleOf(type) {
  if (type === 'dice') return '色子比大小';
  if (type === 'rps') return '猜拳对战';
  return '小游戏';
}

function rpsWinner(a, b) {
  if (a === b) return 0;
  if (
    (a === 'rock' && b === 'scissors') ||
    (a === 'scissors' && b === 'paper') ||
    (a === 'paper' && b === 'rock')
  ) {
    return 1;
  }
  return 2;
}

Page({
  data: {
    type: 'dice',
    gameTitle: '',
    mode: 'local2p',
    rolling: false,
    diceTurn: '',
    diceP1: '',
    diceP2: '',
    diceScore1: '',
    diceScore2: '',
    canPlayP1: true,
    canPlayP2: true,
    rps1: '',
    rps2: '',
    rpsShow1: '❔',
    rpsShow2: '❔',
    resultText: ''
  },

  onLoad(query) {
    let type = query.type || 'dice';
    if (type === 'wheel') type = 'dice';
    this.setData({
      type,
      gameTitle: titleOf(type)
    });
    wx.setNavigationBarTitle({ title: titleOf(type) });
    this.applyModeRights();
  },

  onSwitchMode(e) {
    const mode = e.currentTarget.dataset.mode;
    if (mode !== 'local2p' && mode !== 'solo') return;
    this.setData({ mode, resultText: '' });
    this.onReset();
    this.applyModeRights();
  },

  applyModeRights() {
    const solo = this.data.mode === 'solo';
    this.setData({
      canPlayP1: true,
      canPlayP2: !solo
    });
  },

  onDiceRoll(e) {
    const who = e.currentTarget.dataset.who;
    if (this.data.rolling) return;

    this.setData({ rolling: true, diceTurn: who, resultText: '' });
    let n = 0;
    const timer = setInterval(() => {
      n += 1;
      const face = DICE_EMOJI[Math.floor(Math.random() * 6)];
      if (who === 'p1') this.setData({ diceP1: face });
      else this.setData({ diceP2: face });
      if (n > 10) {
        clearInterval(timer);
        const score = Math.floor(Math.random() * 6) + 1;
        if (who === 'p1') {
          this.setData({
            diceP1: DICE_EMOJI[score - 1],
            diceScore1: score,
            rolling: false,
            diceTurn: ''
          });
        } else {
          this.setData({
            diceP2: DICE_EMOJI[score - 1],
            diceScore2: score,
            rolling: false,
            diceTurn: ''
          });
        }

        if (this.data.mode === 'solo' && who === 'p1') {
          setTimeout(() => this.soloDiceReply(), 400);
        } else {
          this.tryDiceSettle();
        }
      }
    }, 80);
  },

  soloDiceReply() {
    const score = Math.floor(Math.random() * 6) + 1;
    this.setData({
      diceP2: DICE_EMOJI[score - 1],
      diceScore2: score
    });
    this.tryDiceSettle();
  },

  tryDiceSettle() {
    const s1 = Number(this.data.diceScore1);
    const s2 = Number(this.data.diceScore2);
    if (!s1 || !s2) return;
    let resultText = '平局！';
    if (s1 > s2) resultText = '玩家1 胜！';
    if (s2 > s1) resultText = '玩家2 胜！';
    if (this.data.mode === 'solo') {
      resultText = s1 > s2 ? '你赢了！' : s1 < s2 ? '电脑赢了' : '平局！';
    }
    this.setData({ resultText });
  },

  onRpsPick(e) {
    const who = e.currentTarget.dataset.who;
    const choice = e.currentTarget.dataset.choice;
    if (who === 'p1') {
      this.setData({ rps1: choice, rpsShow1: '已选', resultText: '' });
    } else {
      this.setData({ rps2: choice, rpsShow2: '已选', resultText: '' });
    }

    if (this.data.mode === 'solo' && who === 'p1') {
      const ai = ['rock', 'scissors', 'paper'][Math.floor(Math.random() * 3)];
      this.setData({ rps2: ai });
      this.revealRps(choice, ai);
      return;
    }

    const r1 = who === 'p1' ? choice : this.data.rps1;
    const r2 = who === 'p2' ? choice : this.data.rps2;
    if (r1 && r2) this.revealRps(r1, r2);
  },

  revealRps(r1, r2) {
    const w = rpsWinner(r1, r2);
    let resultText = '平局！';
    if (w === 1) resultText = this.data.mode === 'solo' ? '你赢了！' : '玩家1 胜！';
    if (w === 2) resultText = this.data.mode === 'solo' ? '电脑赢了' : '玩家2 胜！';
    this.setData({
      rpsShow1: RPS_MAP[r1],
      rpsShow2: RPS_MAP[r2],
      resultText
    });
  },

  onReset() {
    this.setData({
      rolling: false,
      diceTurn: '',
      diceP1: '',
      diceP2: '',
      diceScore1: '',
      diceScore2: '',
      rps1: '',
      rps2: '',
      rpsShow1: '❔',
      rpsShow2: '❔',
      resultText: ''
    });
    this.applyModeRights();
  }
});
