/* 全站搜尋：左側工具列／手機左下角的 🔍，或按「/」鍵。索引在 search-index.js（打開搜尋時才載入） */
(function () {
  if (location.protocol === 'file:') return;
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>';
  var css = '#ed-sbtn{position:fixed;left:14px;bottom:18px;z-index:9998;width:52px;height:52px;border-radius:50%;border:1px solid #8a4e1e;background:#a4602a;color:#fffaf0;display:none;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(74,52,38,.28);cursor:pointer;padding:0;margin:0}' +
    '#ed-sbtn svg{width:24px;height:24px;flex:none}@media(max-width:700px){#ed-sbtn{display:flex}' +
    // 手機：放在最上面那一列，不浮在內容上
    '#ed-top #ed-sbtn{position:static;flex:none;width:34px;height:34px;margin-left:auto;box-shadow:none}#ed-top #ed-sbtn svg{width:18px;height:18px}#ed-top{gap:6px!important}#ed-top .edig{padding:5px 8px!important;font-size:11.5px!important;gap:4px!important}#ed-top .edig svg{width:14px!important;height:14px!important}}' +
    '#edward-rail a.ed-srail .ic{background:#a4602a;color:#fffaf0;border-radius:11px}#edward-rail a.ed-srail .ic svg{width:60%;height:60%}' +
    '#ed-search{position:fixed;inset:0;z-index:10050;background:rgba(58,47,37,.45);display:flex;justify-content:center;align-items:flex-start;padding:8vh 14px 14px;box-sizing:border-box;font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif}' +
    '#ed-search[hidden]{display:none}#ed-search .sbox{width:100%;max-width:620px;max-height:80vh;display:flex;flex-direction:column;background:#fffaf0;border:1px solid #e8dcc3;border-radius:18px;overflow:hidden;box-shadow:0 20px 50px rgba(58,47,37,.3)}' +
    '#ed-search .stop{display:flex;gap:8px;padding:12px;border-bottom:1px solid #eee2cc}#ed-search input{flex:1;min-width:0;font:600 17px inherit;font-family:inherit;padding:11px 14px;border:1px solid #d9c6a5;border-radius:12px;background:#fff;color:#3a2f25;outline:none}#ed-search input:focus{border-color:#a4602a}' +
    '#ed-search .sx{border:0;background:none;color:#86745f;font-size:15px;font-weight:700;cursor:pointer;padding:0 6px}' +
    '#ed-search .sres{overflow:auto;padding:6px 8px 12px}#ed-search h4{margin:12px 8px 4px;font-size:12px;letter-spacing:.08em;color:#a4602a}' +
    '#ed-search .sres a{display:flex;justify-content:space-between;gap:12px;padding:10px 12px;border-radius:10px;text-decoration:none;color:#3a2f25;font-size:15px;line-height:1.45}#ed-search .sres a small{color:#a2917a;font-size:12px;text-align:right}' +
    '#ed-search .sres a:hover,#ed-search .sres a.sel{background:#f3e6cd}#ed-search .shint{padding:16px 12px 8px;color:#86745f;font-size:13.5px;line-height:1.7;text-align:center;background:none;border:0;margin:0}#ed-search .scats{letter-spacing:.06em;word-break:keep-all}#ed-search .seg{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:8px;margin-top:10px}#ed-search .seg button{font:700 13.5px inherit;font-family:inherit;color:#a4602a;background:#fff;border:1px solid #e2cfae;border-radius:999px;padding:6px 16px;cursor:pointer}#ed-search .seg button:hover{background:#a4602a;border-color:#a4602a;color:#fffaf0}' +
    '.ed-hit{outline:3px solid #e0902f!important;outline-offset:3px;border-radius:8px;animation:edhit 1s ease-in-out 3}@keyframes edhit{50%{outline-color:transparent}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var box, input, res, sel = 0, links = [], loading = false;
  var ORDER = ['工具頁', '職業', '技能', '祝福技能', '組隊任務', '地圖', '怪物命中', '神殿裝備', '快捷指令'];
  function norm(s) { return String(s).toLowerCase().replace(/[\s（）()・·\/／]+/g, ''); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function hrefOf(r) {
    var u = r[2]; if (r[1] === '工具頁') return u;
    var hash = '', i = u.indexOf('#'); if (i >= 0) { hash = u.slice(i); u = u.slice(0, i); }
    return u + (u.indexOf('?') >= 0 ? '&' : '?') + 'find=' + encodeURIComponent(r[0]) + hash;
  }
  function render() {
    var q = input.value.trim(); sel = 0; links = [];
    if (!window.SEARCH_INDEX) { res.innerHTML = '<div class="shint">資料載入中…</div>'; return; }
    if (!q) { res.innerHTML = '<div class="shint"><div class="scats">職業・技能・怪物・地圖・裝備・指令</div><div class="seg">' + ['黑騎士', '激勵', '時間神殿'].map(function (k) { return '<button type="button" data-ex="' + k + '">' + k + '</button>'; }).join('') + '</div></div>'; return; }
    var words = q.split(/\s+/).map(norm).filter(Boolean), hits = [];
    window.SEARCH_INDEX.forEach(function (r) {
      var t = norm(r[0]), all = t + ' ' + norm(r[1]) + ' ' + norm(r[3]);
      if (!words.every(function (w) { return all.indexOf(w) >= 0; })) return;
      var score = t === words[0] ? 0 : t.indexOf(words[0]) === 0 ? 1 : t.indexOf(words[0]) >= 0 ? 2 : 3;
      hits.push([score, ORDER.indexOf(r[1]), r]);
    });
    if (!hits.length) { res.innerHTML = '<div class="shint">找不到「' + esc(q) + '」。試試短一點的關鍵字。</div>'; return; }
    // 名稱越吻合的分類排越前面；每類最多 8 筆
    var groups = {};
    hits.forEach(function (h) { (groups[h[2][1]] = groups[h[2][1]] || []).push(h); });
    var names = Object.keys(groups);
    names.forEach(function (n) { groups[n].sort(function (a, b) { return a[0] - b[0] || a[2][0].length - b[2][0].length; }); });
    names.sort(function (a, b) { return groups[a][0][0] - groups[b][0][0] || ORDER.indexOf(a) - ORDER.indexOf(b); });
    res.innerHTML = names.map(function (n) {
      var list = groups[n];
      return '<h4>' + n + (list.length > 8 ? '（共 ' + list.length + ' 筆，打更多字可縮小）' : '') + '</h4>' + list.slice(0, 8).map(function (h) {
        var r = h[2], sub = r[1] === '技能' ? r[3] : r[1] === '怪物命中' ? r[3].split(' ')[0] : '';
        return '<a href="' + esc(hrefOf(r)) + '"><span>' + esc(r[0]) + '</span><small>' + esc(sub) + '</small></a>';
      }).join('');
    }).join('');
    links = Array.prototype.slice.call(res.querySelectorAll('a'));
    if (links[0]) links[0].classList.add('sel');
  }
  function open() {
    if (!box) {
      box = document.createElement('div'); box.id = 'ed-search';
      box.innerHTML = '<div class="sbox" role="dialog" aria-label="搜尋工具箱"><div class="stop"><input type="search" placeholder="搜尋職業、技能、怪物、地圖…" aria-label="關鍵字" autocomplete="off"><button type="button" class="sx">關閉</button></div><div class="sres"></div></div>';
      document.body.appendChild(box);
      input = box.querySelector('input'); res = box.querySelector('.sres');
      input.addEventListener('input', render);
      box.addEventListener('click', function (e) { var ex = e.target.closest('[data-ex]'); if (ex) { input.value = ex.getAttribute('data-ex'); render(); input.focus(); return; } if (e.target === box || e.target.closest('.sx')) close(); });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault(); if (!links.length) return;
          links[sel].classList.remove('sel'); sel = (sel + (e.key === 'ArrowDown' ? 1 : links.length - 1)) % links.length;
          links[sel].classList.add('sel'); links[sel].scrollIntoView({ block: 'nearest' });
        } else if (e.key === 'Enter' && !e.isComposing && links[sel]) location.href = links[sel].getAttribute('href');
      });
    }
    box.hidden = false;
    if (!window.SEARCH_INDEX && !loading) {
      loading = true; var s = document.createElement('script'); s.src = 'search-index.js?v=10';
      s.onload = render; s.onerror = function () { loading = false; res.innerHTML = '<div class="shint">資料載入失敗，重新整理再試一次。</div>'; };
      document.head.appendChild(s);
    }
    render(); input.focus(); input.select();
  }
  function close() { if (box) box.hidden = true; }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && box && !box.hidden) { e.stopPropagation(); close(); return; }
    var a = document.activeElement;
    if (e.key === '/' && !(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) && !(a && a.isContentEditable)) { e.preventDefault(); open(); }
  }, true);
  // 搜尋框打字時，不要觸發頁面自己的快捷鍵（例如祝福機的 1～7）
  window.addEventListener('keydown', function (e) { if (box && !box.hidden && e.key !== 'Escape' && box.contains(e.target)) e.stopPropagation(); });

  function addButtons() {
    if (!document.getElementById('ed-sbtn')) {
      var b = document.createElement('button'); b.type = 'button'; b.id = 'ed-sbtn'; b.setAttribute('aria-label', '搜尋'); b.innerHTML = ICON;
      b.addEventListener('click', open); document.body.appendChild(b);
    }
    var top = document.getElementById('ed-top'), btn = document.getElementById('ed-sbtn');
    if (top && btn.parentNode !== top) top.insertBefore(btn, top.querySelector('.edig'));
    var rail = document.getElementById('edward-rail');
    if (rail && !rail.querySelector('.ed-srail')) {
      var a = document.createElement('a'); a.href = '#'; a.className = 'ed-srail'; a.title = '搜尋（按 / 鍵）';
      a.innerHTML = '<span class="ic">' + ICON + '</span><span class="tx">搜尋</span>';
      a.addEventListener('click', function (e) { e.preventDefault(); open(); });
      rail.insertBefore(a, rail.firstChild);
    }
    return !!rail;
  }

  // 從搜尋結果點進來：切到對的分頁、捲到那一筆並框起來
  function jump() {
    var p = new URLSearchParams(location.search), q = p.get('find'), tab = p.get('tab');
    if (tab) { var t = document.querySelector('.nav-tab[data-view="' + tab.replace(/[^a-z]/g, '') + '"]'); if (t) t.click(); }
    // 圖鑑預設只列主要技能，先切到「全部」才找得到
    if (tab === 'codex') { var all = document.querySelector('[data-filter="all"]'); if (all) all.click(); }
    if (!q) return;
    var filter = document.getElementById('q');
    if (filter && /acc\.html$/.test(location.pathname)) { filter.value = q; filter.dispatchEvent(new Event('input', { bubbles: true })); }
    var tries = 0;
    // 名稱帶括號或斜線時，頁面上可能只寫前半段
    var wants = [q, q.replace(/[（(].*?[）)]/g, ''), q.split(' / ')[0], q.split(/[（(]/)[0]].map(norm).filter(function (x, i, a) { return x.length > 1 && a.indexOf(x) === i; });
    if (!wants.length) wants = [norm(q)];
    (function look() {
      var best = null;
      for (var i = 0; i < wants.length && !best; i++) best = findText(wants[i]) || findSelect(wants[i]);
      if (best) { best.scrollIntoView({ block: 'center' }); best.classList.add('ed-hit'); return; }
      if (++tries < 20) setTimeout(look, 300);
    })();
  }

  function findText(want) {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, near = null;
    while ((n = w.nextNode())) {
      var el = n.parentElement;
      if (!el || el.closest('#edward-rail,#ed-search,script,style,option,#edward-updates,.dock-section') || !el.getClientRects().length) continue;
      var t = norm(n.textContent);
      if (t === want) return el;
      if (!near && t.indexOf(want) >= 0 && t.length < want.length + 30) near = el;
    }
    return near;
  }
  // 快捷指令這類名稱寫在下拉選單裡
  function findSelect(want) {
    return Array.prototype.filter.call(document.querySelectorAll('select'), function (s) {
      var o = s.options[s.selectedIndex]; return o && s.getClientRects().length && norm(o.textContent).indexOf(want) >= 0;
    })[0] || null;
  }

  function start() {
    var n = 0; (function wait() { if (!addButtons() && ++n < 20) setTimeout(wait, 250); })();
    setTimeout(jump, 600);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
