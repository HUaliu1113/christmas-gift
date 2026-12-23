/**
 * 真心话老虎机公开抽题记录 — MantleDB
 * 所有访客可读；一键清空写回空列表
 */
(function (global) {
  'use strict';

  var NS = 'hello-miss-han-coffee';
  var PATH = 'slot-history';
  var API = 'https://mantledb.sh/v2/' + NS + '/' + PATH;
  var CACHE_KEY = 'coffee_slot_history_v1';
  var MAX_ITEMS = 80;
  var MAX_TEXT = 120;
  var MAX_NAME = 16;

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
        return m && typeof m.text === 'string' && m.text.trim();
      })
      .map(function (m) {
        return {
          id: m.id || 's_' + Date.now(),
          name: String(m.name || '匿名').trim().slice(0, MAX_NAME) || '匿名',
          text: String(m.text || '').trim().slice(0, MAX_TEXT),
          createdAt: m.createdAt || ''
        };
      })
      .slice(0, MAX_ITEMS);
  }

  function fetchHistory() {
    return fetch(API, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    })
      .then(function (res) {
        if (res.status === 404) return { items: [] };
        if (!res.ok) throw new Error('记录加载失败（' + res.status + '）');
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

  function saveHistory(items) {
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
            (t && t.slice(0, 120)) || '记录保存失败（' + res.status + '）'
          );
        });
      }
      writeCache(body.items);
      return body.items;
    });
  }

  function addResult(input) {
    var name = String((input && input.name) || '')
      .trim()
      .slice(0, MAX_NAME);
    var text = String((input && input.text) || '')
      .trim()
      .slice(0, MAX_TEXT);
    if (!text) return Promise.reject(new Error('题目为空'));

    var entry = {
      id: 's_' + Date.now() + '_' + Math.floor(Math.random() * 10000),
      name: name || '匿名',
      text: text,
      createdAt: nowText()
    };

    function attempt(retriesLeft) {
      return fetchHistory()
        .then(function (items) {
          var next = [entry].concat(items || []).slice(0, MAX_ITEMS);
          return saveHistory(next);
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

  function clearAll() {
    return saveHistory([]).then(function (items) {
      return fetch(API, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store'
      })
        .then(function (res) {
          if (res.status === 404) return { items: [] };
          if (!res.ok) return { items: items };
          return res.json();
        })
        .then(function (data) {
          var remote = normalizeItems(data);
          if (remote.length) {
            throw new Error('清空未成功，请重试');
          }
          writeCache([]);
          return [];
        });
    });
  }

  global.SlotStore = {
    fetchHistory: fetchHistory,
    addResult: addResult,
    clearAll: clearAll,
    readCache: readCache,
    MAX_TEXT: MAX_TEXT,
    MAX_NAME: MAX_NAME
  };
})(window);
