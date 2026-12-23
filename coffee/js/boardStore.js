/**
 * 公开留言墙 — MantleDB 无账号 JSON 存储
 * 所有访客读写同一 namespace，互相可见
 */
(function (global) {
  'use strict';

  var NS = 'hello-miss-han-coffee';
  var PATH = 'wall';
  var API = 'https://mantledb.sh/v2/' + NS + '/' + PATH;
  var CACHE_KEY = 'coffee_board_cache_v1';
  var MAX_ITEMS = 80;
  var MAX_TEXT = 200;
  var MAX_NAME = 16;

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
        return m && typeof m.text === 'string' && m.text.trim();
      })
      .map(function (m) {
        return {
          id: m.id || 'm_' + Date.now(),
          name: String(m.name || '匿名').trim().slice(0, MAX_NAME) || '匿名',
          text: String(m.text || '').trim().slice(0, MAX_TEXT),
          createdAt: m.createdAt || ''
        };
      })
      .slice(0, MAX_ITEMS);
  }

  function fetchWall() {
    return fetch(API, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    })
      .then(function (res) {
        if (res.status === 404) return { items: [] };
        if (!res.ok) throw new Error('留言加载失败（' + res.status + '）');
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

  function saveWall(items) {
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
            (t && t.slice(0, 120)) || '留言发送失败（' + res.status + '）'
          );
        });
      }
      writeCache(body.items);
      return body.items;
    });
  }

  /** 读取 → 追加 → 写回（轻量乐观重试） */
  function postMessage(input) {
    var name = String((input && input.name) || '').trim().slice(0, MAX_NAME);
    var text = String((input && input.text) || '').trim().slice(0, MAX_TEXT);
    if (!text) return Promise.reject(new Error('请先写点什么'));

    var msg = {
      id: 'm_' + Date.now() + '_' + Math.floor(Math.random() * 10000),
      name: name || '匿名',
      text: text,
      createdAt: (function () {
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
      })()
    };

    function attempt(retriesLeft) {
      return fetchWall()
        .then(function (items) {
          var next = [msg].concat(items || []).slice(0, MAX_ITEMS);
          return saveWall(next);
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
      return { message: msg, items: items };
    });
  }

  function removeMessage(id) {
    if (!id) return Promise.reject(new Error('无效留言'));
    function attempt(retriesLeft) {
      return fetchWall()
        .then(function (items) {
          var next = (items || []).filter(function (m) {
            return m && m.id !== id;
          });
          if (next.length === (items || []).length) {
            throw new Error('留言不存在或已删除');
          }
          return saveWall(next);
        })
        .catch(function (err) {
          if (retriesLeft > 0 && String(err.message || '').indexOf('不存在') < 0) {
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

  global.BoardStore = {
    fetchWall: fetchWall,
    postMessage: postMessage,
    removeMessage: removeMessage,
    readCache: readCache,
    MAX_TEXT: MAX_TEXT,
    MAX_NAME: MAX_NAME
  };
})(window);
