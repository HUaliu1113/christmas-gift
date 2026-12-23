/** 菜单运行时数据：统一从 utils/menuData.js（或远程/缓存）注入 */

const localMenu = require('./menuData');

let optionPresets = {};
let brands = [];
let menuMeta = {
  version: '',
  updatedAt: '',
  source: 'local'
};

function isValidMenu(menu) {
  return !!(
    menu &&
    typeof menu === 'object' &&
    Array.isArray(menu.brands) &&
    menu.brands.length > 0 &&
    menu.optionPresets &&
    typeof menu.optionPresets === 'object'
  );
}

function applyMenu(menu, source) {
  if (!isValidMenu(menu)) {
    return false;
  }
  optionPresets = menu.optionPresets;
  brands = menu.brands;
  menuMeta = {
    version: menu.version || '',
    updatedAt: menu.updatedAt || '',
    source: source || 'local',
    defaultRecipientName: menu.defaultRecipientName || '',
    remoteMenuUrl: menu.remoteMenuUrl || ''
  };
  return true;
}

// 模块加载时立刻注入本地菜单，保证首页首屏一定有数据
applyMenu(localMenu, 'local');

function getBrands() {
  return brands;
}

function getOptionPresets() {
  return optionPresets;
}

function getMenuMeta() {
  return menuMeta;
}

function getBrandById(brandId) {
  return brands.find((b) => b.id === brandId) || null;
}

function getProduct(brandId, productId) {
  const brand = getBrandById(brandId);
  if (!brand) return null;
  const product = (brand.products || []).find((p) => p.id === productId);
  if (!product) return null;
  return { brand, product };
}

function buildOptionGroups(optionKeys) {
  return (optionKeys || [])
    .map((key) => optionPresets[key])
    .filter(Boolean)
    .map((group) => ({
      ...group,
      choices: (group.choices || []).map((c) => ({ ...c }))
    }));
}

function formatPrice(price) {
  const n = Number(price);
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

function buildOrderText(order, recipientName, recipientEmail) {
  const lines = [
    '【Hello Miss Han】',
    `微信接收人：${recipientName || ''}`
  ];
  if (recipientEmail) {
    lines.push(`邮箱：${recipientEmail}`);
  }
  lines.push(
    `品牌：${order.brandName}`,
    `产品：${order.productName}`,
    '—— 定制 ——'
  );
  (order.selections || []).forEach((s) => {
    lines.push(`${s.label}：${s.value}`);
  });
  if (order.remark) {
    lines.push(`备注：${order.remark}`);
  }
  lines.push(`时间：${order.createdAt}`);
  return lines.join('\n');
}

function pickRandom(list) {
  if (!list || !list.length) return null;
  return list[Math.floor(Math.random() * list.length)];
}

/** 随机品牌 + 产品 + 口味选项，生成完整订单 */
function buildRandomOrder() {
  const brandList = getBrands().filter(
    (b) => b && b.products && b.products.length
  );
  const brand = pickRandom(brandList);
  if (!brand) return null;

  const product = pickRandom(brand.products);
  if (!product) return null;

  return {
    brandId: brand.id,
    brandName: brand.name,
    brandColor: brand.color,
    productId: product.id,
    productName: product.name
  };
}

module.exports = {
  localMenu,
  isValidMenu,
  applyMenu,
  getBrands,
  getOptionPresets,
  getMenuMeta,
  getBrandById,
  getProduct,
  buildOptionGroups,
  formatPrice,
  buildOrderText,
  pickRandom,
  buildRandomOrder
};
