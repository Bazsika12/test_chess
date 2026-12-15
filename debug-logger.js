(function () {
  'use strict';

  const DEBUG_ENABLED = true;

  if (!DEBUG_ENABLED) return;

  const MAX_ENTRIES = 2000;
  const SAVE_INTERVAL_MS = 1500;
  const STORE_LOG_KEY = 'fpsChessDebugLog';
  const STORE_FLAG_KEY = 'fpsChessDebug';
  const MAX_DATA_CHARS = 4000;

  let entries = [];
  let totalLogged = 0;
  let errorCount = 0;
  let lastSaveAt = 0;
  let saveTimer = null;
  let dirty = false;
  let button = null;
  let label = null;
  let panel = null;
  let labelDirty = false;
  const startedAt = Date.now();

  function nowIso() { return new Date().toISOString(); }
  function sinceStart() { return Date.now() - startedAt; }

  function safeStringify(value) {
    const seen = new WeakSet();
    let out;
    try {
      out = JSON.stringify(value, function (key, v) {
        if (v instanceof Error) return { name: v.name, message: v.message, stack: v.stack };
        if (typeof v === 'function') return '[function]';
        if (typeof v === 'bigint') return String(v);
        if (v && typeof v === 'object') {
          if (seen.has(v)) return '[circular]';
          seen.add(v);
        }
        return v;
      });
    } catch (e) {
      out = JSON.stringify(String(value));
    }
    if (out === undefined) out = 'null';
    if (out.length > MAX_DATA_CHARS) out = out.slice(0, MAX_DATA_CHARS) + '…[csonkolva]';
    return out;
  }

  function storageGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function storageSet(key, value) {
    try { window.localStorage.setItem(key, value); return true; } catch (e) { return false; }
  }

  function persistNow() {
    dirty = false;
    lastSaveAt = Date.now();
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    let payload = JSON.stringify(entries);
    if (storageSet(STORE_LOG_KEY, payload)) return true;
    const half = entries.slice(Math.floor(entries.length / 2));
    payload = JSON.stringify(half);
    return storageSet(STORE_LOG_KEY, payload);
  }

  function scheduleSave() {
    dirty = true;
    if (saveTimer) return;
    const wait = Math.max(0, SAVE_INTERVAL_MS - (Date.now() - lastSaveAt));
    saveTimer = setTimeout(function () { saveTimer = null; if (dirty) persistNow(); }, wait);
  }

  function updateLabel() {
    labelDirty = false;
    if (!label) return;
    label.textContent = '🐞 LOG (' + entries.length + ')';
  }

  function touchLabel() {
    if (labelDirty) return;
    labelDirty = true;
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(updateLabel);
    else updateLabel();
  }

  function markError() {
    errorCount++;
    if (button) button.style.borderColor = '#ef4444';
    if (button) button.setAttribute('data-error', String(errorCount));
  }

  function log(type, data) {
    try {
      const entry = {
        t: nowIso(),
        ms: sinceStart(),
        type: String(type == null ? 'log' : type),
        data: safeStringify(data === undefined ? null : data)
      };
      entries.push(entry);
      if (entries.length > MAX_ENTRIES) entries.splice(0, entries.length - MAX_ENTRIES);
      totalLogged++;
      scheduleSave();
      touchLabel();
    } catch (e) {}
  }

  function formatLog() {
    const lines = [];
    lines.push('# fps-sakk-parlament debug napló');
    lines.push('# exportálva: ' + nowIso());
    lines.push('# bejegyzések: ' + entries.length + ' (összesen naplózva: ' + totalLogged + ', puffer: ' + MAX_ENTRIES + ')');
    for (const e of entries) lines.push('[' + e.t + '] +' + e.ms + 'ms ' + e.type + ' ' + e.data);
    return lines.join('\n') + '\n';
  }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function fileName() {
    const d = new Date();
    return 'fps-sakk-log-' + d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + '-' + pad2(d.getHours()) + pad2(d.getMinutes()) + '.log';
  }

  function download() {
    persistNow();
    const name = fileName();
    try {
      const blob = new Blob([formatLog()], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); try { URL.revokeObjectURL(url); } catch (e) {} }, 1000);
    } catch (e) {}
    return name;
  }

  function clear() {
    entries = [];
    errorCount = 0;
    if (button) { button.style.borderColor = ''; button.removeAttribute('data-error'); }
    persistNow();
    updateLabel();
  }

  function snapshotEnvironment() {
    const env = {};
    try { env.screen = { w: screen.width, h: screen.height, availW: screen.availWidth, availH: screen.availHeight }; } catch (e) {}
    try { env.viewport = { w: window.innerWidth, h: window.innerHeight }; } catch (e) {}
    try { env.devicePixelRatio = window.devicePixelRatio; } catch (e) {}
    try { env.userAgent = navigator.userAgent; } catch (e) {}
    try { env.language = navigator.language; } catch (e) {}
    try { env.touchPoints = navigator.maxTouchPoints; } catch (e) {}
    try { env.url = location.href; } catch (e) {}
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl') || c.getContext('experimental-webgl');
      if (gl) {
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        env.webgl = {
          version: gl.getParameter(gl.VERSION),
          vendor: ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR),
          renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
          maxTextureSize: gl.getParameter(gl.MAX_TEXTURE_SIZE)
        };
      } else env.webgl = null;
    } catch (e) { env.webgl = 'hiba: ' + String(e && e.message); }
    return env;
  }

  function formatArg(a) {
    if (a instanceof Error) return { name: a.name, message: a.message, stack: a.stack };
    if (typeof a === 'string') return a;
    return a;
  }

  function hookConsole() {
    ['error', 'warn'].forEach(function (level) {
      const original = console[level];
      if (typeof original !== 'function') return;
      let inside = false;
      console[level] = function () {
        if (!inside) {
          inside = true;
          try {
            const args = Array.prototype.slice.call(arguments).map(formatArg);
            log('console.' + level, { args: args, stack: new Error().stack });
          } catch (e) {}
          inside = false;
        }
        return original.apply(console, arguments);
      };
    });
  }

  function hookErrors() {
    window.addEventListener('error', function (ev) {
      log('error', {
        message: ev.message,
        source: ev.filename,
        line: ev.lineno,
        col: ev.colno,
        stack: ev.error && ev.error.stack ? ev.error.stack : null
      });
      markError();
    });
    window.addEventListener('unhandledrejection', function (ev) {
      const r = ev.reason;
      log('unhandledrejection', {
        message: r && r.message ? r.message : String(r),
        stack: r && r.stack ? r.stack : null
      });
      markError();
    });
  }

  function decideVisible() {
    let q = null;
    try { q = new URLSearchParams(window.location.search).get('debug'); } catch (e) {}
    if (q === '1' || q === '0') storageSet(STORE_FLAG_KEY, q);
    const stored = storageGet(STORE_FLAG_KEY);
    const value = q === '1' || q === '0' ? q : stored;
    return value !== '0';
  }

  function buildPanel() {
    panel = document.createElement('div');
    panel.id = 'debug-logger-panel';
    panel.style.cssText = 'position:fixed;left:6px;bottom:6px;z-index:2147483000;display:flex;gap:4px;font:600 11px/1 system-ui,Arial,sans-serif;opacity:.72';
    button = document.createElement('button');
    button.type = 'button';
    button.id = 'debug-logger-btn';
    button.style.cssText = 'padding:5px 8px;border-radius:8px;border:2px solid #475569;background:rgba(15,23,42,.88);color:#e2e8f0;cursor:pointer;font:inherit';
    label = document.createElement('span');
    button.appendChild(label);
    button.title = 'Napló letöltése (F9)';
    button.addEventListener('click', function (e) { e.stopPropagation(); download(); });
    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.id = 'debug-logger-clear';
    clearBtn.textContent = '✕';
    clearBtn.title = 'Napló törlése';
    clearBtn.style.cssText = 'padding:5px 7px;border-radius:8px;border:2px solid #475569;background:rgba(15,23,42,.88);color:#e2e8f0;cursor:pointer;font:inherit';
    clearBtn.addEventListener('click', function (e) { e.stopPropagation(); clear(); });
    panel.appendChild(button);
    panel.appendChild(clearBtn);
    document.body.appendChild(panel);
    updateLabel();
    if (errorCount) markError();
  }

  function setVisible(show) {
    if (show && !panel) buildPanel();
    if (panel) panel.style.display = show ? 'flex' : 'none';
    storageSet(STORE_FLAG_KEY, show ? '1' : '0');
  }

  function init() {
    try {
      const prev = storageGet(STORE_LOG_KEY);
      if (prev) {
        const parsed = JSON.parse(prev);
        if (Array.isArray(parsed)) entries = parsed.filter(function (e) { return e && typeof e.type === 'string'; }).slice(-MAX_ENTRIES);
      }
    } catch (e) { entries = []; }
    hookErrors();
    hookConsole();
    log('session_start', snapshotEnvironment());
    window.addEventListener('keydown', function (e) {
      if (e.key === 'F9') { e.preventDefault(); download(); }
    });
    window.addEventListener('pagehide', function () { persistNow(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) persistNow(); });
    const show = decideVisible();
    if (document.body) { if (show) buildPanel(); }
    else document.addEventListener('DOMContentLoaded', function () { if (show) buildPanel(); });
  }

  window.GameDebug = {
    log: log,
    download: download,
    clear: clear,
    flush: persistNow,
    setVisible: setVisible,
    getEntries: function () { return entries.slice(); },
    getText: formatLog,
    get errorCount() { return errorCount; },
    get totalLogged() { return totalLogged; },
    MAX_ENTRIES: MAX_ENTRIES
  };

  init();
})();
