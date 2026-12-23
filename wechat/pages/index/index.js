const {
  getBrands,
  getMenuMeta,
  pickRandom
} = require('../../utils/data');
const { isLoggedIn, getUser, clearUser } = require('../../utils/userStore');

function buildViewData() {
  const meta = getMenuMeta();
  const sourceMap = {
    local: '本地',
    cache: '缓存',
    remote: '远程'
  };
  return {
    brands: getBrands() || [],
    loading: false,
    menuVersion: meta.version || '',
    menuSource: sourceMap[meta.source] || meta.source || '',
    userInfo: getUser()
  };
}

function sleep(ms) {
  return new Promise(function (resolve) {
    setTimeout(resolve, ms);
  });
}

Page({
  data: {
    brands: [],
    menuSource: '',
    menuVersion: '',
    loading: false,
    randomPressed: false,
    userInfo: null,
    rolling: false,
    rollPhaseLabel: '',
    rollDisplay: '',
    rollLogo: '',
    rollHighlight: false
  },

  _rolling: false,
  _rollTimer: null,

  onLoad() {
    if (!isLoggedIn()) {
      wx.reLaunch({ url: '/pages/login/login' });
      return;
    }
    this.setData(buildViewData());
    this.refreshMenu();
  },

  onShow() {
    if (!isLoggedIn()) {
      wx.reLaunch({ url: '/pages/login/login' });
      return;
    }
    this.setData({ userInfo: getUser() });
    this.refreshMenu();
  },

  onUnload() {
    this.clearRollTimer();
  },

  onPullDownRefresh() {
    const app = getApp();
    const { initMenu } = require('../../utils/menuLoader');
    initMenu()
      .then((result) => {
        if (app.globalData) {
          app.globalData.menuMeta = result.meta;
        }
        this.setData(buildViewData());
        wx.showToast({
          title: result.updated ? '菜单已更新' : '已是最新',
          icon: result.updated ? 'success' : 'none'
        });
      })
      .catch(function () {
        wx.showToast({ title: '刷新失败', icon: 'none' });
      })
      .then(function () {
        wx.stopPullDownRefresh();
      });
  },

  refreshMenu() {
    const app = getApp();
    if (!app.whenMenuReady) {
      this.setData(buildViewData());
      return;
    }
    app.whenMenuReady().then(() => {
      this.setData(buildViewData());
    });
  },

  noop() {},

  clearRollTimer() {
    if (this._rollTimer) {
      clearTimeout(this._rollTimer);
      this._rollTimer = null;
    }
  },

  onBrandTap(e) {
    if (this._rolling) return;
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/pages/products/products?brandId=' + id
    });
  },

  onRandomPressStart() {
    this.setData({ randomPressed: true });
  },

  onRandomPressEnd() {
    this.setData({ randomPressed: false });
  },

  /**
   * 逐个闪过列表，最后停在 finalItem
   * @returns {Promise<void>}
   */
  runRollPhase(options) {
    const self = this;
    const items = options.items || [];
    const finalItem = options.finalItem;
    const ticks = options.ticks || 14;
    const getLabel = options.getLabel;
    const getLogo = options.getLogo || function () {
      return '';
    };

    return new Promise(function (resolve) {
      let i = 0;
      function tick() {
        const isLast = i >= ticks - 1;
        const item = isLast
          ? finalItem
          : items[Math.floor(Math.random() * items.length)];
        self.setData({
          rollDisplay: getLabel(item) || '',
          rollLogo: getLogo(item) || '',
          rollHighlight: isLast
        });
        if (isLast) {
          self._rollTimer = null;
          resolve();
          return;
        }
        // 前快后慢
        const progress = i / Math.max(ticks - 1, 1);
        const delay = 55 + Math.floor(progress * progress * 220);
        i += 1;
        self._rollTimer = setTimeout(tick, delay);
      }
      tick();
    });
  },

  async onRandomPick() {
    if (this._rolling) return;

    const brandList = (getBrands() || []).filter(function (b) {
      return b && b.products && b.products.length;
    });
    if (!brandList.length) {
      wx.showToast({ title: '暂无可选产品', icon: 'none' });
      return;
    }

    const finalBrand = pickRandom(brandList);
    const finalProduct = pickRandom(finalBrand.products);
    if (!finalBrand || !finalProduct) {
      wx.showToast({ title: '暂无可选产品', icon: 'none' });
      return;
    }

    this._rolling = true;
    this.clearRollTimer();
    this.setData({
      rolling: true,
      rollHighlight: false,
      rollPhaseLabel: '选择品牌',
      rollDisplay: brandList[0].name,
      rollLogo: brandList[0].logo || ''
    });

    try {
      await this.runRollPhase({
        items: brandList,
        finalItem: finalBrand,
        ticks: 16,
        getLabel: function (b) {
          return b.name;
        },
        getLogo: function (b) {
          return b.logo || '';
        }
      });

      await sleep(520);

      this.setData({
        rollHighlight: false,
        rollPhaseLabel: '选择咖啡',
        rollDisplay: finalBrand.products[0].name,
        rollLogo: finalBrand.logo || ''
      });

      await this.runRollPhase({
        items: finalBrand.products,
        finalItem: finalProduct,
        ticks: 14,
        getLabel: function (p) {
          return p.name;
        },
        getLogo: function () {
          return finalBrand.logo || '';
        }
      });

      await sleep(650);

      this.setData({ rolling: false });
      this._rolling = false;

      wx.navigateTo({
        url:
          '/pages/customize/customize?brandId=' +
          finalBrand.id +
          '&productId=' +
          finalProduct.id
      });
    } catch (e) {
      this.clearRollTimer();
      this.setData({ rolling: false });
      this._rolling = false;
      wx.showToast({ title: '随机失败', icon: 'none' });
    }
  },

  onOpenRecords() {
    wx.navigateTo({ url: '/pages/records/records' });
  },

  onOpenFeedback() {
    wx.navigateTo({ url: '/pages/feedback/feedback' });
  },

  onOpenGames() {
    wx.navigateTo({ url: '/pages/games/lobby/lobby' });
  },

  onLogout() {
    wx.showModal({
      title: '退出登录',
      content: '确定退出当前账号吗？',
      success: (res) => {
        if (!res.confirm) return;
        clearUser();
        getApp().globalData.userInfo = null;
        wx.reLaunch({ url: '/pages/login/login' });
      }
    });
  }
});
