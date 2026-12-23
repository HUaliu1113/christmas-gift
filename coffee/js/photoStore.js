/**
 * 公开拍照记录
 * - album：元数据索引（与留言墙同款，可靠读写）
 * - posts/{id}：单条备份
 * - photos/{id}：压缩图
 */
(function (global) {
  'use strict';

  var NS = 'hello-miss-han-coffee';
  var API_ROOT = 'https://mantledb.sh/v2/' + NS + '/';
  var ALBUM_API = API_ROOT + 'album';
  var LIST_API = 'https://mantledb.sh/v2/list/' + NS;
  var CACHE_KEY = 'coffee_photo_album_v3';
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
    // 兼容上一版缓存，避免升级后首屏空白
    try {
      var legacy = localStorage.getItem('coffee_photo_album_v2');
      var d2 = legacy ? JSON.parse(legacy) : null;
      if (d2 && Array.isArray(d2.items) && d2.items.length) return d2.items;
    } catch (e2) {}
    try {
      var v1 = localStorage.getItem('coffee_photo_album_v1');
      var d1 = v1 ? JSON.parse(v1) : null;
      if (d1 && Array.isArray(d1.items) && d1.items.length) return d1.items;
    } catch (e3) {}
    return [];
  }

  function writeCache(items) {
    var payload = JSON.stringify({
      items: items || [],
      savedAt: Date.now()
    });
    try {
      localStorage.setItem(CACHE_KEY, payload);
      // 清掉旧版，避免删除后被 v1/v2 又读回来
      localStorage.removeItem('coffee_photo_album_v1');
      localStorage.removeItem('coffee_photo_album_v2');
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

  function dedupe(items) {
    var seen = {};
    return (items || []).filter(function (it) {
      if (!it || !it.id || seen[it.id]) return false;
      seen[it.id] = true;
      return true;
    });
  }

  function normalizeAlbum(payload) {
    var list = [];
    if (payload && Array.isArray(payload.items)) list = payload.items;
    else if (Array.isArray(payload)) list = payload;
    return dedupe(
      sortPosts(list.map(normalizePost).filter(Boolean)).slice(0, MAX_ALBUM)
    );
  }

  function saveAlbum(items) {
    var body = {
      items: dedupe(sortPosts(items || [])).slice(0, MAX_ALBUM),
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

  function fetchPostsFromList() {
    return fetch(LIST_API, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    })
      .then(function (res) {
        if (!res.ok) return [];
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
        if (!postPaths.length) return [];
        return Promise.all(
          postPaths.map(function (path) {
            return getJson(path).catch(function () {
              return null;
            });
          })
        ).then(function (rows) {
          return rows.map(normalizePost).filter(Boolean);
        });
      })
      .catch(function () {
        return [];
      });
  }

  /**
   * 以 album 为唯一展示来源。
   * posts/* 只在 album 不存在（404）时做一次迁移，避免删除后被备份“复活”。
   * 云端读到空列表就清空本地，不再用旧缓存顶替。
   */
  function fetchAlbum() {
    return getJson('album')
      .then(function (data) {
        if (data === null) {
          return fetchPostsFromList().then(function (fromPosts) {
            var migrated = dedupe(
              sortPosts(fromPosts || []).slice(0, MAX_ALBUM)
            );
            if (!migrated.length) {
              writeCache([]);
              return [];
            }
            return saveAlbum(migrated).then(function (saved) {
              return saved;
            });
          });
        }
        var fromAlbum = normalizeAlbum(data);
        writeCache(fromAlbum);
        return fromAlbum;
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

      // 单条备份（失败不阻断）
      putJson('posts/' + encodeURIComponent(entry.id), entry).catch(
        function () {}
      );

      function attempt(retriesLeft) {
        return fetchAlbum()
          .then(function (items) {
            var next = dedupe(
              sortPosts([entry].concat(items || [])).slice(0, MAX_ALBUM)
            );
            return saveAlbum(next).then(function (saved) {
              // 读回校验
              return getJson('album').then(function (remote) {
                var remoteItems = normalizeAlbum(remote);
                var ok = remoteItems.some(function (it) {
                  return it && it.id === entry.id;
                });
                if (!ok) {
                  throw new Error('发布未成功落盘，请重试');
                }
                writeCache(remoteItems.length ? remoteItems : saved);
                return {
                  entry: entry,
                  items: remoteItems.length ? remoteItems : saved,
                  uploaded: uploaded
                };
              });
            });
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

      return attempt(2);
    });
  }

  function removeAlbumEntry(id) {
    if (!id) return Promise.reject(new Error('无效记录'));

    function attempt(retriesLeft) {
      // 先删 posts 备份，避免随后 fetch/合并时把条目“复活”
      return deleteJson('posts/' + encodeURIComponent(id))
        .catch(function () {})
        .then(function () {
          return getJson('album');
        })
        .then(function (data) {
          var items = normalizeAlbum(data);
          var target = items.filter(function (m) {
            return m && m.id === id;
          })[0];
          var next = items.filter(function (m) {
            return m && m.id !== id;
          });
          if (!target) {
            writeCache(
              readCache().filter(function (m) {
                return m && m.id !== id;
              })
            );
            throw new Error('记录不存在或已删除');
          }
          var photoIds = target.photoIds || [];
          return saveAlbum(next).then(function () {
            return getJson('album').then(function (remote) {
              var remoteItems = normalizeAlbum(remote);
              var stillThere = remoteItems.some(function (it) {
                return it && it.id === id;
              });
              if (stillThere) {
                throw new Error('删除未成功，请重试');
              }
              writeCache(remoteItems);
              return Promise.all(
                photoIds.map(function (pid) {
                  return deleteJson(
                    'photos/' + encodeURIComponent(pid)
                  ).catch(function () {});
                })
              ).then(function () {
                return remoteItems;
              });
            });
          });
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
