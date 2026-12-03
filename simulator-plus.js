// simulator-plus.js — 技能模擬器的四個輔助顯示（2026-12-03）：
// ① 鎖住原因 ② 前置條件 ✓／⚠ ③ 轉職快速跳轉 ④ 點數總結進度條與「還差 N 點」。
// 只改顯示，不改任何點數規則。要放在模擬器主程式之後載入。
(function simulatorPlus() {
    if (typeof updateUI !== 'function' || typeof checkOverallSkillConditions !== 'function') return;
    const css = document.createElement('style');
    css.textContent = `
.sp-lock{margin-top:8px;font-size:.85em;font-weight:700;color:#a8481c;line-height:1.5}
.skill-prerequisites .pq{display:inline-flex;align-items:center;gap:5px;line-height:1.5}
.skill-prerequisites .pq i{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;flex:0 0 16px;border-radius:50%;font-style:normal;font-size:11px;font-weight:800;color:#fff;background:#d32f2f}
.skill-prerequisites .prereq-met i{background:#388e3c}
#jumpBar{position:sticky;top:var(--jump-top,0px);z-index:900;display:flex;gap:8px;align-items:center;justify-content:safe center;overflow-x:auto;box-sizing:border-box;width:100%;max-width:1100px;margin:0 auto 12px;padding:8px 10px;background:#fffaf0;border:1px solid #e0cfa8;border-radius:14px;box-shadow:0 3px 10px rgba(90,60,30,.12);scrollbar-width:none}
#jumpBar button{flex:0 0 auto;display:inline-flex;gap:6px;align-items:baseline;border:1px solid #c9a87a;background:#fffdf7;color:#5d4037;border-radius:999px;padding:6px 14px;font:700 14px "Noto Sans TC",system-ui,sans-serif;cursor:pointer;white-space:nowrap}
#jumpBar button b{font-size:12px;color:#a4602a}
#jumpBar button.on{background:#a4602a;border-color:#a4602a;color:#fff}
#jumpBar button.on b{color:#ffe9c7}
.skill-section{scroll-margin-top:calc(var(--jump-top,0px) + 62px)}
.skill-section>h2{position:static!important}
.sum-prog{margin:-4px 0 12px}
.sum-prog .tr{height:8px;border-radius:999px;background:#eadfc6;overflow:hidden}
.sum-prog .tr span{display:block;height:100%;width:0;background:#c9852f;border-radius:999px;transition:width .25s}
.sum-prog.done .tr span{background:#5b8c3e}
.sum-prog .tx{margin-top:3px;text-align:right;font-size:12.5px;font-weight:700;color:#8a6a4a}
.sum-prog.done .tx{color:#4d7a36}
.summary .sp-full.sp-need{display:none}
@media (max-width:768px){#jumpBar{justify-content:flex-start;border-radius:12px;padding:6px 8px}#jumpBar{gap:4px}#jumpBar button{padding:5px 7px;gap:3px;font-size:12.5px}#jumpBar button b{font-size:11px}}
`;
    document.head.appendChild(css);

    const stages = () => (currentProfessionData.jobStagesOrder || []).filter(k => skillsData[k] && skillsData[k].length);
    const shortName = k => (k.match(/^\d+轉/) || [k])[0];

    // ① 鎖住原因（前置技能另外用下面的 ✓／⚠ 顯示）
    function lockReasons(skill, stageKey) {
        const out = [];
        if ((currentSkillLevels[skill.id] || 0) >= skill.maxLevel) return out;
        if (currentLevel < skill.requiredLevel) out.push(`角色等級需達 ${skill.requiredLevel}（目前 ${currentLevel}）`);
        const order = currentProfessionData.jobStagesOrder, idx = order.indexOf(stageKey);
        const spentTo = n => { let t = 0; for (let i = 1; i < n; i++) t += getSpentSpInJobStage(order[i]); return t; };
        const gate = (label, spent, req) => { if (req > 0 && spent < req) out.push(`${label}需達 ${req} 點（目前 ${spent}）`); };
        if (stageKey.startsWith('2轉') && idx > 0) gate('1轉', getSpentSpInJobStage(order[idx - 1]), currentProfessionData.spRequiredFor2ndJob);
        else if (stageKey.startsWith('3轉') && idx > 1) gate('1～2轉合計', spentTo(idx), currentProfessionData.spRequiredFor3rdJob);
        else if (stageKey.startsWith('4轉') && idx > 2) gate('1～3轉合計', spentTo(idx), effectiveReq4th());
        const cap = currentProfessionData.beginnerSp;
        if (stageKey.startsWith('0轉') && cap && getSpentSpInJobStage(stageKey) >= cap) out.push(`新手點數 ${cap} 點已用完`);
        return out;
    }
    function drawLocks() {
        stages().forEach(k => skillsData[k].forEach(skill => {
            const input = document.getElementById(`${skill.id}-level`); if (!input) return;
            const item = input.closest('.skill-item'); if (!item) return;
            let box = item.querySelector(':scope > .sp-lock');
            const why = lockReasons(skill, k);
            if (!why.length) { if (box) box.remove(); return; }
            if (!box) { box = document.createElement('div'); box.className = 'sp-lock'; item.querySelector(':scope > .skill-header').after(box); }
            const text = '🔒 ' + why.join('；');
            if (box.textContent !== text) box.textContent = text;
        }));
    }

    // ② 前置條件只標在需要它的技能上，用 ✓／⚠ 區分
    updateSkillPrerequisitesDisplay = function (skillId) {
        const skill = getSkillById(skillId), box = document.getElementById(`${skillId}-prereqs`);
        if (!skill || !box) return;
        const pre = Object.entries(skill.preRequisite || {});
        box.innerHTML = pre.map(([id, need]) => {
            const have = currentSkillLevels[id] || 0, met = have >= need, data = getSkillById(id);
            return `<span class="pq ${met ? 'prereq-met' : 'prereq-unmet'}"><i aria-label="${met ? '已達成' : '未達成'}">${met ? '✓' : '!'}</i>前置：${escSkillText(data ? data.name : id)} (${have}/${need})</span>`;
        }).join('');
        box.style.display = pre.length ? 'flex' : 'none';
    };
    updateSkillRequiredByDisplay = function (skillId) {
        const box = document.getElementById(`${skillId}-requiredby`);
        if (box) { box.innerHTML = ''; box.style.display = 'none'; }
    };

    // ③ 快速跳轉
    const bar = document.createElement('nav');
    bar.id = 'jumpBar'; bar.setAttribute('aria-label', '快速跳到各轉技能');
    const tree = document.getElementById('skillTree'), holder = tree && tree.parentElement;
    if (holder) holder.before(bar);
    const sectionOf = k => [...tree.querySelectorAll('.skill-section')].find(s => s.querySelector('h2') && s.querySelector('h2').textContent.trim() === k);
    function drawJump() {
        const list = stages(), sig = list.join('|');
        if (bar.dataset.sig !== sig) {
            bar.dataset.sig = sig; bar.innerHTML = '';
            list.forEach(k => {
                const btn = document.createElement('button'); btn.type = 'button'; btn.dataset.stage = k;
                btn.innerHTML = `${escSkillText(shortName(k))} <b></b>`; btn.title = k;
                btn.addEventListener('click', () => { const s = sectionOf(k); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
                bar.appendChild(btn);
            });
        }
        bar.querySelectorAll('button').forEach(b => { b.querySelector('b').textContent = getSpentSpInJobStage(b.dataset.stage) + ' 點'; });
        markCurrent();
    }
    function markCurrent() {
        let current = '';
        stages().forEach(k => { const s = sectionOf(k); if (s && s.getBoundingClientRect().top <= bar.getBoundingClientRect().bottom + 70) current = k; });
        bar.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.stage === current));
    }
    // 手機版上方有固定的工具列（#ed-top），跳轉列要排在它下面
    function placeBar() {
        const top = document.getElementById('ed-top');
        const h = top && /fixed|sticky/.test(getComputedStyle(top).position) ? top.offsetHeight : 0;
        document.documentElement.style.setProperty('--jump-top', h + 'px');
    }
    addEventListener('resize', placeBar);
    addEventListener('load', placeBar);
    placeBar();
    addEventListener('scroll', () => { placeBar(); markCurrent(); }, { passive: true });

    // ④ 點數總結進度條
    const rows = [['spentSp_1stJob', 'reqSp_2ndJob'], ['spentSp_2ndJob_total', 'reqSp_3rdJob'], ['spentSp_3rdJob_total', 'reqSp_4thJob']];
    function drawProgress() {
        rows.forEach(([a, b]) => {
            const spentEl = document.getElementById(a), reqEl = document.getElementById(b); if (!spentEl || !reqEl) return;
            const line = spentEl.closest('p'); let box = line.nextElementSibling;
            if (!box || !box.classList.contains('sum-prog')) { box = document.createElement('div'); box.className = 'sum-prog'; box.innerHTML = '<div class="tr"><span></span></div><div class="tx"></div>'; line.after(box); }
            const spent = Number(spentEl.textContent) || 0, req = Number(reqEl.textContent) || 0;
            box.hidden = !req;
            const done = req > 0 && spent >= req;
            box.classList.toggle('done', done);
            box.querySelector('.tr span').style.width = (req ? Math.min(100, spent / req * 100) : 0) + '%';
            box.querySelector('.tx').textContent = done ? '✓ 已達標' : `還差 ${req - spent} 點`;
        });
    }

    function drawAll() { if (!currentProfessionData || !skillsData) return; drawLocks(); drawJump(); drawProgress(); }
    const original = updateUI;
    updateUI = function () { const r = original.apply(this, arguments); drawAll(); return r; };
    if (typeof currentProfessionData !== 'undefined' && currentProfessionData && tree && tree.children.length) updateUI();
})();
