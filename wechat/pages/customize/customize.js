const {
  getProduct,
  buildOptionGroups,
  formatPrice
} = require('../../utils/data');

Page({
  data: {
    brand: null,
    product: null,
    optionGroups: [],
    selected: {},
    remark: '',
    priceText: '',
    canSubmit: false
  },

  onLoad(query) {
    const result = getProduct(query.brandId, query.productId);
    if (!result) {
      wx.showToast({ title: '产品不存在', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1200);
      return;
    }

    const { brand, product } = result;
    const optionGroups = buildOptionGroups(product.options);
    const selected = {};

    // 默认选中每组第一项（必选组）
    optionGroups.forEach((group) => {
      if (group.required && group.choices.length) {
        selected[group.key] = group.choices[0].id;
      }
    });

    this.setData({
      brand,
      product,
      optionGroups,
      selected,
      priceText: formatPrice(product.price)
    });
    this.updateCanSubmit();
    wx.setNavigationBarTitle({ title: product.name });
  },

  onSelect(e) {
    const { key, id } = e.currentTarget.dataset;
    this.setData({
      [`selected.${key}`]: id
    });
    this.updateCanSubmit();
  },

  onRemarkInput(e) {
    this.setData({ remark: e.detail.value });
  },

  updateCanSubmit() {
    const { optionGroups, selected } = this.data;
    const ok = optionGroups.every((group) => {
      if (!group.required) return true;
      return !!selected[group.key];
    });
    this.setData({ canSubmit: ok });
  },

  onConfirm() {
    if (!this.data.canSubmit) {
      wx.showToast({ title: '请完成必选项', icon: 'none' });
      return;
    }

    const { brand, product, optionGroups, selected, remark } = this.data;
    const selections = optionGroups
      .filter((g) => selected[g.key])
      .map((g) => {
        const choice = g.choices.find((c) => c.id === selected[g.key]);
        return {
          key: g.key,
          label: g.label,
          value: choice ? choice.name : ''
        };
      });

    const now = new Date();
    const pad = (n) => (n < 10 ? `0${n}` : `${n}`);
    const createdAt = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

    const order = {
      brandId: brand.id,
      brandName: brand.name,
      brandColor: brand.color,
      productId: product.id,
      productName: product.name,
      price: product.price,
      selections,
      remark: (remark || '').trim(),
      createdAt
    };

    getApp().globalData.currentOrder = order;
    wx.navigateTo({ url: '/pages/confirm/confirm' });
  }
});
