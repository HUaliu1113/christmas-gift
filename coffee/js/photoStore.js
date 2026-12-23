/**
 * 公开拍照记录 — 每条记录单独存 MantleDB，避免整本相册被覆盖/读空
 * posts/{id} 存元数据；photos/{id} 存压缩图
 */
(function (global) {
  'use strict';

  var NS = 'hello-miss-han-coffee';
  var API_ROOT = 'https://mantledb.sh/v2/' + NS + '/';
  var LIST_API = 'https://mantledb.sh/v2/list/' + NS;
  var CACHE_KEY = 'coffee_photo_album_v2';
  var MAX_JSON = 62000;
  var MAX_ALBUM = 60;
  var MAX_PHOTOS_PER_POST = 3;
  var MAX_NOTE = 200;
  var MAX_NAME = 16;

  function viewerUrl(id) {
    var u = new URL(location.href);
    u.hash = '#/photo?id=' + encodeURIComponent(id);
    u.searchParams.delete('_v');
    return u.toString();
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

  function compressDataUrl(dataUrl, maxEdge, quality) {
    return new Promise(function (resolve) {
      if (!dataUrl || dataUrl.indexOf('data:image') !== 0) {
        resolve(null);
        return;
      }
      var img = new Image();
      img.onload = function () {
        var w = img.naturalWidth || img.width;
        var h = img.naturalHeight || img.height;
        var edge = Math.max(w, h);
        var scale = edge > maxEdge ? maxEdge / edge : 1;
        var cw = Math.max(1, Math.round(w * scale));
        var ch = Math.max(1, Math.round(h * scale));
        var canvas = document.createElement('canvas');
        canvas.width = cw;
        canvas.height = ch;
        var ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, cw, ch);
        ctx.drawImage(img, 0, 0, cw, ch);
        var q = quality;
        var out = canvas.toDataURL('image/jpeg', q);
        while (out.length > MAX_JSON - 80 && q > 0.28) {
          q = Math.max(0.28, q - 0.08);
          out = canvas.toDataURL('image/jpeg', q);
        }
        if (out.length > MAX_JSON - 80 && maxEdge > 480) {
          compressDataUrl(dataUrl, Math.floor(maxEdge * 0.75), q).then(resolve);
          return;
        }
        resolve(out);
      };
      img.onerror = function () {
        resolve(null);
      };
      img.src = dataUrl;
    });
  }

  function parseDataUrl(dataUrl) {
    var m = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(dataUrl || '');
    if (!m) return null;
    return { type: m[1], base64: m[2] };
  }

  function putJson(path, payload) {
    var body = JSON.stringify(payload);
    if (body.length > MAX_JSON) {
      return Promise.reject(new Error('内容过大，请换更小的照片'));
    }
    return fetch(API_ROOT + path, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: body
    }).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (t) {
          var msg = t || '';
          try {
            var j = JSON.parse(t);
            msg = j.message || j.error || msg;
          } catch (e) {}
          throw new Error(msg || '保存失败（' + res.status + '）');
        });
      }
      return payload;
    });
  }

  function getJson(path) {
    return fetch(API_ROOT + path, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    }).then(function (res) {
      if (res.status === 404) return null;
      if (!res.ok) throw new Error('读取失败（' + res.status + '）');
      return res.json();
    });
  }

  function deleteJson(path) {
    return fetch(API_ROOT + path, {
      method: 'DELETE',
      headers: { Accept: 'application/json' }
    }).then(function (res) {
      if (!res.ok && res.status !== 404) {
        throw new Error('删除失败（' + res.status + '）');
      }
    });
  }

  function putPhoto(id, dataUrl) {
    var parsed = parseDataUrl(dataUrl);
    if (!parsed) return Promise.reject(new Error('照片格式无效'));
    return putJson('photos/' + encodeURIComponent(id), {
      t: parsed.type || 'image/jpeg',
      b: parsed.base64,
      at: Date.now()
    }).then(function () {
      return { id: id, url: viewerUrl(id) };
    });
  }

  function getPhoto(id) {
    return getJson('photos/' + encodeURIComponent(id)).then(function (data) {
      if (!data || !data.b) throw new Error('照片不存在或已失效');
      return 'data:' + (data.t || 'image/jpeg') + ';base64,' + data.b;
    });
  }

  function uploadFeedbackImages(dataUrls) {
    var list = (dataUrls || []).filter(Boolean).slice(0, MAX_PHOTOS_PER_POST);
    if (!list.length) return Promise.resolve([]);

    var tasks = list.map(function (src, i) {
      return compressDataUrl(src, 900, 0.58).then(function (compressed) {
        if (!compressed) throw new Error('第' + (i + 1) + '张照片处理失败');
        var id =
          'ph_' +
          Date.now().toString(36) +
          '_' +
          i +
          '_' +
          Math.floor(Math.random() * 1e6).toString(36);
        return putPhoto(id, compressed);
      });
    });

    return Promise.all(tasks);
  }

  function normalizePost(m) {
    if (!m || !Array.isArray(m.photoIds) || !m.photoIds.length) return null;
    return {
      id: m.id || '',
      name: String(m.name || '匿名').trim().slice(0, MAX_NAME) || '匿名',
      note: String(m.note || '').trim().slice(0, MAX_NOTE),
      photoIds: m.photoIds.slice(0, MAX_PHOTOS_PER_POST),
      createdAt: m.createdAt || '',
      order: m.order || null
    };
  }

  function sortPosts(items) {
    return (items || []).slice().sort(function (a, b) {
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    });
  }

  /** 兼容旧版整本 album；新版按 posts/* 列表 */
  function fetchAlbum() {
    return fetch(LIST_API, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    })
      .then(function (res) {
        if (!res.ok) throw new Error('相册列表加载失败（' + res.status + '）');
        return res.json();
      })
      .then(function (data) {
        var entries = (data && data.entries) || [];
        var postPaths = entries
          .map(function (e) {
            return e && e.path;
          })
          .filter(function (p) {
            return p && p.indexOf('posts/') === 0;
          })
          .slice(0, MAX_ALBUM);

        if (!postPaths.length) {
          // 兼容旧 album 单文件
          return getJson('album').then(function (legacy) {
            var legacyItems = [];
            if (legacy && Array.isArray(legacy.items)) {
              legacyItems = legacy.items
                .map(normalizePost)
                .filter(Boolean);
            }
            if (legacyItems.length) {
              writeCache(legacyItems);
              return legacyItems;
            }
            var cached = readCache();
            return cached;
          });
        }

        return Promise.all(
          postPaths.map(function (path) {
            return getJson(path).catch(function () {
              return null;
            });
          })
        ).then(function (rows) {
          var items = sortPosts(
            rows.map(normalizePost).filter(Boolean)
          ).slice(0, MAX_ALBUM);
          if (items.length) writeCache(items);
          else {
            var cached = readCache();
            if (cached.length) return cached;
          }
          return items;
        });
      })
      .catch(function (err) {
        var cached = readCache();
        if (cached.length) return cached;
        throw err;
      });
  }

  function publishAlbumEntry(input) {
    var name = String((input && input.name) || '')
      .trim()
      .slice(0, MAX_NAME);
    var note = String((input && input.note) || '')
      .trim()
      .slice(0, MAX_NOTE);
    var images = ((input && input.images) || []).filter(Boolean);
    if (!images.length) {
      return Promise.reject(new Error('请先拍照或上传照片'));
    }

    return uploadFeedbackImages(images).then(function (uploaded) {
      if (!uploaded.length) throw new Error('照片上传失败');
      var entry = {
        id: 'al_' + Date.now() + '_' + Math.floor(Math.random() * 10000),
        name: name || '匿名',
        note: note,
        photoIds: uploaded.map(function (u) {
          return u.id;
        }),
        createdAt: nowText(),
        order: input.order
          ? {
              brandName: input.order.brandName || '',
              productName: input.order.productName || ''
            }
          : null
      };

      var path = 'posts/' + encodeURIComponent(entry.id);
      return putJson(path, entry)
        .then(function () {
          // 读回校验，确认云端已落盘
          return getJson(path).then(function (saved) {
            if (!saved || !saved.id) {
              throw new Error('发布未成功保存，请重试');
            }
            var cached = readCache();
            var next = sortPosts(
              [normalizePost(entry)].concat(cached).filter(Boolean)
            ).slice(0, MAX_ALBUM);
            // 去重
            var seen = {};
            next = next.filter(function (it) {
              if (!it.id || seen[it.id]) return false;
              seen[it.id] = true;
              return true;
            });
            writeCache(next);
            return { entry: entry, items: next, uploaded: uploaded };
          });
        });
    });
  }

  function removeAlbumEntry(id) {
    if (!id) return Promise.reject(new Error('无效记录'));
    var path = 'posts/' + encodeURIComponent(id);
    return getJson(path)
      .then(function (post) {
        var photoIds = (post && post.photoIds) || [];
        return deleteJson(path).then(function () {
          // 尽量清理图片，失败忽略
          return Promise.all(
            photoIds.map(function (pid) {
              return deleteJson('photos/' + encodeURIComponent(pid)).catch(
                function () {}
              );
            })
          );
        });
      })
      .catch(function () {
        // 旧版可能只在 album 聚合里，仍从缓存移除
        return deleteJson(path).catch(function () {});
      })
      .then(function () {
        var next = readCache().filter(function (m) {
          return m && m.id !== id;
        });
        writeCache(next);
        return fetchAlbum().catch(function () {
          return next;
        });
      });
  }

  global.PhotoStore = {
    uploadFeedbackImages: uploadFeedbackImages,
    getPhoto: getPhoto,
    viewerUrl: viewerUrl,
    fetchAlbum: fetchAlbum,
    publishAlbumEntry: publishAlbumEntry,
    removeAlbumEntry: removeAlbumEntry,
    readCache: readCache,
    MAX_NOTE: MAX_NOTE,
    MAX_NAME: MAX_NAME,
    MAX_PHOTOS_PER_POST: MAX_PHOTOS_PER_POST
  };
})(window);
