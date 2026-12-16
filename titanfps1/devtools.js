/* FROSTLINE 开发者模式面板 —— 由 Marvis 注入，不依赖游戏内部模块 */
(function () {
  if (window.__TF_DEV_LOADED) return;
  window.__TF_DEV_LOADED = true;

  var STORE = 'tf_dev_cfg_v1';
  var cfg = { inf: false, god: false, killLoop: false, jump: 50, speed: 50 };
  try {
    var saved = JSON.parse(localStorage.getItem(STORE) || '{}');
    for (var k in saved) if (k in cfg) cfg[k] = saved[k];
  } catch (e) {}

  function applyVars() {
    window.__TF_INF = cfg.inf ? 1 : 0;
    window.__TF_JUMP = cfg.jump / 50;
    window.__TF_SPEED = cfg.speed / 50;
    try { localStorage.setItem(STORE, JSON.stringify(cfg)); } catch (e) {}
  }
  applyVars();

  var css = document.createElement('style');
  css.textContent = [
    '#tfdev{position:fixed;right:12px;top:12px;z-index:2147483000;width:250px;font:12px/1.5 "Barlow","Microsoft YaHei",sans-serif;color:#dff3ff;',
    'background:rgba(6,18,28,.92);border:1px solid rgba(112,229,250,.35);border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.55);backdrop-filter:blur(6px);overflow:hidden}',
    '#tfdev.tf-min{width:auto}',
    '#tfdev-h{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;background:linear-gradient(90deg,rgba(112,229,250,.18),rgba(255,139,54,.12));cursor:pointer;letter-spacing:.08em;font-weight:700}',
    '#tfdev-b{padding:10px;display:flex;flex-direction:column;gap:8px}',
    '#tfdev.tf-min #tfdev-b{display:none}',
    '#tfdev label{display:flex;align-items:center;gap:8px;cursor:pointer;user-select:none}',
    '#tfdev input[type=checkbox]{accent-color:#70e5fa;width:14px;height:14px}',
    '#tfdev .row{display:flex;flex-direction:column;gap:3px}',
    '#tfdev .row b{color:#ff8b36;font-weight:700}',
    '#tfdev input[type=range]{width:100%;accent-color:#ff8b36;height:16px}',
    '#tfdev .btns{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:2px}',
    '#tfdev button{padding:6px 4px;border:1px solid rgba(112,229,250,.4);border-radius:6px;background:rgba(112,229,250,.08);color:#dff3ff;cursor:pointer;font:inherit;letter-spacing:.04em}',
    '#tfdev button:hover{background:rgba(255,139,54,.22);border-color:rgba(255,139,54,.6)}',
    '#tfdev button:active{transform:scale(.98)}',
    '#tfdev pre{margin:0;padding:6px;border-radius:6px;background:rgba(0,0,0,.35);color:#9fd8ea;font:11px/1.45 ui-monospace,Consolas,monospace;white-space:pre-wrap;word-break:break-all}',
    '#tfdev .tip{min-height:14px;color:#ff8b36;font-size:11px}'
  ].join('');
  document.head.appendChild(css);

  var box = document.createElement('div');
  box.id = 'tfdev';
  box.innerHTML = [
    '<div id="tfdev-h"><span>开发者模式 DEV</span><span id="tfdev-fold">—</span></div>',
    '<div id="tfdev-b">',
    '  <label><input type="checkbox" data-k="inf">无限子弹</label>',
    '  <label><input type="checkbox" data-k="god">无敌（生命/护盾锁定）</label>',
    '  <label><input type="checkbox" data-k="killLoop">1 秒循环秒杀</label>',
    '  <div class="row">跳跃高度 <b data-v="jump">50</b><input type="range" min="1" max="100" step="1" value="50" data-r="jump"></div>',
    '  <div class="row">移动速度 <b data-v="speed">50</b><input type="range" min="1" max="100" step="1" value="50" data-r="speed"></div>',
    '  <div class="btns">',
    '    <button data-act="collect">一键全收集</button>',
    '    <button data-act="evac">快速撤离</button>',
    '    <button data-act="kill">秒杀全场</button>',
    '    <button data-act="refill">回满状态</button>',
    '  </div>',
    '  <pre id="tfdev-stat">等待游戏就绪…</pre>',
    '  <div class="tip" id="tfdev-tip"></div>',
    '</div>'
  ].join('');
  (document.body || document.documentElement).appendChild(box);

  // 隔离面板输入，避免触发游戏按键/视角
  // 注意：必须用冒泡阶段拦截（第三个参数 false）。若用捕获阶段，事件在到达面板内部
  // 目标之前就被中断，折叠按钮等自身监听器永远不会触发。
  ['keydown', 'keyup', 'keypress', 'pointerdown', 'mousedown', 'mouseup', 'touchstart', 'wheel', 'click'].forEach(function (t) {
    box.addEventListener(t, function (e) { e.stopPropagation(); }, false);
  });

  var stat = box.querySelector('#tfdev-stat');
  var tipEl = box.querySelector('#tfdev-tip');
  var tipTimer = 0;
  function tip(msg) {
    tipEl.textContent = msg || '';
    clearTimeout(tipTimer);
    if (msg) tipTimer = setTimeout(function () { tipEl.textContent = ''; }, 2400);
  }

  box.querySelector('#tfdev-h').addEventListener('click', function () {
    box.classList.toggle('tf-min');
    box.querySelector('#tfdev-fold').textContent = box.classList.contains('tf-min') ? '+' : '—';
  });

  Array.prototype.forEach.call(box.querySelectorAll('input[type=checkbox]'), function (el) {
    var key = el.getAttribute('data-k');
    el.checked = !!cfg[key];
    el.addEventListener('change', function () {
      cfg[key] = el.checked;
      applyVars();
      tip(key + ' : ' + (el.checked ? '开' : '关'));
    });
  });

  Array.prototype.forEach.call(box.querySelectorAll('input[type=range]'), function (el) {
    var key = el.getAttribute('data-r');
    var out = box.querySelector('[data-v="' + key + '"]');
    el.value = cfg[key];
    out.textContent = cfg[key];
    el.addEventListener('input', function () {
      cfg[key] = parseInt(el.value, 10) || 1;
      out.textContent = cfg[key];
      applyVars();
    });
  });

  function G() { return window.__TFG || null; }

  box.querySelector('[data-act="collect"]').addEventListener('click', function () {
    var g = G();
    if (!g || !g.collect) return tip('游戏尚未就绪');
    var n = 0;
    try { n = g.collect(); } catch (e) { return tip('回收失败: ' + e.message); }
    try { if (g.s && typeof g.s === 'object') g.s.unlocked = true; } catch (e) {}
    tip(n ? ('已回收 ' + n + ' 处中继站') : '没有可回收的中继站');
  });

  box.querySelector('[data-act="evac"]').addEventListener('click', function () {
    var g = G();
    if (!g || !g.evac) return tip('游戏尚未就绪');
    try {
      window.__TF_EVAC = 1;
      g.unlock && g.unlock();
      g.evac();
    } catch (e) { return tip('撤离失败: ' + e.message); }
    tip('已触发快速撤离');
  });

  box.querySelector('[data-act="kill"]').addEventListener('click', function () {
    var g = G();
    if (!g || !g.killAll) return tip('游戏尚未就绪');
    var n = 0;
    try { n = g.killAll(); } catch (e) { return tip('秒杀失败: ' + e.message); }
    tip('已清除 ' + n + ' 个目标');
  });

  box.querySelector('[data-act="refill"]').addEventListener('click', function () {
    var g = G();
    if (!g || !g.refill) return tip('游戏尚未就绪');
    try { g.refill(); } catch (e) { return tip('回满失败: ' + e.message); }
    tip('生命 / 护盾 / 弹药已回满');
  });

  setInterval(function () {
    var g = G();
    if (!g) return;
    if (cfg.inf) { try { if (g.s && g.s.ammo < 32) g.s.ammo = 32; } catch (e) {} }
    if (cfg.god) { try { if (g.s.hp < 100) g.s.hp = 100; if (g.s.shield < 50) g.s.shield = 50; } catch (e) {} }
  }, 250);

  setInterval(function () {
    if (!cfg.killLoop) return;
    var g = G();
    if (!g || !g.killAll) return;
    try { g.killAll(); } catch (e) {}
  }, 1000);

  setInterval(function () {
    var g = G();
    if (!g || !g.status) { stat.textContent = '等待游戏就绪…'; return; }
    var s;
    try { s = g.status(); } catch (e) { return; }
    stat.textContent = [
      '生命 ' + Math.round(s.hp) + '   护盾 ' + Math.round(s.shield) + '   弹药 ' + s.ammo,
      '击杀 ' + s.kills + '   中继 ' + s.collected + '/3   存活敌人 ' + s.enemies,
      '撤离解锁 ' + (s.unlocked ? '是' : '否') + '   撤离进度 ' + Math.min(100, Math.round((s.extract || 0) * 100)) + '%'
    ].join('\n');
  }, 500);
})();
