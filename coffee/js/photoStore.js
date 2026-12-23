/**
 * 公开拍照记录 — 照片 + 相册索引存 MantleDB，全站访客可见
 */
(function (global) {
  'use strict';

  var NS = 'hello-miss-han-coffee';
  var PHOTO_BASE = 'https://mantledb.sh/v2/' + NS + '/photos/';
  var ALBUM_API = 'https://mantledb.sh/v2/' + NS + '/album';
  var CACHE_KEY = 'coffee_photo_album_v1';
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

  function putPhoto(id, dataUrl) {
    var parsed = parseDataUrl(dataUrl);
    if (!parsed) return Promise.reject(new Error('照片格式无效'));
    var payload = {
      t: parsed.type || 'image/jpeg',
      b: parsed.base64,
      at: Date.now()
    };
    var body = JSON.stringify(payload);
    if (body.length > MAX_JSON) {
      return Promise.reject(new Error('照片过大，请换一张更小的图'));
    }
    return fetch(PHOTO_BASE + encodeURIComponent(id), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: body
    }).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (t) {
          throw new Error(
            (t && t.slice(0, 100)) || '照片上传失败（' + res.status + '）'
          );
        });
      }
      return { id: id, url: viewerUrl(id) };
    });
  }

  function getPhoto(id) {
    return fetch(PHOTO_BASE + encodeURIComponent(id), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    })
      .then(function (res) {
        if (!res.ok) throw new Error('照片不存在或已失效');
        return res.json();
      })
      .then(function (data) {
        if (!data || !data.b) throw new Error('照片数据损坏');
        return 'data:' + (data.t || 'image/jpeg') + ';base64,' + data.b;
      });
  }

  function uploadFeedbackImages(dataUrls) {
    var list = (dataUrls || []).filter(Boolean).slice(0, MAX_PHOTOS_PER_POST);
    if (!list.length) return Promise.resolve([]);

    var tasks = list.map(function (src, i) {
      return compressDataUrl(src, 960, 0.62).then(function (compressed) {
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

  function normalizeAlbum(payload) {
    var list = [];
    if (payload && Array.isArray(payload.items)) list = payload.items;
    else if (Array.isArray(payload)) list = payload;
    return list
      .filter(function (m) {
        return m && Array.isArray(m.photoIds) && m.photoIds.length;
      })
      .map(function (m) {
        return {
          id: m.id || 'al_' + Date.now(),
          name: String(m.name || '匿名').trim().slice(0, MAX_NAME) || '匿名',
          note: String(m.note || '').trim().slice(0, MAX_NOTE),
          photoIds: m.photoIds.slice(0, MAX_PHOTOS_PER_POST),
          createdAt: m.createdAt || '',
          order: m.order || null
        };
      })
      .slice(0, MAX_ALBUM);
  }

  function fetchAlbum() {
    return fetch(ALBUM_API, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    })
      .then(function (res) {
        if (res.status === 404) return { items: [] };
        if (!res.ok) throw new Error('相册加载失败（' + res.status + '）');
        return res.json();
      })
      .then(function (data) {
        var items = normalizeAlbum(data);
        writeCache(items);
        return items;
      })
      .catch(function (err) {
        var cached = readCache();
        if (cached.length) return cached;
        throw err;
      });
  }

  function saveAlbum(items) {
    var body = {
      items: (items || []).slice(0, MAX_ALBUM),
      updatedAt: Date.now()
    };
    return fetch(ALBUM_API, {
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
            (t && t.slice(0, 120)) || '相册保存失败（' + res.status + '）'
          );
        });
      }
      writeCache(body.items);
      return body.items;
    });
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

  /**
   * 上传照片并写入公开相册
   * @param {{ name?: string, note?: string, images: string[], order?: object|null }} input
   */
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

      function attempt(retriesLeft) {
        return fetchAlbum()
          .then(function (items) {
            var next = [entry].concat(items || []).slice(0, MAX_ALBUM);
            return saveAlbum(next);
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
        return { entry: entry, items: items, uploaded: uploaded };
      });
    });
  }

  function removeAlbumEntry(id) {
    if (!id) return Promise.reject(new Error('无效记录'));
    function attempt(retriesLeft) {
      return fetchAlbum()
        .then(function (items) {
          var next = (items || []).filter(function (m) {
            return m && m.id !== id;
          });
          if (next.length === (items || []).length) {
            throw new Error('记录不存在或已删除');
          }
          return saveAlbum(next);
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
