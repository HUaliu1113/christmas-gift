const { getBrandById, formatPrice } = require('../../utils/data');

Page({
  data: {
    brand: null
  },

  onLoad(query) {
    const brand = getBrandById(query.brandId);
    if (!brand) {
      wx.showToast({ title: '品牌不存在', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1200);
      return;
    }

    const products = brand.products.map((p) => ({
      ...p,
      priceText: formatPrice(p.price)
    }));

    this.setData({
      brand: { ...brand, products }
    });

    wx.setNavigationBarTitle({ title: brand.name });
  },

  onProductTap(e) {
    const productId = e.currentTarget.dataset.id;
    const brandId = this.data.brand.id;
    wx.navigateTo({
      url: `/pages/customize/customize?brandId=${brandId}&productId=${productId}`
    });
  }
});
