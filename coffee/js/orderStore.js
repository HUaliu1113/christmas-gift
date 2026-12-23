/**
 * 公开点单记录 — MantleDB
 */
(function (global) {
  'use strict';

  var NS = 'hello-miss-han-coffee';
  var PATH = 'orders';
  var API = 'https://mantledb.sh/v2/' + NS + '/' + PATH;
  var CACHE_KEY = 'coffee_order_history_v1';
  var MAX_ITEMS = 80;
  var MAX_NAME = 16;
  var MAX_REMARK = 120;

  function nowText() {
    var now = new Date();
    var p = function (n) {
      return n < 10 ? '0' + n : String(n);
    };
    return (
      now.getFullYear() +
      '-' +
      p(now.getMonth() + 1) +
      '-' +
      p(now.getDate()) +
      ' ' +
      p(now.getHours()) +
      ':' +
      p(now.getMinutes())
    );
  }

  function readCache() {
    try {
      var raw = localStorage.getItem(CACHE_KEY);
      var data = raw ? JSON.parse(raw) : null;
      if (data && Array.isArray(data.items)) return data.items;
    } catch (e) {}
    return [];
  }

  function writeCache(items) {
    try {
      localStorage.setItem(
        CACHE_KEY,
        JSON.stringify({ items: items || [], savedAt: Date.now() })
      );
    } catch (e) {}
  }

  function normalizeItems(payload) {
    var list = [];
    if (payload && Array.isArray(payload.items)) list = payload.items;
    else if (Array.isArray(payload)) list = payload;
    return list
      .filter(function (m) {
        return m && (m.brandName || m.productName);
      })
      .map(function (m) {
        return {
          id: m.id || 'o_' + Date.now(),
          name: String(m.name || '匿名').trim().slice(0, MAX_NAME) || '匿名',
          brandName: String(m.brandName || '').trim().slice(0, 40),
          productName: String(m.productName || '').trim().slice(0, 60),
          selections: Array.isArray(m.selections)
            ? m.selections
                .slice(0, 12)
                .map(function (s) {
                  return {
                    label: String((s && s.label) || '').slice(0, 20),
                    value: String((s && s.value) || '').slice(0, 40)
                  };
                })
            : [],
          remark: String(m.remark || '').trim().slice(0, MAX_REMARK),
          createdAt: m.createdAt || ''
        };
      })
      .slice(0, MAX_ITEMS);
  }

  function fetchOrders() {
    return fetch(API, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    })
      .then(function (res) {
        if (res.status === 404) return { items: [] };
        if (!res.ok) throw new Error('点单记录加载失败（' + res.status + '）');
        return res.json();
      })
      .then(function (data) {
        var items = normalizeItems(data);
        writeCache(items);
        return items;
      })
      .catch(function (err) {
        var cached = readCache();
        if (cached.length) return cached;
        throw err;
      });
  }

  function saveOrders(items) {
    var body = {
      items: (items || []).slice(0, MAX_ITEMS),
      updatedAt: Date.now()
    };
    return fetch(API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(body)
    }).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (t) {
          throw new Error(
            (t && t.slice(0, 120)) || '点单记录保存失败（' + res.status + '）'
          );
        });
      }
      writeCache(body.items);
      return body.items;
    });
  }

  function addOrder(input) {
    var order = input && input.order ? input.order : input || {};
    var entry = {
      id: 'o_' + Date.now() + '_' + Math.floor(Math.random() * 10000),
      name:
        String((input && input.name) || '')
          .trim()
          .slice(0, MAX_NAME) || '匿名',
      brandName: String(order.brandName || '').trim().slice(0, 40),
      productName: String(order.productName || '').trim().slice(0, 60),
      selections: Array.isArray(order.selections)
        ? order.selections.slice(0, 12).map(function (s) {
            return {
              label: String((s && s.label) || '').slice(0, 20),
              value: String((s && s.value) || '').slice(0, 40)
            };
          })
        : [],
      remark: String(order.remark || '').trim().slice(0, MAX_REMARK),
      createdAt: order.createdAt || nowText()
    };
    if (!entry.brandName && !entry.productName) {
      return Promise.reject(new Error('订单信息不完整'));
    }

    function attempt(retriesLeft) {
      return fetchOrders()
        .then(function (items) {
          return saveOrders([entry].concat(items || []).slice(0, MAX_ITEMS));
        })
        .catch(function (err) {
          if (retriesLeft > 0) {
            return new Promise(function (resolve) {
              setTimeout(resolve, 280 + Math.random() * 400);
            }).then(function () {
              return attempt(retriesLeft - 1);
            });
          }
          throw err;
        });
    }

    return attempt(2).then(function (items) {
      return { entry: entry, items: items };
    });
  }

  function removeOrder(id) {
    if (!id) return Promise.reject(new Error('无效记录'));
    function attempt(retriesLeft) {
      return fetchOrders()
        .then(function (items) {
          var next = (items || []).filter(function (m) {
            return m && m.id !== id;
          });
          if (next.length === (items || []).length) {
            throw new Error('记录不存在或已删除');
          }
          return saveOrders(next);
        })
        .catch(function (err) {
          if (
            retriesLeft > 0 &&
            String(err.message || '').indexOf('不存在') < 0
          ) {
            return new Promise(function (resolve) {
              setTimeout(resolve, 280 + Math.random() * 400);
            }).then(function () {
              return attempt(retriesLeft - 1);
            });
          }
          throw err;
        });
    }
    return attempt(2);
  }

  global.OrderStore = {
    fetchOrders: fetchOrders,
    addOrder: addOrder,
    removeOrder: removeOrder,
    readCache: readCache
  };
})(window);
