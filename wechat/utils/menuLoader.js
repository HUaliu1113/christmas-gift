/**
 * 菜单加载：本地 config/menu.js 兜底 → 缓存 → 可选远程 JSON
 */

const {
  localMenu,
  isValidMenu,
  applyMenu,
  getMenuMeta
} = require('./data');

const CACHE_KEY = 'coffee_menu_cache_v1';

function loadFromCache() {
  try {
    const cached = wx.getStorageSync(CACHE_KEY);
    if (cached && isValidMenu(cached.menu)) {
      return cached;
    }
  } catch (e) {
    // ignore
  }
  return null;
}

function saveCache(menu) {
  try {
    wx.setStorageSync(CACHE_KEY, {
      menu: menu,
      savedAt: Date.now()
    });
  } catch (e) {
    // ignore
  }
}

function resolveRemoteUrl(menu) {
  const url = (menu && menu.remoteMenuUrl) || '';
  return typeof url === 'string' ? url.trim() : '';
}

function fetchRemoteMenu(url) {
  return new Promise(function (resolve, reject) {
    wx.request({
      url: url,
      method: 'GET',
      dataType: 'json',
      timeout: 8000,
      success: function (res) {
        if (res.statusCode >= 200 && res.statusCode < 300 && isValidMenu(res.data)) {
          resolve(res.data);
        } else {
          reject(new Error('远程菜单无效: ' + res.statusCode));
        }
      },
      fail: function (err) {
        reject(err);
      }
    });
  });
}

/**
 * 同步落地本地/缓存菜单，再按需拉远程
 */
function initMenu() {
  applyMenu(localMenu, 'local');

  const cached = loadFromCache();
  if (cached && isValidMenu(cached.menu)) {
    const localVer = localMenu.version || '';
    const cacheVer = cached.menu.version || '';
    if (!localVer || !cacheVer || cacheVer >= localVer) {
      applyMenu(cached.menu, 'cache');
    }
  }

  const remoteUrl =
    resolveRemoteUrl(cached && cached.menu) || resolveRemoteUrl(localMenu);

  if (!remoteUrl) {
    return Promise.resolve({
      meta: getMenuMeta(),
      updated: false,
      remoteUrl: ''
    });
  }

  return fetchRemoteMenu(remoteUrl)
    .then(function (remote) {
      applyMenu(remote, 'remote');
      saveCache(remote);
      return {
        meta: getMenuMeta(),
        updated: true,
        remoteUrl: remoteUrl
      };
    })
    .catch(function (e) {
      console.warn('[menuLoader] 远程菜单拉取失败，使用本地/缓存', e);
      return {
        meta: getMenuMeta(),
        updated: false,
        remoteUrl: remoteUrl
      };
    });
}

module.exports = {
  initMenu: initMenu,
  CACHE_KEY: CACHE_KEY
};
