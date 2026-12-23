/**
 * Hello Miss Han — 咖啡点单 Web SPA
 * 端口微信小程序 wechat/ → 单页 Hash 路由
 */
(function () {
  'use strict';

  var ASSET_BASE = new URL('../wechat/', location.href).href;
  var USER_KEY = 'coffee_user_profile_v1';
  var RECORDS_KEY = 'coffee_feedback_records_v1';
  var COUNTDOWN_KEY = 'coffee_countdowns_v1';
  var DAILY_TASK_KEY = 'coffee_daily_task_v1';
  var DEFAULT_EMAIL = '1369538692@qq.com';
  var WEB3FORMS_KEYS = [
    '40780a5a-cfa2-47e1-b536-5c10e5c54546',
    'd7ca9191-5279-4760-b092-c539c8160d66'
  ];
  var FROM_NAME = 'Hello Miss Han';
  var ITEM_H = 60;
  var DICE_EMOJI = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
  var RPS_MAP = { rock: '✊', scissors: '✌️', paper: '✋' };

  var optionPresets = {};
  var brands = [];
  var menuMeta = { version: '', updatedAt: '', source: 'local' };
  var state = {
    currentOrder: null,
    recipientName: '咖啡小助手',
    recipientEmail: DEFAULT_EMAIL,
    menuReady: false,
    pageCleanup: null,
    pageState: {},
    surpriseMode: false,
    surpriseRevealed: false
  };

  /* ───────── helpers ───────── */

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function assetUrl(path) {
    if (!path) return '';
    if (/^(https?:|data:|blob:)/i.test(path)) return path;
    var p = String(path).replace(/^\/+/, '');
    return ASSET_BASE + p;
  }

  function lsGet(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (raw == null) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function lsSet(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
  }

  function lsRemove(key) {
    try {
      localStorage.removeItem(key);
    } catch (e) {}
  }

  function pad(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function nowText() {
    var now = new Date();
    return (
      now.getFullYear() +
      '-' +
      pad(now.getMonth() + 1) +
      '-' +
      pad(now.getDate()) +
      ' ' +
      pad(now.getHours()) +
      ':' +
      pad(now.getMinutes())
    );
  }

  function todayKey() {
    var now = new Date();
    return (
      now.getFullYear() +
      '-' +
      pad(now.getMonth() + 1) +
      '-' +
      pad(now.getDate())
    );
  }

  function startOfDay(d) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function parseDateInput(str) {
    if (!str || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return null;
    var parts = str.split('-');
    var d = new Date(
      Number(parts[0]),
      Number(parts[1]) - 1,
      Number(parts[2])
    );
    return isNaN(d.getTime()) ? null : d;
  }

  function daysBetween(fromDate, toDate) {
    var a = startOfDay(fromDate).getTime();
    var b = startOfDay(toDate).getTime();
    return Math.round((b - a) / 86400000);
  }

  function nextAnniversary(dateStr) {
    var base = parseDateInput(dateStr);
    if (!base) return null;
    var today = startOfDay(new Date());
    var next = new Date(today.getFullYear(), base.getMonth(), base.getDate());
    if (next < today) {
      next = new Date(today.getFullYear() + 1, base.getMonth(), base.getDate());
    }
    return next;
  }

  function getCountdowns() {
    var data = lsGet(COUNTDOWN_KEY, null) || {};
    return {
      meetAt: data.meetAt || '',
      anniversaryAt: data.anniversaryAt || '',
      meetLabel: data.meetLabel || '见面',
      anniversaryLabel: data.anniversaryLabel || '纪念日'
    };
  }

  function saveCountdowns(data) {
    lsSet(COUNTDOWN_KEY, {
      meetAt: (data && data.meetAt) || '',
      anniversaryAt: (data && data.anniversaryAt) || '',
      meetLabel: (data && data.meetLabel) || '见面',
      anniversaryLabel: (data && data.anniversaryLabel) || '纪念日'
    });
  }

  function formatCountdownItem(label, dateStr, yearly) {
    if (!dateStr) {
      return { label: label, text: '点此设置', empty: true };
    }
    var target = yearly
      ? nextAnniversary(dateStr)
      : parseDateInput(dateStr);
    if (!target) {
      return { label: label, text: '点此设置', empty: true };
    }
    var days = daysBetween(new Date(), target);
    if (!yearly && days < 0) {
      return { label: label, text: '已过去 ' + Math.abs(days) + ' 天', empty: false };
    }
    if (days === 0) {
      return { label: label, text: '就是今天', empty: false, highlight: true };
    }
    return { label: label, text: '还有 ' + days + ' 天', empty: false };
  }

  function pickDailyTask(preferNew) {
    var pool = Array.isArray(window.DAILY_TASKS) ? window.DAILY_TASKS : [];
    if (!pool.length) return '今天对彼此温柔一点';
    var saved = lsGet(DAILY_TASK_KEY, null) || {};
    if (!preferNew && saved.date === todayKey() && saved.text) {
      return saved.text;
    }
    var idx = Math.floor(Math.random() * pool.length);
    if (preferNew && saved.text && pool.length > 1) {
      var guard = 0;
      while (pool[idx] === saved.text && guard < 8) {
        idx = Math.floor(Math.random() * pool.length);
        guard += 1;
      }
    }
    var text = pool[idx];
    lsSet(DAILY_TASK_KEY, { date: todayKey(), text: text, at: Date.now() });
    return text;
  }

  function getDailyTask() {
    var saved = lsGet(DAILY_TASK_KEY, null) || {};
    if (saved.date === todayKey() && saved.text) return saved.text;
    return pickDailyTask(false);
  }

  function mysteryLabel(index) {
    var letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    return '神秘饮品 ' + letters[index % letters.length];
  }

  function sleep(ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms);
    });
  }

  function formatPrice(price) {
    if (price == null || price === '') return '';
    var n = Number(price);
    if (isNaN(n)) return '';
    return Number.isInteger(n) ? String(n) : n.toFixed(1);
  }

  /* ───────── toast / modal / loading ───────── */

  var toastEl = null;
  var toastTimer = null;

  function ensureToast() {
    if (toastEl) return toastEl;
    toastEl = document.createElement('div');
    toastEl.className = 'toast';
    document.body.appendChild(toastEl);
    return toastEl;
  }

  function toast(msg, duration) {
    var el = ensureToast();
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('show');
    }, duration || 2000);
  }

  function confirmModal(opts) {
    return new Promise(function (resolve) {
      var mask = document.createElement('div');
      mask.className = 'modal-mask';
      mask.innerHTML =
        '<div class="modal-box">' +
        '<div class="modal-title">' +
        escapeHtml(opts.title || '提示') +
        '</div>' +
        '<div class="modal-body">' +
        escapeHtml(opts.content || '') +
        '</div>' +
        '<div class="modal-actions">' +
        (opts.showCancel === false
          ? ''
          : '<button type="button" class="cancel">' +
            escapeHtml(opts.cancelText || '取消') +
            '</button>') +
        '<button type="button" class="ok">' +
        escapeHtml(opts.confirmText || '确定') +
        '</button>' +
        '</div></div>';
      document.body.appendChild(mask);
      function close(ok) {
        mask.remove();
        resolve(ok);
      }
      var okBtn = mask.querySelector('.ok');
      var cancelBtn = mask.querySelector('.cancel');
      okBtn.addEventListener('click', function () {
        close(true);
      });
      if (cancelBtn) {
        cancelBtn.addEventListener('click', function () {
          close(false);
        });
      }
      mask.addEventListener('click', function (e) {
        if (e.target === mask && opts.showCancel !== false) close(false);
      });
    });
  }

  function pickLoveQuote() {
    var list = Array.isArray(window.LOVE_QUOTES) ? window.LOVE_QUOTES : [];
    if (!list.length) return '发送成功，耐心等待您的咖啡吧';
    return list[Math.floor(Math.random() * list.length)];
  }

  function formatQuoteHtml(text) {
    return escapeHtml(text || '')
      .split(/\n/)
      .map(function (line) {
        var t = line.trim();
        if (!t) return '<span class="quote-gap"></span>';
        if (t.charAt(0) === '/') {
          return '<cite class="quote-cite">' + t.slice(1) + '</cite>';
        }
        return '<p class="quote-line">' + t + '</p>';
      })
      .join('');
  }

  /** 点单成功后弹出随机情话 */
  function showLoveQuoteModal() {
    return new Promise(function (resolve) {
      var quote = pickLoveQuote();
      var mask = document.createElement('div');
      mask.className = 'modal-mask quote-mask';
      mask.innerHTML =
        '<div class="quote-card" role="dialog" aria-label="今日情话">' +
        '<div class="quote-kicker">Order sent · For you</div>' +
        '<div class="quote-title">点单成功</div>' +
        '<div class="quote-body">' +
        formatQuoteHtml(quote) +
        '</div>' +
        '<div class="quote-hint">耐心等待你的咖啡吧</div>' +
        '<button type="button" class="btn-primary quote-ok">收下这份心意</button>' +
        '</div>';
      document.body.appendChild(mask);
      function close() {
        mask.classList.add('is-leaving');
        setTimeout(function () {
          mask.remove();
          resolve();
        }, 220);
      }
      mask.querySelector('.quote-ok').addEventListener('click', close);
      mask.addEventListener('click', function (e) {
        if (e.target === mask) close();
      });
    });
  }

  var loadingEl = null;

  function showLoading(title) {
    hideLoading();
    loadingEl = document.createElement('div');
    loadingEl.className = 'loading-mask';
    loadingEl.innerHTML =
      '<div class="loading-box">' + escapeHtml(title || '加载中…') + '</div>';
    document.body.appendChild(loadingEl);
  }

  function hideLoading() {
    if (loadingEl) {
      loadingEl.remove();
      loadingEl = null;
    }
  }

  /* ───────── user / records storage ───────── */

  function getUser() {
    var user = lsGet(USER_KEY, null);
    if (user && user.nickName) return user;
    return null;
  }

  function saveUser(user) {
    var profile = {
      nickName: (user.nickName || '').trim(),
      avatarUrl: user.avatarUrl || '',
      loginAt: user.loginAt || Date.now()
    };
    lsSet(USER_KEY, profile);
    return profile;
  }

  function clearUser() {
    lsRemove(USER_KEY);
  }

  function isLoggedIn() {
    var user = getUser();
    return !!(user && user.nickName);
  }

  function getRecords() {
    var list = lsGet(RECORDS_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function addRecord(record) {
    var list = getRecords();
    list.unshift(record);
    lsSet(RECORDS_KEY, list.slice(0, 50));
    return record;
  }

  function removeRecord(id) {
    lsSet(
      RECORDS_KEY,
      getRecords().filter(function (r) {
        return r.id !== id;
      })
    );
  }

  /* ───────── menu helpers ───────── */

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
    if (!isValidMenu(menu)) return false;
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

  function getBrands() {
    return brands;
  }

  function getBrandById(brandId) {
    return brands.find(function (b) {
      return b.id === brandId;
    }) || null;
  }

  function getProduct(brandId, productId) {
    var brand = getBrandById(brandId);
    if (!brand) return null;
    var product = (brand.products || []).find(function (p) {
      return p.id === productId;
    });
    if (!product) return null;
    return { brand: brand, product: product };
  }

  function buildOptionGroups(optionKeys) {
    return (optionKeys || [])
      .map(function (key) {
        return optionPresets[key];
      })
      .filter(Boolean)
      .map(function (group) {
        return Object.assign({}, group, {
          choices: (group.choices || []).map(function (c) {
            return Object.assign({}, c);
          })
        });
      });
  }

  function buildOrderText(order, recipientName, recipientEmail) {
    var lines = [
      '【Hello Miss Han】',
      '微信接收人：' + (recipientName || '')
    ];
    if (recipientEmail) {
      lines.push('邮箱：' + recipientEmail);
    }
    lines.push(
      '品牌：' + order.brandName,
      '产品：' + order.productName,
      '—— 定制 ——'
    );
    (order.selections || []).forEach(function (s) {
      lines.push(s.label + '：' + s.value);
    });
    if (order.remark) {
      lines.push('备注：' + order.remark);
    }
    lines.push('时间：' + order.createdAt);
    return lines.join('\n');
  }

  function pickRandom(list) {
    if (!list || !list.length) return null;
    return list[Math.floor(Math.random() * list.length)];
  }

  /* ───────── email (Web3Forms, no cloud upload) ───────── */

  function postWeb3Forms(accessKey, body) {
    return fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(Object.assign({ access_key: accessKey }, body))
    }).then(function (res) {
      return res.json().then(function (data) {
        var ok =
          res.ok && (data.success === true || data.success === 'true');
        if (ok) return { channel: 'web3forms', data: data };
        throw new Error(
          (data && data.message) || '接口返回失败（HTTP ' + res.status + '）'
        );
      });
    });
  }

  function submitFast(body) {
    var keys = WEB3FORMS_KEYS.filter(Boolean);
    if (!keys.length) {
      return Promise.reject(new Error('未配置 Web3Forms access_key'));
    }
    return new Promise(function (resolve, reject) {
      var pending = keys.length;
      var lastErr = null;
      var done = false;
      keys.forEach(function (key) {
        postWeb3Forms(key, body)
          .then(function (hit) {
            if (done) return;
            done = true;
            resolve({
              channels: hit.channel,
              data: hit.data,
              submitId: hit.channel
            });
          })
          .catch(function (err) {
            lastErr = err;
            pending -= 1;
            if (!done && pending === 0) {
              reject(lastErr || new Error('邮件发送失败'));
            }
          });
      });
    });
  }

  function sendOrderEmail(options) {
    var imagePaths = (options.images || []).filter(Boolean).slice(0, 3);
    var stamp = Date.now().toString().slice(-8);
    var when = new Date().toLocaleString('zh-CN', { hour12: false });
    var baseSubject = options.subject || '【Hello Miss Han】';
    var textSubject = baseSubject + ' #' + stamp;
    var message = String(options.body || '');
    var fields = options.fields || {};

    var uploadP =
      imagePaths.length && window.PhotoStore
        ? window.PhotoStore.uploadFeedbackImages(imagePaths).catch(function (err) {
            return {
              __uploadError: (err && err.message) || '照片上传失败'
            };
          })
        : Promise.resolve([]);

    return uploadP.then(function (listOrErr) {
      var uploadError =
        listOrErr && listOrErr.__uploadError ? listOrErr.__uploadError : '';
      var list = uploadError ? [] : listOrErr || [];

      var finalMessage = message;
      if (imagePaths.length) {
        if (list.length) {
          var lines = ['', '—— 照片链接（点击即可查看）——'];
          list.forEach(function (item, idx) {
            lines.push('照片' + (idx + 1) + '：' + item.url);
          });
          finalMessage = message + '\n' + lines.join('\n');
        } else {
          finalMessage =
            message +
            '\n\n（共 ' +
            imagePaths.length +
            ' 张照片未能生成链接' +
            (uploadError ? '：' + uploadError : '') +
            '，仍保存在网页本地记录）';
        }
      }

      var body = Object.assign(
        {
          subject: textSubject,
          from_name: FROM_NAME,
          时间: when,
          message: finalMessage
        },
        fields
      );
      if (imagePaths.length) {
        body.照片数 = String(list.length || imagePaths.length);
      }

      return submitFast(body).then(function (result) {
        return {
          result: result,
          photoUploaded: list.length,
          photoLocal: imagePaths.length,
          uploadError: uploadError,
          subject: textSubject,
          channels: result.channels || '',
          submitId: result.submitId || ''
        };
      });
    });
  }

  /* ───────── router ───────── */

  function parseHash() {
    var raw = (location.hash || '#/home').replace(/^#/, '');
    if (!raw || raw === '/') raw = '/home';
    var qIdx = raw.indexOf('?');
    var path = qIdx >= 0 ? raw.slice(0, qIdx) : raw;
    var queryStr = qIdx >= 0 ? raw.slice(qIdx + 1) : '';
    var query = {};
    if (queryStr) {
      queryStr.split('&').forEach(function (pair) {
        var kv = pair.split('=');
        var k = decodeURIComponent(kv[0] || '');
        var v = decodeURIComponent(kv[1] || '');
        if (k) query[k] = v;
      });
    }
    path = path.replace(/\/+$/, '') || '/home';
    if (path.charAt(0) !== '/') path = '/' + path;
    return { path: path, query: query };
  }

  function navigate(hash) {
    if (hash.charAt(0) !== '#') hash = '#' + hash;
    if (location.hash === hash) {
      render();
    } else {
      location.hash = hash;
    }
  }

  function backOr(fallback) {
    if (history.length > 1) {
      history.back();
    } else {
      navigate(fallback || '#/home');
    }
  }

  function requireAuth(route) {
    if (route.path === '/login' || route.path === '/photo') return true;
    if (!isLoggedIn()) {
      navigate('#/login');
      return false;
    }
    return true;
  }

  function cleanupPage() {
    if (typeof state.pageCleanup === 'function') {
      try {
        state.pageCleanup();
      } catch (e) {}
    }
    state.pageCleanup = null;
    state.pageState = {};
  }

  /* ───────── shared UI bits ───────── */

  function navBack(label) {
    return (
      '<button type="button" class="nav-back" data-action="back">' +
      '‹ ' +
      escapeHtml(label || '返回') +
      '</button>'
    );
  }

  function glows() {
    return '<div class="bg-glow bg-glow-a"></div><div class="bg-glow bg-glow-b"></div>';
  }

  function defaultAvatar() {
    return assetUrl('/images/coffee-icon.jpg');
  }

  /* ───────── pages ───────── */

  function renderLogin(root) {
    if (isLoggedIn()) {
      navigate('#/home');
      return;
    }
    var draft = state.pageState;
    if (!draft.nickName && !draft._init) {
      var u = getUser();
      draft.nickName = (u && u.nickName) || '';
      draft.avatarUrl = (u && u.avatarUrl) || '';
      draft._init = true;
    }

    root.innerHTML =
      '<div class="page login-page">' +
      glows() +
      '<img class="logo" src="' +
      escapeHtml(defaultAvatar()) +
      '" alt="">' +
      '<div class="brand">Hello Miss Han</div>' +
      '<div class="slogan">登录后开始点单</div>' +
      '<div class="login-form">' +
      '<div class="avatar-pick" data-action="pick-avatar">' +
      '<img src="' +
      escapeHtml(draft.avatarUrl || defaultAvatar()) +
      '" alt="">' +
      '<div class="avatar-tip">点击选择头像</div>' +
      '</div>' +
      '<div class="field">' +
      '<div class="label">昵称</div>' +
      '<input type="text" maxlength="32" placeholder="点击填写昵称" id="login-nick" value="' +
      escapeHtml(draft.nickName || '') +
      '">' +
      '</div>' +
      '<button type="button" class="btn-primary" data-action="login" id="login-btn">登录进入</button>' +
      '<div class="legal">登录即表示同意使用本应用</div>' +
      '</div></div>';

    var fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.style.display = 'none';
    root.appendChild(fileInput);

    root.querySelector('[data-action="pick-avatar"]').addEventListener('click', function () {
      fileInput.click();
    });

    fileInput.addEventListener('change', function () {
      var file = fileInput.files && fileInput.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        draft.avatarUrl = reader.result;
        var img = root.querySelector('.avatar-pick img');
        if (img) img.src = draft.avatarUrl;
      };
      reader.readAsDataURL(file);
      fileInput.value = '';
    });

    var nickInput = root.querySelector('#login-nick');
    nickInput.addEventListener('input', function () {
      draft.nickName = nickInput.value;
    });

    root.querySelector('[data-action="login"]').addEventListener('click', function () {
      var nickName = (nickInput.value || '').trim();
      if (!nickName) {
        toast('请填写昵称');
        return;
      }
      saveUser({
        nickName: nickName,
        avatarUrl: draft.avatarUrl || '',
        loginAt: Date.now()
      });
      toast('登录成功');
      setTimeout(function () {
        navigate('#/home');
      }, 400);
    });
  }

  function openCountdownEditor() {
    var cfg = getCountdowns();
    return new Promise(function (resolve) {
      var mask = document.createElement('div');
      mask.className = 'modal-mask';
      mask.innerHTML =
        '<div class="modal-box countdown-edit">' +
        '<div class="modal-title">设置倒数日</div>' +
        '<div class="field"><div class="label">见面日期</div>' +
        '<input type="date" id="cd-meet" value="' +
        escapeHtml(cfg.meetAt) +
        '"></div>' +
        '<div class="field"><div class="label">纪念日</div>' +
        '<input type="date" id="cd-anni" value="' +
        escapeHtml(cfg.anniversaryAt) +
        '"></div>' +
        '<div class="modal-actions">' +
        '<button type="button" class="cancel">取消</button>' +
        '<button type="button" class="ok">保存</button></div></div>';
      document.body.appendChild(mask);
      function close(ok) {
        if (ok) {
          saveCountdowns({
            meetAt: (mask.querySelector('#cd-meet') || {}).value || '',
            anniversaryAt: (mask.querySelector('#cd-anni') || {}).value || '',
            meetLabel: '见面',
            anniversaryLabel: '纪念日'
          });
        }
        mask.remove();
        resolve(!!ok);
      }
      mask.querySelector('.ok').addEventListener('click', function () {
        close(true);
      });
      mask.querySelector('.cancel').addEventListener('click', function () {
        close(false);
      });
      mask.addEventListener('click', function (e) {
        if (e.target === mask) close(false);
      });
    });
  }

  function renderHome(root) {
    var user = getUser();
    var brandList = getBrands() || [];
    var avatar = (user && user.avatarUrl) || defaultAvatar();
    var cd = getCountdowns();
    var meetItem = formatCountdownItem(cd.meetLabel, cd.meetAt, false);
    var anniItem = formatCountdownItem(
      cd.anniversaryLabel,
      cd.anniversaryAt,
      true
    );
    var dailyTask = getDailyTask();
    var surpriseOn = !!state.surpriseMode;

    var brandHtml = brandList
      .map(function (b) {
        return (
          '<button type="button" class="brand-card" data-action="brand" data-id="' +
          escapeHtml(b.id) +
          '">' +
          '<div class="brand-logo-wrap"><img src="' +
          escapeHtml(assetUrl(b.logo)) +
          '" alt=""></div>' +
          '<div class="brand-name">' +
          escapeHtml(b.name) +
          '</div>' +
          '<div class="brand-en">' +
          escapeHtml(b.enName || '') +
          '</div></button>'
        );
      })
      .join('');

    root.innerHTML =
      '<div class="page home-page">' +
      glows() +
      '<header class="user-bar">' +
      '<img class="user-avatar" src="' +
      escapeHtml(avatar) +
      '" alt="">' +
      '<div class="user-name">' +
      escapeHtml((user && user.nickName) || '') +
      '</div>' +
      '<button type="button" class="user-logout" data-action="logout">退出</button>' +
      '</header>' +
      '<section class="hero">' +
      '<div class="hero-brand">' +
      '<img class="hero-logo" src="' +
      escapeHtml(defaultAvatar()) +
      '" alt="">' +
      '<div class="hero-copy">' +
      '<p class="hero-kicker">Hello Miss Han</p>' +
      '<h1 class="hero-title">小韩今天想喝什么？</h1>' +
      '</div></div>' +
      '<div class="feature-grid">' +
      '<button type="button" class="feature-tile feature-tile--accent" data-action="random" id="random-btn">' +
      '<span class="feature-mark" aria-hidden="true">✦</span>' +
      '<span class="feature-label">随机选一杯</span>' +
      '<span class="feature-sub">交给运气</span>' +
      '</button>' +
      '<button type="button" class="feature-tile feature-tile--soft" data-action="games">' +
      '<span class="feature-mark" aria-hidden="true">◈</span>' +
      '<span class="feature-label">小游戏</span>' +
      '<span class="feature-sub">色子 · 猜拳 · 翻牌 · 更多</span>' +
      '</button>' +
      '<button type="button" class="feature-tile feature-tile--line' +
      (surpriseOn ? ' is-on' : '') +
      '" data-action="surprise">' +
      '<span class="feature-mark feature-mark--muted" aria-hidden="true">?</span>' +
      '<span class="feature-label">替她选</span>' +
      '<span class="feature-sub">' +
      (surpriseOn ? '已开启 · 选完再揭晓' : '选项保密，揭晓惊喜') +
      '</span></button>' +
      '<button type="button" class="feature-tile feature-tile--line" data-action="feedback">' +
      '<span class="feature-mark feature-mark--muted" aria-hidden="true">◎</span>' +
      '<span class="feature-label">拍照记录</span>' +
      '<span class="feature-sub">留住瞬间</span>' +
      '</button>' +
      '<button type="button" class="feature-tile feature-tile--line" data-action="board">' +
      '<span class="feature-mark feature-mark--muted" aria-hidden="true">✎</span>' +
      '<span class="feature-label">留言墙</span>' +
      '<span class="feature-sub">大家都能看见</span>' +
      '</button>' +
      '<button type="button" class="feature-tile feature-tile--line" data-action="redraw-task">' +
      '<span class="feature-mark feature-mark--muted" aria-hidden="true">+</span>' +
      '<span class="feature-label">换个任务</span>' +
      '<span class="feature-sub">重抽今日小任务</span>' +
      '</button>' +
      '<button type="button" class="feature-tile feature-tile--line feature-tile--countdown' +
      (meetItem.highlight ? ' is-today' : '') +
      '" data-action="edit-countdown">' +
      '<span class="feature-mark feature-mark--muted" aria-hidden="true">日</span>' +
      '<span class="feature-label">' +
      escapeHtml(meetItem.label) +
      '</span>' +
      '<span class="feature-sub">' +
      escapeHtml(meetItem.text) +
      '</span></button>' +
      '<button type="button" class="feature-tile feature-tile--line feature-tile--countdown' +
      (anniItem.highlight ? ' is-today' : '') +
      '" data-action="edit-countdown">' +
      '<span class="feature-mark feature-mark--muted" aria-hidden="true">纪</span>' +
      '<span class="feature-label">' +
      escapeHtml(anniItem.label) +
      '</span>' +
      '<span class="feature-sub">' +
      escapeHtml(anniItem.text) +
      '</span></button>' +
      '</div>' +
      '<div class="daily-task-card">' +
      '<div class="daily-task-kicker">今日任务</div>' +
      '<div class="daily-task-text">' +
      escapeHtml(dailyTask) +
      '</div></div></section>' +
      '<section class="section">' +
      '<div class="section-head">' +
      '<h2 class="section-title">精选品牌</h2>' +
      '<p class="section-hint">' +
      (surpriseOn
        ? '替她选模式中 · 产品名会保密'
        : '点进品牌挑选主打产品') +
      '</p>' +
      '</div>' +
      (state.menuReady
        ? '<div class="brand-grid">' + brandHtml + '</div>'
        : '<div class="empty">菜单加载中…</div>') +
      '</section>' +
      '<div class="records-row">' +
      '<button type="button" class="records-entry" data-action="records">查看拍照记录 ›</button>' +
      '<span class="records-sep" aria-hidden="true">·</span>' +
      '<button type="button" class="records-entry" data-action="orders">点单记录 ›</button>' +
      '</div>' +
      '<div class="roll-mask" id="roll-mask">' +
      '<div class="roll-panel">' +
      '<div class="roll-phase" id="roll-phase"></div>' +
      '<div class="roll-stage" id="roll-stage">' +
      '<img class="roll-logo" id="roll-logo" alt="" hidden>' +
      '<div class="roll-name" id="roll-name"></div></div>' +
      '<div class="roll-hint" id="roll-hint" hidden>就是它 ✦</div>' +
      '</div></div></div>';

    var rolling = false;
    var rollTimer = null;

    function clearRollTimer() {
      if (rollTimer) {
        clearTimeout(rollTimer);
        rollTimer = null;
      }
    }

    state.pageCleanup = function () {
      clearRollTimer();
      rolling = false;
    };

    function runRollPhase(options) {
      var items = options.items || [];
      var finalItem = options.finalItem;
      var ticks = options.ticks || 14;
      var getLabel = options.getLabel;
      var getLogo = options.getLogo || function () {
        return '';
      };
      var stage = root.querySelector('#roll-stage');
      var nameEl = root.querySelector('#roll-name');
      var logoEl = root.querySelector('#roll-logo');
      var hint = root.querySelector('#roll-hint');

      return new Promise(function (resolve) {
        var i = 0;
        function tick() {
          var isLast = i >= ticks - 1;
          var item = isLast
            ? finalItem
            : items[Math.floor(Math.random() * items.length)];
          nameEl.textContent = getLabel(item) || '';
          var logo = getLogo(item) || '';
          if (logo) {
            logoEl.src = assetUrl(logo);
            logoEl.hidden = false;
          } else {
            logoEl.hidden = true;
          }
          if (isLast) {
            stage.classList.add('is-hit');
            hint.hidden = false;
            rollTimer = null;
            resolve();
            return;
          }
          stage.classList.remove('is-hit');
          hint.hidden = true;
          var progress = i / Math.max(ticks - 1, 1);
          var delay = 55 + Math.floor(progress * progress * 220);
          i += 1;
          rollTimer = setTimeout(tick, delay);
        }
        tick();
      });
    }

    root.addEventListener('click', function (e) {
      var t = e.target.closest('[data-action]');
      if (!t) return;
      var action = t.getAttribute('data-action');

      if (action === 'logout') {
        confirmModal({
          title: '退出登录',
          content: '确定退出当前账号吗？'
        }).then(function (ok) {
          if (!ok) return;
          clearUser();
          navigate('#/login');
        });
        return;
      }
      if (action === 'brand') {
        if (rolling) return;
        if (state.surpriseMode) state.surpriseRevealed = false;
        navigate('#/products?brandId=' + encodeURIComponent(t.getAttribute('data-id')));
        return;
      }
      if (action === 'games') {
        navigate('#/games');
        return;
      }
      if (action === 'feedback') {
        navigate('#/feedback');
        return;
      }
      if (action === 'board') {
        navigate('#/board');
        return;
      }
      if (action === 'records') {
        navigate('#/records');
        return;
      }
      if (action === 'orders') {
        navigate('#/orders');
        return;
      }
      if (action === 'edit-countdown') {
        openCountdownEditor().then(function (ok) {
          if (ok) {
            toast('已保存倒数日');
            navigate('#/home');
          }
        });
        return;
      }
      if (action === 'surprise') {
        state.surpriseMode = !state.surpriseMode;
        state.surpriseRevealed = false;
        toast(
          state.surpriseMode
            ? '已开启替她选 · 选完再揭晓'
            : '已关闭替她选'
        );
        navigate('#/home');
        return;
      }
      if (action === 'redraw-task') {
        var next = pickDailyTask(true);
        var textEl = root.querySelector('.daily-task-text');
        if (textEl) textEl.textContent = next;
        toast('已换一张今日任务');
        return;
      }
      if (action === 'random') {
        if (state.surpriseMode) state.surpriseRevealed = false;
        onRandomPick();
      }
    });

    async function onRandomPick() {
      if (rolling) return;
      var list = (getBrands() || []).filter(function (b) {
        return b && b.products && b.products.length;
      });
      if (!list.length) {
        toast('暂无可选产品');
        return;
      }
      var finalBrand = pickRandom(list);
      var finalProduct = pickRandom(finalBrand.products);
      if (!finalBrand || !finalProduct) {
        toast('暂无可选产品');
        return;
      }

      rolling = true;
      clearRollTimer();
      var mask = root.querySelector('#roll-mask');
      var phase = root.querySelector('#roll-phase');
      var randomBtn = root.querySelector('#random-btn');
      mask.classList.add('is-open');
      if (randomBtn) randomBtn.classList.add('is-busy');
      phase.textContent = '选择品牌';

      try {
        await runRollPhase({
          items: list,
          finalItem: finalBrand,
          ticks: 16,
          getLabel: function (b) {
            return state.surpriseMode ? '神秘品牌' : b.name;
          },
          getLogo: function (b) {
            return state.surpriseMode ? '' : b.logo || '';
          }
        });
        await sleep(520);
        phase.textContent = state.surpriseMode ? '神秘抽取中' : '选择咖啡';
        root.querySelector('#roll-stage').classList.remove('is-hit');
        root.querySelector('#roll-hint').hidden = true;
        await runRollPhase({
          items: finalBrand.products,
          finalItem: finalProduct,
          ticks: 14,
          getLabel: function (p) {
            return state.surpriseMode ? '神秘饮品' : p.name;
          },
          getLogo: function () {
            return state.surpriseMode ? '' : finalBrand.logo || '';
          }
        });
        await sleep(650);
        mask.classList.remove('is-open');
        rolling = false;
        if (randomBtn) randomBtn.classList.remove('is-busy');
        navigate(
          '#/customize?brandId=' +
            encodeURIComponent(finalBrand.id) +
            '&productId=' +
            encodeURIComponent(finalProduct.id)
        );
      } catch (err) {
        clearRollTimer();
        mask.classList.remove('is-open');
        rolling = false;
        if (randomBtn) randomBtn.classList.remove('is-busy');
        toast('随机失败');
      }
    }
  }

  function renderProducts(root, query) {
    var brand = getBrandById(query.brandId);
    if (!brand) {
      toast('品牌不存在');
      setTimeout(function () {
        navigate('#/home');
      }, 1000);
      return;
    }
    var surprise = !!state.surpriseMode && !state.surpriseRevealed;

    var productsHtml = (brand.products || [])
      .map(function (p, idx) {
        return (
          '<button type="button" class="product-item' +
          (surprise ? ' is-mystery' : '') +
          '" data-action="product" data-id="' +
          escapeHtml(p.id) +
          '">' +
          '<img class="product-icon" src="' +
          escapeHtml(assetUrl(p.image || brand.logo)) +
          '" alt="" loading="lazy">' +
          '<div class="product-body">' +
          '<div class="product-name">' +
          escapeHtml(surprise ? mysteryLabel(idx) : p.name) +
          '</div>' +
          '<div class="product-meta">' +
          (surprise
            ? '<span class="product-desc">内容保密 · 选完再揭晓</span>'
            : (p.tag
                ? '<span class="product-tag">' + escapeHtml(p.tag) + '</span>'
                : '') +
              '<span class="product-desc">' +
              escapeHtml(p.desc || '精选咖啡') +
              '</span>') +
          '</div></div>' +
          '<div class="product-arrow" aria-hidden="true">›</div></button>'
        );
      })
      .join('');

    root.innerHTML =
      '<div class="page products-page">' +
      navBack('首页') +
      (surprise
        ? '<div class="surprise-banner">替她选模式 · 产品名已隐藏</div>'
        : '') +
      '<div class="brand-banner">' +
      '<img class="banner-logo" src="' +
      escapeHtml(assetUrl(brand.logo)) +
      '" alt="">' +
      '<div><div class="banner-name">' +
      escapeHtml(brand.name) +
      '</div><div class="banner-en">' +
      escapeHtml(brand.enName || '') +
      '</div><div class="banner-slogan">' +
      escapeHtml(brand.slogan || '') +
      '</div></div></div>' +
      '<div class="product-section-title">' +
      (surprise ? '神秘菜单' : '主打产品') +
      '</div>' +
      '<div class="product-list">' +
      productsHtml +
      '</div></div>';

    root.addEventListener('click', function (e) {
      var t = e.target.closest('[data-action]');
      if (!t) return;
      if (t.getAttribute('data-action') === 'back') {
        navigate('#/home');
        return;
      }
      if (t.getAttribute('data-action') === 'product') {
        navigate(
          '#/customize?brandId=' +
            encodeURIComponent(brand.id) +
            '&productId=' +
            encodeURIComponent(t.getAttribute('data-id'))
        );
      }
    });
  }

  function renderCustomize(root, query) {
    var result = getProduct(query.brandId, query.productId);
    if (!result) {
      toast('产品不存在');
      setTimeout(function () {
        navigate('#/home');
      }, 1000);
      return;
    }
    var brand = result.brand;
    var product = result.product;
    var surprise = !!state.surpriseMode && !state.surpriseRevealed;
    var optionGroups = buildOptionGroups(product.options);
    var selected = {};
    optionGroups.forEach(function (group) {
      if (group.required && group.choices.length) {
        selected[group.key] = group.choices[0].id;
      }
    });
    var remark = '';

    function canSubmit() {
      return optionGroups.every(function (group) {
        if (!group.required) return true;
        return !!selected[group.key];
      });
    }

    function paint() {
      var groupsHtml = optionGroups
        .map(function (g, gi) {
          var choices = (g.choices || [])
            .map(function (c, ci) {
              var active = selected[g.key] === c.id ? ' active' : '';
              var label = surprise
                ? '选项 ' + String.fromCharCode(65 + ci)
                : c.name;
              return (
                '<button type="button" class="choice' +
                active +
                (surprise ? ' is-mystery' : '') +
                '" data-action="choice" data-key="' +
                escapeHtml(g.key) +
                '" data-id="' +
                escapeHtml(c.id) +
                '">' +
                escapeHtml(label) +
                '</button>'
              );
            })
            .join('');
          return (
            '<div class="option-block"><div class="option-label">' +
            escapeHtml(surprise ? '定制 ' + (gi + 1) : g.label) +
            (g.required ? '<span class="req">必选</span>' : '') +
            '</div><div class="choice-row">' +
            choices +
            '</div></div>'
          );
        })
        .join('');

      root.innerHTML =
        '<div class="page">' +
        navBack('返回') +
        (surprise
          ? '<div class="surprise-banner">替她选模式 · 选项已加密显示</div>'
          : '') +
        '<div class="customize-header">' +
        (product.image
          ? '<img class="header-image' +
            (surprise ? ' is-mystery' : '') +
            '" src="' +
            escapeHtml(assetUrl(product.image)) +
            '" alt="">'
          : '') +
        '<span class="brand-chip" style="background:' +
        escapeHtml(brand.color || '#e8789a') +
        '">' +
        escapeHtml(brand.name) +
        '</span>' +
        '<div class="product-name">' +
        escapeHtml(surprise ? '神秘饮品' : product.name) +
        '</div>' +
        '<div class="product-desc">' +
        escapeHtml(
          surprise ? '选好规格后去揭晓，再发给建华' : product.desc || ''
        ) +
        '</div></div>' +
        groupsHtml +
        '<div class="option-block"><div class="option-label">备注</div>' +
        '<textarea class="remark" id="remark" maxlength="80" placeholder="' +
        (surprise
          ? '可选：写给她的小提示…'
          : '如：少冰多奶泡、加一份糖浆…') +
        '">' +
        escapeHtml(remark) +
        '</textarea></div>' +
        '<div class="sticky-footer">' +
        '<button type="button" class="btn-primary" data-action="submit"' +
        (canSubmit() ? '' : ' disabled') +
        '>' +
        (surprise ? '选好了，去揭晓' : '选好了') +
        '</button></div></div>';

      var ta = root.querySelector('#remark');
      if (ta) {
        ta.addEventListener('input', function (e) {
          remark = e.target.value;
        });
      }
    }

    root.addEventListener('click', function (e) {
      var t = e.target.closest('[data-action]');
      if (!t) return;
      var action = t.getAttribute('data-action');
      if (action === 'back') {
        backOr('#/products?brandId=' + encodeURIComponent(brand.id));
        return;
      }
      if (action === 'choice') {
        selected[t.getAttribute('data-key')] = t.getAttribute('data-id');
        paint();
        return;
      }
      if (action === 'submit') {
        if (!canSubmit()) {
          toast('请完成必选项');
          return;
        }
        var taEl = root.querySelector('#remark');
        remark = taEl ? taEl.value : remark;
        var selections = optionGroups
          .filter(function (g) {
            return selected[g.key];
          })
          .map(function (g) {
            var choice = g.choices.find(function (c) {
              return c.id === selected[g.key];
            });
            return {
              key: g.key,
              label: g.label,
              value: choice ? choice.name : ''
            };
          });
        state.currentOrder = {
          brandId: brand.id,
          brandName: brand.name,
          brandColor: brand.color,
          productId: product.id,
          productName: product.name,
          price: product.price,
          selections: selections,
          remark: (remark || '').trim(),
          createdAt: nowText(),
          surprise: !!state.surpriseMode
        };
        if (state.surpriseMode) state.surpriseRevealed = false;
        navigate('#/confirm');
      }
    });

    paint();
  }

  function renderConfirm(root) {
    var order = state.currentOrder;
    if (!order) {
      toast('暂无订单');
      setTimeout(function () {
        navigate('#/home');
      }, 800);
      return;
    }
    var recipientName = state.recipientName || '建华';
    var recipientEmail = state.recipientEmail || DEFAULT_EMAIL;
    var orderText = buildOrderText(order, recipientName, recipientEmail);
    var sending = false;
    var needReveal = !!(order.surprise || state.surpriseMode) && !state.surpriseRevealed;

    function paint() {
      needReveal =
        !!(order.surprise || state.surpriseMode) && !state.surpriseRevealed;
      var rows = (order.selections || [])
        .map(function (s) {
          return (
            '<div class="row"><span class="label">' +
            escapeHtml(needReveal ? '定制' : s.label) +
            '</span><span class="value">' +
            escapeHtml(needReveal ? '已选好' : s.value) +
            '</span></div>'
          );
        })
        .join('');

      root.innerHTML =
        '<div class="page">' +
        navBack('返回') +
        (needReveal
          ? '<div class="surprise-reveal">' +
            '<div class="surprise-reveal-kicker">替她选</div>' +
            '<div class="surprise-reveal-title">一份神秘咖啡已就绪</div>' +
            '<div class="surprise-reveal-sub">面向她，点下面揭晓</div>' +
            '<button type="button" class="btn-primary" data-action="reveal">揭晓给她看</button>' +
            '</div>'
          : '') +
        '<div class="card' +
        (needReveal ? ' is-blurred' : '') +
        '"><div class="card-title">' +
        (needReveal ? '订单详情（保密中）' : '订单详情') +
        '</div>' +
        '<div class="row"><span class="label">品牌</span><span class="value">' +
        escapeHtml(needReveal ? '已选好' : order.brandName) +
        '</span></div>' +
        '<div class="row"><span class="label">产品</span><span class="value">' +
        escapeHtml(needReveal ? '神秘饮品' : order.productName) +
        '</span></div><div class="divider"></div>' +
        rows +
        (order.remark
          ? '<div class="row"><span class="label">备注</span><span class="value">' +
            escapeHtml(needReveal ? '有一份小备注' : order.remark) +
            '</span></div>'
          : '') +
        '</div>' +
        (needReveal
          ? ''
          : '<div class="card"><div class="preview-title">将发送到邮箱</div>' +
            '<div class="email-line">' +
            escapeHtml(recipientEmail) +
            '</div>' +
            '<pre class="preview-text">' +
            escapeHtml(orderText) +
            '</pre></div>' +
            '<button type="button" class="btn-primary" data-action="send" id="confirm-send">确认发给建华</button>') +
        '</div>';
    }

    paint();

    root.addEventListener('click', function (e) {
      var t = e.target.closest('[data-action]');
      if (!t) return;
      if (t.getAttribute('data-action') === 'back') {
        backOr('#/home');
        return;
      }
      if (t.getAttribute('data-action') === 'reveal') {
        state.surpriseRevealed = true;
        toast('揭晓！');
        paint();
        return;
      }
      if (t.getAttribute('data-action') === 'send') {
        if (sending) return;
        if (
          (order.surprise || state.surpriseMode) &&
          !state.surpriseRevealed
        ) {
          toast('请先揭晓再发送');
          return;
        }
        sending = true;
        var btn = root.querySelector('#confirm-send');
        if (btn) btn.disabled = true;
        showLoading('发送中…');
        sendOrderEmail({
          subject:
            '【Hello Miss Han】' +
            (order.surprise ? '替她选 · ' : '') +
            order.brandName +
            ' · ' +
            order.productName,
          body: orderText,
          fields: {
            动作: order.surprise ? '替她选点单' : '确认点单',
            品牌: order.brandName || '',
            产品: order.productName || '',
            收件人: recipientName || '建华',
            邮箱: recipientEmail || DEFAULT_EMAIL
          }
        })
          .then(function () {
            var user = getUser();
            if (window.OrderStore) {
              return window.OrderStore.addOrder({
                name: (user && user.nickName) || '',
                order: order
              }).catch(function () {});
            }
          })
          .then(function () {
            hideLoading();
            state.surpriseMode = false;
            state.surpriseRevealed = false;
            return showLoveQuoteModal();
          })
          .then(function () {
            navigate('#/home');
          })
          .catch(function (err) {
            hideLoading();
            sending = false;
            if (btn) btn.disabled = false;
            confirmModal({
              title: '发送失败',
              content: (err && err.message) || '邮件发送失败',
              confirmText: '回首页',
              cancelText: '知道了'
            }).then(function (ok) {
              if (ok) navigate('#/home');
            });
          });
      }
    });
  }

  function renderFeedback(root) {
    var order = state.currentOrder;
    var user = getUser();
    var images = [];
    var note = '';
    var busy = false;
    var lightbox = null;
    var maxPhotos =
      (window.PhotoStore && window.PhotoStore.MAX_PHOTOS_PER_POST) || 3;

    function paint() {
      var orderCard = order
        ? '<div class="card"><div class="card-title">本次点单</div>' +
          '<div class="order-line">' +
          escapeHtml(order.brandName) +
          ' · ' +
          escapeHtml(order.productName) +
          '</div>' +
          (order.selections || [])
            .map(function (s) {
              return (
                '<div class="order-sub">' +
                escapeHtml(s.label) +
                '：' +
                escapeHtml(s.value) +
                '</div>'
              );
            })
            .join('') +
          '</div>'
        : '<div class="card"><div class="card-title">拍照记录</div>' +
          '<div class="order-sub">发布后所有进站的人都能看见</div></div>';

      var photos = images
        .map(function (src, index) {
          return (
            '<div class="photo-item">' +
            '<img src="' +
            escapeHtml(src) +
            '" data-action="preview" data-index="' +
            index +
            '" alt="">' +
            '<button type="button" class="photo-del" data-action="remove" data-index="' +
            index +
            '">×</button></div>'
          );
        })
        .join('');

      root.innerHTML =
        '<div class="page">' +
        navBack('返回') +
        orderCard +
        '<div class="card"><div class="card-title">上传照片（最多 ' +
        maxPhotos +
        ' 张）</div><div class="photo-grid">' +
        photos +
        (images.length < maxPhotos
          ? '<button type="button" class="photo-add" data-action="add"><span class="plus">+</span>拍照/上传</button>'
          : '') +
        '</div></div>' +
        '<div class="card"><div class="card-title">说点什么</div>' +
        '<textarea class="remark" id="fb-note" maxlength="200" placeholder="想写给大家看的话…">' +
        escapeHtml(note) +
        '</textarea></div>' +
        '<button type="button" class="btn-primary" data-action="publish">发布到拍照记录</button>' +
        '<button type="button" class="btn-ghost" data-action="skip">返回</button>' +
        '</div>';

      var ta = root.querySelector('#fb-note');
      ta.addEventListener('input', function () {
        note = ta.value;
      });
    }

    function closeLightbox() {
      if (lightbox) {
        lightbox.remove();
        lightbox = null;
      }
    }

    state.pageCleanup = function () {
      closeLightbox();
    };

    var fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.multiple = true;
    fileInput.style.display = 'none';

    paint();
    root.appendChild(fileInput);

    fileInput.addEventListener('change', function () {
      var files = Array.prototype.slice.call(fileInput.files || []);
      fileInput.value = '';
      var remain = maxPhotos - images.length;
      files = files.slice(0, remain);
      if (!files.length) return;
      var readers = files.map(function (file) {
        return new Promise(function (resolve) {
          var reader = new FileReader();
          reader.onload = function () {
            resolve(reader.result);
          };
          reader.onerror = function () {
            resolve(null);
          };
          reader.readAsDataURL(file);
        });
      });
      Promise.all(readers).then(function (urls) {
        urls.filter(Boolean).forEach(function (u) {
          if (images.length < maxPhotos) images.push(u);
        });
        paint();
        root.appendChild(fileInput);
      });
    });

    root.addEventListener('click', function (e) {
      var t = e.target.closest('[data-action]');
      if (!t) return;
      var action = t.getAttribute('data-action');
      if (action === 'back' || action === 'skip') {
        backOr('#/home');
        return;
      }
      if (action === 'add') {
        fileInput.click();
        return;
      }
      if (action === 'remove') {
        images.splice(Number(t.getAttribute('data-index')), 1);
        paint();
        root.appendChild(fileInput);
        return;
      }
      if (action === 'preview') {
        closeLightbox();
        lightbox = document.createElement('div');
        lightbox.className = 'lightbox';
        lightbox.innerHTML =
          '<img src="' +
          escapeHtml(images[Number(t.getAttribute('data-index'))]) +
          '" alt="">';
        lightbox.addEventListener('click', closeLightbox);
        document.body.appendChild(lightbox);
        return;
      }
      if (action === 'publish') {
        if (busy) return;
        note = (root.querySelector('#fb-note') || {}).value || note;
        if (!images.length) {
          toast('请先拍照或上传照片');
          return;
        }
        if (!window.PhotoStore) {
          toast('相册服务未加载');
          return;
        }
        busy = true;
        showLoading('发布中…');
        window.PhotoStore.publishAlbumEntry({
          name: (user && user.nickName) || '',
          note: note,
          images: images.slice(0, maxPhotos),
          order: order
            ? {
                brandName: order.brandName,
                productName: order.productName
              }
            : null
        })
          .then(function () {
            hideLoading();
            toast('已发布，大家都能看见啦');
            setTimeout(function () {
              navigate('#/records');
            }, 700);
          })
          .catch(function (err) {
            hideLoading();
            busy = false;
            confirmModal({
              title: '发布失败',
              content: (err && err.message) || '发布失败',
              showCancel: false
            });
          });
      }
    });
  }

  function renderRecords(root) {
    var store = window.PhotoStore;
    var album = store && store.readCache ? store.readCache() : [];
    var thumbCache = {};
    var lightbox = null;

    function closeLightbox() {
      if (lightbox) {
        lightbox.remove();
        lightbox = null;
      }
    }
    state.pageCleanup = closeLightbox;

    function renderList(list) {
      if (!list || !list.length) {
        return '<div class="board-empty">还没有拍照记录，来发第一张吧</div>';
      }
      return list
        .map(function (item) {
          var title =
            item.order && (item.order.brandName || item.order.productName)
              ? escapeHtml(item.order.brandName || '') +
                (item.order.productName
                  ? ' · ' + escapeHtml(item.order.productName)
                  : '')
              : '日常打卡';
          var thumbs = (item.photoIds || [])
            .map(function (pid) {
              var src = thumbCache[pid] || '';
              return (
                '<button type="button" class="album-thumb" data-action="open-photo" data-id="' +
                escapeHtml(pid) +
                '">' +
                (src
                  ? '<img src="' + escapeHtml(src) + '" alt="">'
                  : '<span class="album-thumb-loading">…</span>') +
                '</button>'
              );
            })
            .join('');
          return (
            '<article class="card album-card">' +
            '<div class="rec-head"><div class="rec-title">' +
            escapeHtml(item.name || '匿名') +
            '</div><div class="rec-time">' +
            escapeHtml(item.createdAt || '') +
            '</div></div>' +
            '<div class="album-order">' +
            title +
            '</div>' +
            (item.note
              ? '<div class="rec-note">' + escapeHtml(item.note) + '</div>'
              : '') +
            '<div class="rec-photos album-photos">' +
            thumbs +
            '</div>' +
            '<button type="button" class="rec-del" data-action="delete" data-id="' +
            escapeHtml(item.id || '') +
            '">删除</button></article>'
          );
        })
        .join('');
    }

    function paint(list, statusText) {
      root.innerHTML =
        '<div class="page board-page">' +
        glows() +
        navBack('首页') +
        '<section class="panel-hero">' +
        '<p class="hero-kicker">Album</p>' +
        '<h1 class="game-hero-title">拍照记录</h1>' +
        '<p class="game-hero-sub">所有人都能看见 · 留下这一杯的瞬间</p>' +
        '</section>' +
        '<div class="board-toolbar">' +
        '<span class="board-status">' +
        escapeHtml(statusText || '') +
        '</span>' +
        '<button type="button" class="board-refresh" data-action="refresh">刷新</button>' +
        '</div>' +
        '<div class="board-list" id="album-list">' +
        renderList(list) +
        '</div>' +
        '<button type="button" class="btn-primary" data-action="add" style="margin-top:14px">我也要发布</button>' +
        '</div>';
    }

    function loadThumbs(list) {
      if (!store || !list || !list.length) return;
      var ids = [];
      list.forEach(function (item) {
        (item.photoIds || []).forEach(function (pid) {
          if (pid && !thumbCache[pid] && ids.indexOf(pid) < 0) ids.push(pid);
        });
      });
      ids.slice(0, 24).forEach(function (pid) {
        store
          .getPhoto(pid)
          .then(function (dataUrl) {
            thumbCache[pid] = dataUrl;
            var nodes = root.querySelectorAll(
              '[data-action="open-photo"][data-id="' + pid + '"]'
            );
            nodes.forEach(function (node) {
              node.innerHTML =
                '<img src="' + escapeHtml(dataUrl) + '" alt="">';
            });
          })
          .catch(function () {});
      });
    }

    function load() {
      if (!store) {
        paint([], '相册服务未加载');
        return;
      }
      paint(album, '加载中…');
      store
        .fetchAlbum()
        .then(function (list) {
          album = list;
          paint(list, '共 ' + list.length + ' 条');
          loadThumbs(list);
        })
        .catch(function (err) {
          paint(album, (err && err.message) || '加载失败');
          loadThumbs(album);
        });
    }

    root.addEventListener('click', function (e) {
      var t = e.target.closest('[data-action]');
      if (!t) return;
      var action = t.getAttribute('data-action');
      if (action === 'back') {
        navigate('#/home');
        return;
      }
      if (action === 'refresh') {
        load();
        return;
      }
      if (action === 'add') {
        navigate('#/feedback');
        return;
      }
      if (action === 'delete') {
        var aid = t.getAttribute('data-id');
        if (!aid || !store) return;
        confirmModal({
          title: '删除拍照记录',
          content: '确定删除这条拍照记录吗？删除后所有人都看不见。'
        }).then(function (ok) {
          if (!ok) return;
          showLoading('删除中…');
          store
            .removeAlbumEntry(aid)
            .then(function (list) {
              hideLoading();
              album = list;
              toast('已删除');
              paint(list, '共 ' + list.length + ' 条');
              loadThumbs(list);
            })
            .catch(function (err) {
              hideLoading();
              toast((err && err.message) || '删除失败');
            });
        });
        return;
      }
      if (action === 'open-photo') {
        var pid = t.getAttribute('data-id');
        if (!pid) return;
        if (thumbCache[pid]) {
          closeLightbox();
          lightbox = document.createElement('div');
          lightbox.className = 'lightbox';
          lightbox.innerHTML =
            '<img src="' + escapeHtml(thumbCache[pid]) + '" alt="">';
          lightbox.addEventListener('click', closeLightbox);
          document.body.appendChild(lightbox);
          return;
        }
        navigate('#/photo?id=' + encodeURIComponent(pid));
      }
    });

    load();
  }

  function renderOrders(root) {
    var store = window.OrderStore;
    var orders = store && store.readCache ? store.readCache() : [];

    function renderList(list) {
      if (!list || !list.length) {
        return '<div class="board-empty">还没有点单记录，去点一杯吧</div>';
      }
      return list
        .map(function (item) {
          var specs = (item.selections || [])
            .map(function (s) {
              return (
                '<div class="order-sub">' +
                escapeHtml(s.label || '') +
                ' · ' +
                escapeHtml(s.value || '') +
                '</div>'
              );
            })
            .join('');
          return (
            '<article class="card album-card">' +
            '<div class="rec-head"><div class="rec-title">' +
            escapeHtml(item.name || '匿名') +
            '</div><div class="rec-time">' +
            escapeHtml(item.createdAt || '') +
            '</div></div>' +
            '<div class="album-order">' +
            escapeHtml(item.brandName || '') +
            (item.productName
              ? ' · ' + escapeHtml(item.productName)
              : '') +
            '</div>' +
            specs +
            (item.remark
              ? '<div class="rec-note">' + escapeHtml(item.remark) + '</div>'
              : '') +
            '<button type="button" class="rec-del" data-action="delete" data-id="' +
            escapeHtml(item.id || '') +
            '">删除</button></article>'
          );
        })
        .join('');
    }

    function paint(list, statusText) {
      root.innerHTML =
        '<div class="page board-page">' +
        glows() +
        navBack('首页') +
        '<section class="panel-hero">' +
        '<p class="hero-kicker">Orders</p>' +
        '<h1 class="game-hero-title">点单记录</h1>' +
        '<p class="game-hero-sub">所有人都能看见 · 留下点过的那一杯</p>' +
        '</section>' +
        '<div class="board-toolbar">' +
        '<span class="board-status">' +
        escapeHtml(statusText || '') +
        '</span>' +
        '<button type="button" class="board-refresh" data-action="refresh">刷新</button>' +
        '</div>' +
        '<div class="board-list" id="order-list">' +
        renderList(list) +
        '</div></div>';
    }

    function load() {
      if (!store) {
        paint([], '记录服务未加载');
        return;
      }
      paint(orders, '加载中…');
      store
        .fetchOrders()
        .then(function (list) {
          orders = list || [];
          paint(orders, '共 ' + orders.length + ' 条');
        })
        .catch(function (err) {
          paint(orders, (err && err.message) || '加载失败');
        });
    }

    root.addEventListener('click', function (e) {
      var t = e.target.closest('[data-action]');
      if (!t) return;
      var action = t.getAttribute('data-action');
      if (action === 'back') {
        navigate('#/home');
        return;
      }
      if (action === 'refresh') {
        load();
        return;
      }
      if (action === 'delete') {
        var oid = t.getAttribute('data-id');
        if (!oid || !store) return;
        confirmModal({
          title: '删除点单记录',
          content: '确定删除这条点单记录吗？删除后所有人都看不见。'
        }).then(function (ok) {
          if (!ok) return;
          showLoading('删除中…');
          store
            .removeOrder(oid)
            .then(function (list) {
              hideLoading();
              orders = list || [];
              toast('已删除');
              paint(orders, '共 ' + orders.length + ' 条');
            })
            .catch(function (err) {
              hideLoading();
              toast((err && err.message) || '删除失败');
            });
        });
      }
    });

    load();
  }

  function renderBoard(root) {
    var user = getUser();
    var store = window.BoardStore;
    var busy = false;
    var items = store && store.readCache ? store.readCache() : [];

    function renderList(list) {
      if (!list || !list.length) {
        return '<div class="board-empty">还没有留言，来写第一条吧</div>';
      }
      return list
        .map(function (m) {
          return (
            '<article class="board-item">' +
            '<div class="board-item-head">' +
            '<span class="board-item-name">' +
            escapeHtml(m.name || '匿名') +
            '</span>' +
            '<span class="board-item-time">' +
            escapeHtml(m.createdAt || '') +
            '</span></div>' +
            '<p class="board-item-text">' +
            escapeHtml(m.text || '') +
            '</p>' +
            '<button type="button" class="rec-del" data-action="delete" data-id="' +
            escapeHtml(m.id || '') +
            '">删除</button></article>'
          );
        })
        .join('');
    }

    function paint(list, statusText) {
      var maxText = (store && store.MAX_TEXT) || 200;
      var maxName = (store && store.MAX_NAME) || 16;
      root.innerHTML =
        '<div class="page board-page">' +
        glows() +
        navBack('首页') +
        '<section class="panel-hero">' +
        '<p class="hero-kicker">Guestbook</p>' +
        '<h1 class="game-hero-title">留言墙</h1>' +
        '<p class="game-hero-sub">所有人都能看见 · 写下此刻的心情</p>' +
        '</section>' +
        '<form class="board-form" id="board-form">' +
        '<div class="field">' +
        '<div class="label">昵称</div>' +
        '<input type="text" id="board-name" maxlength="' +
        maxName +
        '" placeholder="怎么称呼你" value="' +
        escapeHtml((user && user.nickName) || '') +
        '">' +
        '</div>' +
        '<div class="field">' +
        '<div class="label">留言</div>' +
        '<textarea class="remark board-textarea" id="board-text" maxlength="' +
        maxText +
        '" placeholder="想对她（他）说的话…" rows="3"></textarea>' +
        '</div>' +
        '<button type="submit" class="btn-primary" id="board-submit">发布留言</button>' +
        '</form>' +
        '<div class="board-toolbar">' +
        '<span class="board-status" id="board-status">' +
        escapeHtml(statusText || '') +
        '</span>' +
        '<button type="button" class="board-refresh" data-action="refresh">刷新</button>' +
        '</div>' +
        '<div class="board-list" id="board-list">' +
        renderList(list) +
        '</div></div>';

      var form = root.querySelector('#board-form');
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (busy || !store) return;
        var nameEl = root.querySelector('#board-name');
        var textEl = root.querySelector('#board-text');
        var name = (nameEl && nameEl.value) || '';
        var text = (textEl && textEl.value) || '';
        busy = true;
        var btn = root.querySelector('#board-submit');
        if (btn) btn.disabled = true;
        showLoading('发布中…');
        store
          .postMessage({ name: name, text: text })
          .then(function (result) {
            hideLoading();
            busy = false;
            toast('发布成功');
            paint(result.items, '已更新 · 共 ' + result.items.length + ' 条');
          })
          .catch(function (err) {
            hideLoading();
            busy = false;
            if (btn) btn.disabled = false;
            toast((err && err.message) || '发布失败');
          });
      });
    }

    function load() {
      if (!store) {
        paint([], '留言服务未加载');
        return;
      }
      paint(items, '加载中…');
      store
        .fetchWall()
        .then(function (list) {
          items = list;
          paint(list, '共 ' + list.length + ' 条留言');
        })
        .catch(function (err) {
          paint(items, (err && err.message) || '加载失败，可稍后刷新');
        });
    }

    root.addEventListener('click', function (e) {
      var t = e.target.closest('[data-action]');
      if (!t) return;
      var action = t.getAttribute('data-action');
      if (action === 'back') {
        navigate('#/home');
        return;
      }
      if (action === 'refresh') {
        load();
        return;
      }
      if (action === 'delete') {
        var mid = t.getAttribute('data-id');
        if (!mid || !store) return;
        confirmModal({
          title: '删除留言',
          content: '确定删除这条留言吗？删除后所有人都看不见。'
        }).then(function (ok) {
          if (!ok) return;
          showLoading('删除中…');
          store
            .removeMessage(mid)
            .then(function (list) {
              hideLoading();
              items = list;
              toast('已删除');
              paint(list, '共 ' + list.length + ' 条留言');
            })
            .catch(function (err) {
              hideLoading();
              toast((err && err.message) || '删除失败');
            });
        });
      }
    });

    load();
  }

  function renderGames(root) {
    var truthCount = Array.isArray(window.TRUTH_QUESTIONS)
      ? window.TRUTH_QUESTIONS.length
      : 0;
    var games = [
      {
        action: 'play',
        type: 'dice',
        mark: '01',
        label: '色子比大小',
        sub: '掷骰子，点数大者胜'
      },
      {
        action: 'play',
        type: 'rps',
        mark: '02',
        label: '猜拳对战',
        sub: '石头剪刀布，同屏对决'
      },
      {
        action: 'truth',
        mark: '03',
        label: '真心话老虎机',
        sub: truthCount + ' 题滚动抽取'
      },
      {
        action: 'mini',
        type: 'pay',
        mark: '04',
        label: '今天谁请客',
        sub: '抛硬币决定买单的人'
      },
      {
        action: 'mini',
        type: 'reaction',
        mark: '05',
        label: '手速挑战',
        sub: '粉色亮起立刻点，测反应'
      },
      {
        action: 'mini',
        type: 'guess',
        mark: '06',
        label: '猜数字',
        sub: '1～50，高了低了慢慢逼近'
      },
      {
        action: 'mini',
        type: 'memory',
        mark: '07',
        label: '甜蜜翻牌',
        sub: '找出相同的一对饮品'
      }
    ];

    root.innerHTML =
      '<div class="page games-page">' +
      glows() +
      navBack('首页') +
      '<section class="panel-hero">' +
      '<p class="hero-kicker">Playtime</p>' +
      '<h1 class="game-hero-title">小游戏</h1>' +
      '<p class="game-hero-sub">同屏对决，或一人练习 · 共 ' +
      games.length +
      ' 款</p>' +
      '</section>' +
      '<div class="feature-stack">' +
      games
        .map(function (g) {
          return (
            '<button type="button" class="feature-tile feature-tile--row" data-action="' +
            g.action +
            '"' +
            (g.type ? ' data-type="' + g.type + '"' : '') +
            '>' +
            '<span class="feature-mark">' +
            g.mark +
            '</span>' +
            '<span class="feature-text"><span class="feature-label">' +
            escapeHtml(g.label) +
            '</span>' +
            '<span class="feature-sub">' +
            escapeHtml(g.sub) +
            '</span></span>' +
            '<span class="feature-chevron">›</span></button>'
          );
        })
        .join('') +
      '</div></div>';

    root.addEventListener('click', function (e) {
      var t = e.target.closest('[data-action]');
      if (!t) return;
      var action = t.getAttribute('data-action');
      if (action === 'back') {
        navigate('#/home');
        return;
      }
      if (action === 'play') {
        navigate(
          '#/play?type=' + encodeURIComponent(t.getAttribute('data-type'))
        );
        return;
      }
      if (action === 'truth') {
        navigate('#/truth');
        return;
      }
      if (action === 'mini') {
        navigate(
          '#/mini?type=' + encodeURIComponent(t.getAttribute('data-type'))
        );
      }
    });
  }

  function rpsWinner(a, b) {
    if (a === b) return 0;
    if (
      (a === 'rock' && b === 'scissors') ||
      (a === 'scissors' && b === 'paper') ||
      (a === 'paper' && b === 'rock')
    ) {
      return 1;
    }
    return 2;
  }

  function renderPlay(root, query) {
    var type = query.type || 'dice';
    if (type === 'wheel') type = 'dice';
    if (type !== 'dice' && type !== 'rps') type = 'dice';
    var gameTitle = type === 'dice' ? '色子比大小' : '猜拳对战';
    var gs = {
      mode: 'local2p',
      rolling: false,
      diceTurn: '',
      diceP1: '',
      diceP2: '',
      diceScore1: '',
      diceScore2: '',
      rps1: '',
      rps2: '',
      rpsShow1: '❔',
      rpsShow2: '❔',
      resultText: '',
      rollTimer: null
    };

    state.pageCleanup = function () {
      if (gs.rollTimer) clearInterval(gs.rollTimer);
    };

    function paint() {
      var solo = gs.mode === 'solo';
      var html =
        '<div class="page">' +
        navBack('小游戏') +
        '<div class="banner-name">' +
        escapeHtml(gameTitle) +
        '</div>' +
        '<div class="mode-tabs">' +
        '<button type="button" class="tab' +
        (gs.mode === 'local2p' ? ' on' : '') +
        '" data-action="mode" data-mode="local2p">面对面同屏</button>' +
        '<button type="button" class="tab' +
        (gs.mode === 'solo' ? ' on' : '') +
        '" data-action="mode" data-mode="solo">单人练习</button></div>';

      if (type === 'dice') {
        html +=
          '<div class="board">' +
          '<div class="seat"><div class="seat-name">' +
          (solo ? '我' : '玩家1') +
          '</div>' +
          '<div class="dice-face' +
          (gs.rolling && gs.diceTurn === 'p1' ? ' spin' : '') +
          '">' +
          escapeHtml(gs.diceP1 || '🎲') +
          '</div>' +
          '<div class="score">点数 ' +
          escapeHtml(gs.diceScore1 || '-') +
          '</div>' +
          '<button type="button" class="act-btn" data-action="dice" data-who="p1">掷色子</button></div>' +
          '<div class="vs">VS</div>' +
          '<div class="seat"><div class="seat-name">' +
          (solo ? '电脑' : '玩家2') +
          '</div>' +
          '<div class="dice-face' +
          (gs.rolling && gs.diceTurn === 'p2' ? ' spin' : '') +
          '">' +
          escapeHtml(gs.diceP2 || '🎲') +
          '</div>' +
          '<div class="score">点数 ' +
          escapeHtml(gs.diceScore2 || '-') +
          '</div>' +
          (solo
            ? ''
            : '<button type="button" class="act-btn" data-action="dice" data-who="p2">掷色子</button>') +
          '</div></div>';
      } else {
        html +=
          '<div class="board column">' +
          '<div class="seat wide"><div class="seat-name">' +
          (solo ? '我' : '玩家1（上方）') +
          '</div>' +
          '<div class="rps-pick">' +
          escapeHtml(gs.rpsShow1) +
          '</div>' +
          '<div class="rps-row">' +
          '<button type="button" class="rps-btn" data-action="rps" data-who="p1" data-choice="rock">✊</button>' +
          '<button type="button" class="rps-btn" data-action="rps" data-who="p1" data-choice="scissors">✌️</button>' +
          '<button type="button" class="rps-btn" data-action="rps" data-who="p1" data-choice="paper">✋</button>' +
          '</div></div>' +
          '<div class="vs">VS</div>' +
          '<div class="seat wide"><div class="seat-name">' +
          (solo ? '电脑' : '玩家2（下方）') +
          '</div>' +
          '<div class="rps-pick">' +
          escapeHtml(gs.rpsShow2) +
          '</div>' +
          (solo
            ? ''
            : '<div class="rps-row">' +
              '<button type="button" class="rps-btn" data-action="rps" data-who="p2" data-choice="rock">✊</button>' +
              '<button type="button" class="rps-btn" data-action="rps" data-who="p2" data-choice="scissors">✌️</button>' +
              '<button type="button" class="rps-btn" data-action="rps" data-who="p2" data-choice="paper">✋</button>' +
              '</div>') +
          '</div></div>';
      }

      if (gs.resultText) {
        html +=
          '<div class="game-result">' + escapeHtml(gs.resultText) + '</div>';
      }
      html +=
        '<button type="button" class="again" data-action="reset">再来一局</button></div>';
      root.innerHTML = html;
    }

    function resetGame() {
      if (gs.rollTimer) clearInterval(gs.rollTimer);
      gs.rolling = false;
      gs.diceTurn = '';
      gs.diceP1 = '';
      gs.diceP2 = '';
      gs.diceScore1 = '';
      gs.diceScore2 = '';
      gs.rps1 = '';
      gs.rps2 = '';
      gs.rpsShow1 = '❔';
      gs.rpsShow2 = '❔';
      gs.resultText = '';
      paint();
    }

    function tryDiceSettle() {
      var s1 = Number(gs.diceScore1);
      var s2 = Number(gs.diceScore2);
      if (!s1 || !s2) return;
      var resultText = '平局！';
      if (s1 > s2) resultText = '玩家1 胜！';
      if (s2 > s1) resultText = '玩家2 胜！';
      if (gs.mode === 'solo') {
        resultText = s1 > s2 ? '你赢了！' : s1 < s2 ? '电脑赢了' : '平局！';
      }
      gs.resultText = resultText;
      paint();
    }

    function soloDiceReply() {
      var score = Math.floor(Math.random() * 6) + 1;
      gs.diceP2 = DICE_EMOJI[score - 1];
      gs.diceScore2 = score;
      tryDiceSettle();
    }

    function diceRoll(who) {
      if (gs.rolling) return;
      gs.rolling = true;
      gs.diceTurn = who;
      gs.resultText = '';
      paint();
      var n = 0;
      if (gs.rollTimer) clearInterval(gs.rollTimer);
      gs.rollTimer = setInterval(function () {
        n += 1;
        var face = DICE_EMOJI[Math.floor(Math.random() * 6)];
        if (who === 'p1') gs.diceP1 = face;
        else gs.diceP2 = face;
        paint();
        if (n > 10) {
          clearInterval(gs.rollTimer);
          gs.rollTimer = null;
          var score = Math.floor(Math.random() * 6) + 1;
          if (who === 'p1') {
            gs.diceP1 = DICE_EMOJI[score - 1];
            gs.diceScore1 = score;
          } else {
            gs.diceP2 = DICE_EMOJI[score - 1];
            gs.diceScore2 = score;
          }
          gs.rolling = false;
          gs.diceTurn = '';
          if (gs.mode === 'solo' && who === 'p1') {
            paint();
            setTimeout(soloDiceReply, 400);
          } else {
            tryDiceSettle();
            if (!gs.resultText) paint();
          }
        }
      }, 80);
    }

    function revealRps(r1, r2) {
      var w = rpsWinner(r1, r2);
      var resultText = '平局！';
      if (w === 1) resultText = gs.mode === 'solo' ? '你赢了！' : '玩家1 胜！';
      if (w === 2) resultText = gs.mode === 'solo' ? '电脑赢了' : '玩家2 胜！';
      gs.rpsShow1 = RPS_MAP[r1];
      gs.rpsShow2 = RPS_MAP[r2];
      gs.resultText = resultText;
      paint();
    }

    function rpsPick(who, choice) {
      if (who === 'p1') {
        gs.rps1 = choice;
        gs.rpsShow1 = '已选';
        gs.resultText = '';
      } else {
        gs.rps2 = choice;
        gs.rpsShow2 = '已选';
        gs.resultText = '';
      }
      if (gs.mode === 'solo' && who === 'p1') {
        var ai = ['rock', 'scissors', 'paper'][Math.floor(Math.random() * 3)];
        gs.rps2 = ai;
        revealRps(choice, ai);
        return;
      }
      paint();
      if (gs.rps1 && gs.rps2) revealRps(gs.rps1, gs.rps2);
    }

    paint();

    root.addEventListener('click', function (e) {
      var t = e.target.closest('[data-action]');
      if (!t) return;
      var action = t.getAttribute('data-action');
      if (action === 'back') {
        navigate('#/games');
        return;
      }
      if (action === 'mode') {
        gs.mode = t.getAttribute('data-mode');
        resetGame();
        return;
      }
      if (action === 'reset') {
        resetGame();
        return;
      }
      if (action === 'dice') {
        diceRoll(t.getAttribute('data-who'));
        return;
      }
      if (action === 'rps') {
        rpsPick(t.getAttribute('data-who'), t.getAttribute('data-choice'));
      }
    });
  }

  function renderMini(root, query) {
    var type = (query && query.type) || 'pay';
    var allowed = { pay: 1, reaction: 1, guess: 1, memory: 1 };
    if (!allowed[type]) type = 'pay';
    var timers = [];
    function clearTimers() {
      timers.forEach(clearTimeout);
      timers = [];
    }
    state.pageCleanup = clearTimers;

    var titles = {
      pay: '今天谁请客',
      reaction: '手速挑战',
      guess: '猜数字',
      memory: '甜蜜翻牌'
    };
    var subs = {
      pay: '抛一下，今天谁买单',
      reaction: '粉色亮起立刻点下去',
      guess: '系统想一个数，你来猜',
      memory: '翻开两张，找出相同的一对'
    };

    if (type === 'pay') {
      var flipping = false;
      var side = '';
      var result = '';
      function paintPay() {
        root.innerHTML =
          '<div class="page mini-page">' +
          navBack('小游戏') +
          '<div class="game-hero-title">' +
          titles.pay +
          '</div>' +
          '<div class="game-hero-sub">' +
          subs.pay +
          '</div>' +
          '<div class="coin-stage">' +
          '<div class="coin' +
          (flipping ? ' is-flip' : '') +
          (side ? ' is-' + side : '') +
          '">' +
          '<div class="coin-face coin-front">我</div>' +
          '<div class="coin-face coin-back">你</div></div></div>' +
          (result
            ? '<div class="game-result">' + escapeHtml(result) + '</div>'
            : '<div class="mini-hint">正面「我请客」· 反面「你请客」</div>') +
          '<div class="sticky-footer">' +
          '<button type="button" class="btn-primary" data-action="flip"' +
          (flipping ? ' disabled' : '') +
          '>' +
          (flipping ? '抛掷中…' : result ? '再抛一次' : '抛硬币') +
          '</button></div></div>';
      }
      paintPay();
      root.addEventListener('click', function (e) {
        var t = e.target.closest('[data-action]');
        if (!t) return;
        if (t.getAttribute('data-action') === 'back') {
          navigate('#/games');
          return;
        }
        if (t.getAttribute('data-action') === 'flip') {
          if (flipping) return;
          flipping = true;
          result = '';
          side = '';
          paintPay();
          clearTimers();
          timers.push(
            setTimeout(function () {
              side = Math.random() < 0.5 ? 'front' : 'back';
              result = side === 'front' ? '今天我请客' : '今天你请客';
              flipping = false;
              paintPay();
            }, 1200)
          );
        }
      });
      return;
    }

    if (type === 'reaction') {
      var phase = 'idle'; // idle | wait | go | done
      var startedAt = 0;
      var waitTimer = null;
      var best = null;
      var lastMs = null;
      var early = false;
      function paintReaction() {
        var msg = '准备好后点「开始」';
        if (phase === 'wait') msg = '等粉色亮起…不要提前点';
        if (phase === 'go') msg = '就是现在！点！';
        if (phase === 'done' && early) msg = '太早了，重新来';
        if (phase === 'done' && !early && lastMs != null) {
          msg = '反应 ' + lastMs + ' ms';
        }
        root.innerHTML =
          '<div class="page mini-page">' +
          navBack('小游戏') +
          '<div class="game-hero-title">' +
          titles.reaction +
          '</div>' +
          '<div class="game-hero-sub">' +
          subs.reaction +
          '</div>' +
          '<button type="button" class="react-pad is-' +
          phase +
          '" data-action="tap">' +
          '<span class="react-msg">' +
          escapeHtml(msg) +
          '</span></button>' +
          (best != null
            ? '<div class="mini-hint">本局最佳 ' + best + ' ms</div>'
            : '<div class="mini-hint">亮起后再点，越快越好</div>') +
          '<div class="sticky-footer">' +
          '<button type="button" class="btn-primary" data-action="start"' +
          (phase === 'wait' || phase === 'go' ? ' disabled' : '') +
          '>开始</button></div></div>';
      }
      function armWait() {
        phase = 'wait';
        early = false;
        lastMs = null;
        paintReaction();
        if (waitTimer) clearTimeout(waitTimer);
        waitTimer = setTimeout(function () {
          phase = 'go';
          startedAt = Date.now();
          paintReaction();
        }, 900 + Math.floor(Math.random() * 2200));
        timers.push(waitTimer);
      }
      paintReaction();
      root.addEventListener('click', function (e) {
        var t = e.target.closest('[data-action]');
        if (!t) return;
        var action = t.getAttribute('data-action');
        if (action === 'back') {
          if (waitTimer) clearTimeout(waitTimer);
          navigate('#/games');
          return;
        }
        if (action === 'start') {
          if (phase === 'wait' || phase === 'go') return;
          armWait();
          return;
        }
        if (action === 'tap') {
          if (phase === 'wait') {
            if (waitTimer) clearTimeout(waitTimer);
            phase = 'done';
            early = true;
            paintReaction();
            return;
          }
          if (phase === 'go') {
            lastMs = Date.now() - startedAt;
            if (best == null || lastMs < best) best = lastMs;
            phase = 'done';
            early = false;
            paintReaction();
          }
        }
      });
      return;
    }

    if (type === 'guess') {
      var secret = 1 + Math.floor(Math.random() * 50);
      var tries = 0;
      var hint = '想好一个 1～50 的数，开始猜吧';
      var done = false;
      var history = [];
      function paintGuess() {
        root.innerHTML =
          '<div class="page mini-page">' +
          navBack('小游戏') +
          '<div class="game-hero-title">' +
          titles.guess +
          '</div>' +
          '<div class="game-hero-sub">' +
          subs.guess +
          '</div>' +
          '<div class="guess-panel">' +
          '<div class="guess-hint">' +
          escapeHtml(hint) +
          '</div>' +
          '<div class="guess-meta">已猜 ' +
          tries +
          ' 次</div>' +
          (history.length
            ? '<div class="guess-log">' +
              history
                .map(function (h) {
                  return '<span>' + escapeHtml(h) + '</span>';
                })
                .join('') +
              '</div>'
            : '') +
          (done
            ? ''
            : '<div class="guess-row">' +
              '<input type="number" id="guess-input" class="guess-input" min="1" max="50" placeholder="输入数字" inputmode="numeric">' +
              '<button type="button" class="act-btn" data-action="submit">猜</button></div>') +
          '</div>' +
          '<div class="sticky-footer">' +
          '<button type="button" class="btn-primary" data-action="again">' +
          (done ? '再来一局' : '换个数重开') +
          '</button></div></div>';
      }
      function resetGuess() {
        secret = 1 + Math.floor(Math.random() * 50);
        tries = 0;
        done = false;
        history = [];
        hint = '想好一个 1～50 的数，开始猜吧';
        paintGuess();
      }
      paintGuess();
      root.addEventListener('click', function (e) {
        var t = e.target.closest('[data-action]');
        if (!t) return;
        var action = t.getAttribute('data-action');
        if (action === 'back') {
          navigate('#/games');
          return;
        }
        if (action === 'again') {
          resetGuess();
          return;
        }
        if (action === 'submit') {
          if (done) return;
          var input = root.querySelector('#guess-input');
          var n = input ? Number(input.value) : NaN;
          if (!n || n < 1 || n > 50) {
            toast('请输入 1～50 的整数');
            return;
          }
          tries += 1;
          if (n === secret) {
            done = true;
            hint = '猜对了！答案是 ' + secret + '，用了 ' + tries + ' 次';
            history.unshift(n + ' ✓');
          } else if (n < secret) {
            hint = '太小了，再大一点';
            history.unshift(n + ' ↑');
          } else {
            hint = '太大了，再小一点';
            history.unshift(n + ' ↓');
          }
          history = history.slice(0, 8);
          paintGuess();
        }
      });
      return;
    }

    // memory
    var icons = ['拿', '美', '摩', '冰', '热', '茶'];
    var deck = [];
    var flipped = [];
    var lock = false;
    var moves = 0;
    var matched = 0;
    var doneMem = false;

    function shuffle(arr) {
      var a = arr.slice();
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = a[i];
        a[i] = a[j];
        a[j] = tmp;
      }
      return a;
    }

    function buildDeck() {
      deck = shuffle(
        icons.concat(icons).map(function (label, i) {
          return {
            id: i + '_' + label,
            label: label,
            open: false,
            done: false
          };
        })
      );
      flipped = [];
      lock = false;
      moves = 0;
      matched = 0;
      doneMem = false;
    }

    function paintMemory() {
      root.innerHTML =
        '<div class="page mini-page">' +
        navBack('小游戏') +
        '<div class="game-hero-title">' +
        titles.memory +
        '</div>' +
        '<div class="game-hero-sub">' +
        subs.memory +
        '</div>' +
        '<div class="memory-meta">步数 ' +
        moves +
        ' · 已配对 ' +
        matched +
        '/' +
        icons.length +
        '</div>' +
        '<div class="memory-grid">' +
        deck
          .map(function (card, idx) {
            var show = card.open || card.done;
            return (
              '<button type="button" class="memory-card' +
              (show ? ' is-open' : '') +
              (card.done ? ' is-done' : '') +
              '" data-action="flip" data-index="' +
              idx +
              '"' +
              (card.done || lock ? ' disabled' : '') +
              '>' +
              '<span class="memory-back">?</span>' +
              '<span class="memory-front">' +
              escapeHtml(card.label) +
              '</span></button>'
            );
          })
          .join('') +
        '</div>' +
        (doneMem
          ? '<div class="game-result">全部配对成功！共 ' + moves + ' 步</div>'
          : '') +
        '<div class="sticky-footer">' +
        '<button type="button" class="btn-primary" data-action="restart">重新开始</button></div></div>';
    }

    buildDeck();
    paintMemory();
    root.addEventListener('click', function (e) {
      var t = e.target.closest('[data-action]');
      if (!t) return;
      var action = t.getAttribute('data-action');
      if (action === 'back') {
        navigate('#/games');
        return;
      }
      if (action === 'restart') {
        clearTimers();
        buildDeck();
        paintMemory();
        return;
      }
      if (action === 'flip') {
        if (lock || doneMem) return;
        var idx = Number(t.getAttribute('data-index'));
        var card = deck[idx];
        if (!card || card.open || card.done) return;
        card.open = true;
        flipped.push(idx);
        paintMemory();
        if (flipped.length < 2) return;
        moves += 1;
        var a = deck[flipped[0]];
        var b = deck[flipped[1]];
        if (a.label === b.label) {
          a.done = true;
          b.done = true;
          flipped = [];
          matched += 1;
          if (matched >= icons.length) doneMem = true;
          paintMemory();
        } else {
          lock = true;
          paintMemory();
          timers.push(
            setTimeout(function () {
              a.open = false;
              b.open = false;
              flipped = [];
              lock = false;
              paintMemory();
            }, 700)
          );
        }
      }
    });
  }

  function renderPhoto(root, query) {
    var id = (query && query.id) || '';
    root.innerHTML =
      '<div class="page photo-page">' +
      glows() +
      '<div class="panel-hero">' +
      '<p class="hero-kicker">Photo</p>' +
      '<h1 class="game-hero-title">拍照记录</h1>' +
      '<p class="game-hero-sub" id="photo-status">加载中…</p>' +
      '</div>' +
      '<div class="photo-view-wrap" id="photo-view-wrap">' +
      '<div class="photo-view-loading">正在打开照片…</div>' +
      '</div>' +
      (isLoggedIn()
        ? '<button type="button" class="btn-ghost" data-action="home">回首页</button>'
        : '') +
      '</div>';

    root.addEventListener('click', function (e) {
      var t = e.target.closest('[data-action]');
      if (!t) return;
      if (t.getAttribute('data-action') === 'home') navigate('#/home');
    });

    var status = root.querySelector('#photo-status');
    var wrap = root.querySelector('#photo-view-wrap');
    if (!id || !window.PhotoStore) {
      status.textContent = '链接无效';
      wrap.innerHTML = '<div class="board-empty">未找到照片</div>';
      return;
    }
    window.PhotoStore.getPhoto(id)
      .then(function (dataUrl) {
        status.textContent = '来自 Hello Miss Han';
        wrap.innerHTML =
          '<img class="photo-view-img" src="' +
          escapeHtml(dataUrl) +
          '" alt="反馈照片">';
      })
      .catch(function (err) {
        status.textContent = '加载失败';
        wrap.innerHTML =
          '<div class="board-empty">' +
          escapeHtml((err && err.message) || '照片无法打开') +
          '</div>';
      });
  }

  function renderTruth(root) {
    var QUESTIONS = Array.isArray(window.TRUTH_QUESTIONS)
      ? window.TRUTH_QUESTIONS
      : [];
    var store = window.SlotStore;
    var user = getUser();
    var itemH = ITEM_H;
    var reel = [];
    var baseRound = 2;
    var offsetY = 0;
    var transition = 'none';
    var spinning = false;
    var result = '';
    var selectedUid = -1;
    var spinTimers = [];
    var history = store && store.readCache ? store.readCache() : [];
    var historyStatus = '加载中…';
    var saving = false;

    function clearSpinTimers() {
      spinTimers.forEach(clearTimeout);
      spinTimers = [];
    }

    state.pageCleanup = clearSpinTimers;

    function buildReel() {
      reel = [];
      var uid = 0;
      for (var r = 0; r < 8; r++) {
        for (var i = 0; i < QUESTIONS.length; i++) {
          reel.push({ uid: uid++, text: QUESTIONS[i], qIndex: i });
        }
      }
      baseRound = 2;
      var startIndex = baseRound * QUESTIONS.length;
      offsetY = -(startIndex * itemH - itemH);
      transition = 'none';
      result = '';
      selectedUid = -1;
    }

    function renderHistoryList(list) {
      if (!list || !list.length) {
        return '<div class="board-empty">还没有公开记录，摇一次就会出现在这里</div>';
      }
      return list
        .map(function (item) {
          return (
            '<article class="board-item slot-history-item">' +
            '<div class="board-item-head">' +
            '<span class="board-item-name">' +
            escapeHtml(item.name || '匿名') +
            '</span>' +
            '<span class="board-item-time">' +
            escapeHtml(item.createdAt || '') +
            '</span></div>' +
            '<p class="board-item-text">' +
            escapeHtml(item.text || '') +
            '</p></article>'
          );
        })
        .join('');
    }

    function paint() {
      var items = reel
        .map(function (item) {
          var cls =
            selectedUid === item.uid ? 'is-selected' : 'is-blurred';
          return (
            '<div class="slot-item ' +
            cls +
            '">' +
            '<div class="q-text">' +
            escapeHtml(item.text) +
            '</div>' +
            (selectedUid !== item.uid ? '<div class="frost"></div>' : '') +
            '</div>'
          );
        })
        .join('');

      root.innerHTML =
        '<div class="page truth-page">' +
        navBack('小游戏') +
        '<div class="game-hero-title">真心话老虎机</div>' +
        '<div class="game-hero-sub">滚动抽题 · 结果公开可见 · 共 ' +
        QUESTIONS.length +
        ' 题</div>' +
        '<div class="slot-frame"><div class="slot-window">' +
        '<div class="slot-highlight"></div>' +
        '<div class="slot-reel" id="slot-reel" style="transform:translateY(' +
        offsetY +
        'px);transition:' +
        transition +
        '">' +
        items +
        '</div></div>' +
        '<div class="slot-mask top"></div><div class="slot-mask bottom"></div></div>' +
        (result
          ? '<div class="result-card"><div class="result-label">抽中题目</div>' +
            '<div class="result-text">' +
            escapeHtml(result) +
            '</div>' +
            (saving
              ? '<div class="slot-save-hint">正在同步公开记录…</div>'
              : '') +
            '</div>'
          : '') +
        '<div class="sticky-footer">' +
        '<button type="button" class="btn-primary" data-action="spin"' +
        (spinning || !QUESTIONS.length ? ' disabled' : '') +
        '>' +
        (spinning ? '抽取中…' : result ? '再抽一次' : '开始抽取') +
        '</button></div>' +
        '<section class="slot-history">' +
        '<div class="slot-history-head">' +
        '<h2 class="slot-history-title">公开抽题记录</h2>' +
        '<p class="slot-history-sub">所有人都能看见</p></div>' +
        '<div class="board-toolbar">' +
        '<span class="board-status">' +
        escapeHtml(historyStatus) +
        '</span>' +
        '<div class="slot-history-actions">' +
        '<button type="button" class="board-refresh" data-action="refresh">刷新</button>' +
        '<button type="button" class="board-refresh slot-clear-btn" data-action="clear"' +
        (!history.length ? ' disabled' : '') +
        '>一键清空</button></div></div>' +
        '<div class="board-list" id="slot-history-list">' +
        renderHistoryList(history) +
        '</div></section></div>';
    }

    function patchHistoryDom() {
      var statusEl = root.querySelector('.slot-history .board-status');
      var listEl = root.querySelector('#slot-history-list');
      var clearBtn = root.querySelector('[data-action="clear"]');
      if (statusEl) statusEl.textContent = historyStatus;
      if (listEl) listEl.innerHTML = renderHistoryList(history);
      if (clearBtn) clearBtn.disabled = !history.length;
      var hint = root.querySelector('.slot-save-hint');
      if (saving && result) {
        if (!hint) {
          var card = root.querySelector('.result-card');
          if (card) {
            hint = document.createElement('div');
            hint.className = 'slot-save-hint';
            hint.textContent = '正在同步公开记录…';
            card.appendChild(hint);
          }
        }
      } else if (hint) {
        hint.remove();
      }
    }

    function paintOrPatch() {
      if (spinning) patchHistoryDom();
      else paint();
    }

    function loadHistory() {
      if (!store) {
        historyStatus = '记录服务未加载';
        paintOrPatch();
        return;
      }
      historyStatus = '加载中…';
      paintOrPatch();
      store
        .fetchHistory()
        .then(function (list) {
          history = list || [];
          historyStatus = '共 ' + history.length + ' 条';
          paintOrPatch();
        })
        .catch(function (err) {
          historyStatus = (err && err.message) || '加载失败';
          paintOrPatch();
        });
    }

    function publishResult(text) {
      if (!store || !text) return;
      saving = true;
      paintOrPatch();
      store
        .addResult({
          name: (user && user.nickName) || '',
          text: text
        })
        .then(function (res) {
          saving = false;
          history = (res && res.items) || history;
          historyStatus = '共 ' + history.length + ' 条';
          toast('已同步到公开记录');
          paintOrPatch();
        })
        .catch(function (err) {
          saving = false;
          paintOrPatch();
          toast((err && err.message) || '同步失败');
        });
    }

    function finishSpin(targetQ, nextUid) {
      spinning = false;
      result = QUESTIONS[targetQ];
      selectedUid = nextUid;
      paint();
      publishResult(result);
    }

    function onSpin() {
      if (spinning || !QUESTIONS.length) return;
      var total = QUESTIONS.length;
      var targetQ = Math.floor(Math.random() * total);
      var extraRounds = 3 + Math.floor(Math.random() * 3);
      var stopIndex = (baseRound + extraRounds) * total + targetQ;
      var nextY = -(stopIndex * itemH - itemH);
      var nextUid = reel[stopIndex] ? reel[stopIndex].uid : -1;

      spinning = true;
      result = '';
      selectedUid = -1;
      transition = 'none';
      paint();

      clearSpinTimers();
      spinTimers.push(
        setTimeout(function () {
          transition = 'transform 3.6s cubic-bezier(0.12, 0.75, 0.12, 1)';
          offsetY = nextY;
          var reelEl = root.querySelector('#slot-reel');
          if (reelEl) {
            reelEl.style.transition = transition;
            reelEl.style.transform = 'translateY(' + offsetY + 'px)';
          }
        }, 40)
      );

      spinTimers.push(
        setTimeout(function () {
          baseRound = baseRound + extraRounds;
          if (baseRound > 4) {
            baseRound = 2;
            var resetIndex = baseRound * total + targetQ;
            offsetY = -(resetIndex * itemH - itemH);
            transition = 'none';
            finishSpin(
              targetQ,
              reel[resetIndex] ? reel[resetIndex].uid : nextUid
            );
          } else {
            finishSpin(targetQ, nextUid);
          }
        }, 3700)
      );
    }

    if (!QUESTIONS.length) {
      root.innerHTML =
        '<div class="page">' +
        navBack('小游戏') +
        '<div class="empty">题目未加载</div></div>';
      root.addEventListener('click', function (e) {
        if (e.target.closest('[data-action="back"]')) navigate('#/games');
      });
      return;
    }

    buildReel();
    paint();
    loadHistory();

    root.addEventListener('click', function (e) {
      var t = e.target.closest('[data-action]');
      if (!t) return;
      var action = t.getAttribute('data-action');
      if (action === 'back') {
        navigate('#/games');
        return;
      }
      if (action === 'spin') {
        onSpin();
        return;
      }
      if (action === 'refresh') {
        loadHistory();
        return;
      }
      if (action === 'clear') {
        if (!store || !history.length) return;
        confirmModal({
          title: '一键清空',
          content: '确定清空全部公开抽题记录吗？所有人都将看不到这些结果。',
          confirmText: '清空'
        }).then(function (ok) {
          if (!ok) return;
          showLoading('清空中…');
          store
            .clearAll()
            .then(function () {
              hideLoading();
              history = [];
              historyStatus = '共 0 条';
              toast('已清空');
              paint();
            })
            .catch(function (err) {
              hideLoading();
              toast((err && err.message) || '清空失败');
            });
        });
      }
    });
  }

  /* ───────── render / boot ───────── */

  function getAppRoot() {
    var root = document.getElementById('app');
    if (!root) return null;
    // 替换节点以清除上一页挂在 #app 上的监听器
    var fresh = root.cloneNode(false);
    if (root.parentNode) {
      root.parentNode.replaceChild(fresh, root);
    }
    return fresh;
  }

  function render() {
    cleanupPage();
    var root = getAppRoot();
    if (!root) return;
    var route = parseHash();
    if (!requireAuth(route)) return;

    switch (route.path) {
      case '/login':
        renderLogin(root);
        break;
      case '/home':
        renderHome(root);
        break;
      case '/products':
        renderProducts(root, route.query);
        break;
      case '/customize':
        renderCustomize(root, route.query);
        break;
      case '/confirm':
        renderConfirm(root);
        break;
      case '/feedback':
        renderFeedback(root);
        break;
      case '/records':
        renderRecords(root);
        break;
      case '/orders':
        renderOrders(root);
        break;
      case '/board':
        renderBoard(root);
        break;
      case '/games':
        renderGames(root);
        break;
      case '/play':
        renderPlay(root, route.query);
        break;
      case '/mini':
        renderMini(root, route.query);
        break;
      case '/truth':
        renderTruth(root);
        break;
      case '/photo':
        renderPhoto(root, route.query);
        break;
      default:
        navigate(isLoggedIn() ? '#/home' : '#/login');
    }
  }

  function loadMenu() {
    function applyLoaded(menu, source) {
      if (!applyMenu(menu, source || 'local')) {
        throw new Error('菜单数据无效');
      }
      state.menuReady = true;
      if (
        menu.defaultRecipientName &&
        !localStorage.getItem('recipientName')
      ) {
        state.recipientName = menu.defaultRecipientName;
      }
      return menu;
    }

    if (typeof window.MENU_DATA !== 'undefined' && window.MENU_DATA) {
      return Promise.resolve(applyLoaded(window.MENU_DATA, 'local'));
    }

    return fetch(new URL('./menu.json', location.href).href, {
      cache: 'no-cache'
    })
      .then(function (res) {
        if (!res.ok) throw new Error('菜单加载失败');
        return res.json();
      })
      .then(function (menu) {
        return applyLoaded(menu, 'local');
      });
  }

  function initStorageDefaults() {
    try {
      var savedName = localStorage.getItem('recipientName');
      if (savedName) {
        state.recipientName = savedName;
      }
      var savedEmail = localStorage.getItem('recipientEmail');
      if (savedEmail) {
        state.recipientEmail = savedEmail;
      } else {
        state.recipientEmail = DEFAULT_EMAIL;
        localStorage.setItem('recipientEmail', DEFAULT_EMAIL);
      }
    } catch (e) {}
  }

  function boot() {
    initStorageDefaults();
    window.addEventListener('hashchange', render);

    if (!location.hash || location.hash === '#') {
      location.replace(isLoggedIn() ? '#/home' : '#/login');
    }

    showLoading('加载菜单…');
    loadMenu()
      .catch(function (err) {
        console.error(err);
        toast((err && err.message) || '菜单加载失败');
      })
      .then(function () {
        hideLoading();
        render();
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
