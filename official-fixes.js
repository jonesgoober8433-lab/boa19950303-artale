// official-fixes.js
// 三個版本共用的資料修正（放在各資料檔之後載入）。
// ① 原站資料的前置技能錯誤（前置指到不存在的技能 ID，導致前置提示缺漏）。修法與測試版的 artale-patch.js 相同，另外多一個英雄「防禦消除」。
// ② 拳霸「閃．爆破」攻擊次數：玩家在遊戲內實測 1 級與 30 級都是 4 下，不會隨等級增加。
(function fixOfficialPrerequisites() {
    if (typeof allProfessionsData === 'undefined') return;
    const FIX = {
        '聖騎士 (Paladin)': { '屬性強化': { elementalStrike: 'elementalCharge' } },   // 前置應為「屬性攻擊」（頁面寫：屬性攻擊30級）
        '箭神 (Bowmaster)': { '無形之箭': { crossbowBooster: 'bowBooster' } }          // 箭神應為「快速之箭」，不是弩的快速之弩
    };
    for (const [jobName, bySkill] of Object.entries(FIX)) {
        const job = allProfessionsData[jobName]; if (!job) continue;
        for (const arr of Object.values(job.skills)) for (const s of arr) {
            const map = bySkill[s.name]; if (!map || !s.preRequisite) continue;
            for (const [oldId, newId] of Object.entries(map)) {
                if (s.preRequisite[oldId] !== undefined) { s.preRequisite[newId] = s.preRequisite[oldId]; delete s.preRequisite[oldId]; }
            }
        }
    }
    // 聖騎士「魔防消除」：要先點「屬性攻擊」3 級（2026-12-03 玩家回報、站長確認；原站資料沒有前置）
    const pal = allProfessionsData['聖騎士 (Paladin)'];
    if (pal) for (const arr of Object.values(pal.skills)) for (const s of arr) {
        if (s.name === '魔防消除') s.preRequisite = Object.assign({}, s.preRequisite, { elementalCharge: 3 });
    }
    // 英雄「防禦消除」：頁面只寫「前置技能：虎咆哮 3 級以上」，多出來的 shout 指到不存在的技能，拿掉
    const hero = allProfessionsData['英雄 (Hero)'];
    if (hero) for (const arr of Object.values(hero.skills)) for (const s of arr) {
        if (s.name !== '防禦消除' || !s.preRequisite || s.preRequisite.shout === undefined) continue;
        if (s.preRequisite.tigerOfFury === undefined) s.preRequisite.tigerOfFury = s.preRequisite.shout;   // 最初版只有 shout:3，點數與 11/24 頁面的「虎咆哮 3 級」一致
        delete s.preRequisite.shout;
    }
})();

(function fixFlashBlastHits() {
    if (typeof allProfessionsData === 'undefined') return;
    const job = allProfessionsData['拳霸 (Buccaneer)']; if (!job) return;
    for (const arr of Object.values(job.skills)) for (const s of arr) {
        if (s.name !== '閃．爆破' || !s.levels) continue;
        s.levels.forEach(lv => {
            if (!lv) return;
            if (lv.effect) lv.effect = lv.effect.replace(/攻擊次數: ?\d+次/, '攻擊次數: 4次');
            if (lv.fullDescription) lv.fullDescription = lv.fullDescription.replace(/造成\d+次/, '造成4次');
        });
        const line = '攻擊次數固定 4 次，不會隨等級增加（依玩家在遊戲內實測回報）。傷害數字沿用舊資料，尚未核對。';
        if ((s.description || '').indexOf(line) < 0) {
            s.description = (s.description ? s.description + '\n' : '') + line;
            s.levels.forEach(lv => { if (lv && lv.fullDescription && lv.fullDescription.indexOf(line) < 0) { /* 說明欄已有，逐級不重複 */ } });
        }
    }
})();

// 冰雷大魔導「閃電連擊」消耗 MP：原站資料寫成百分比（16%～25%），改成固定點數（2026-12-19 玩家回報數據不對）。
// 逐級數字取自艾靈森林 artalemaplestory.com 的技能資料（1～10 級 16、11～20 級 24、21～25 級 30，26～30 級每級少 1，30 級 25），尚未在遊戲內核對。
(function fixChainLightningMp() {
    if (typeof allProfessionsData === 'undefined') return;
    const key = Object.keys(allProfessionsData).find(k => k.indexOf('冰雷大魔導') === 0); if (!key) return;
    const mp = i => i <= 10 ? 16 : i <= 20 ? 24 : i <= 25 ? 30 : 55 - i;
    for (const arr of Object.values(allProfessionsData[key].skills)) for (const s of arr) {
        if (s.name !== '閃電連擊' || !s.levels) continue;
        s.levels.forEach((lv, i) => {
            if (!lv) return;
            for (const f of ['effect', 'fullDescription']) if (typeof lv[f] === 'string') lv[f] = lv[f].replace(/(MP[:：]?\s*)\d+%/, '$1' + mp(i));
        });
    }
})();

// 暗影神偷「瞬身迴避」：比夜使者固定多 10%，1～30 級為 11%～40%（2026-12-28 站長確認）。夜使者維持 1%～30%。
// 夜使者「忍術風影」：19 級起擊退 5 隻、25 級起 6 隻（2026-12-28 站長確認；原站資料寫 21、26 級）。
(function fixThiefSkillNumbers() {
    if (typeof allProfessionsData === 'undefined') return;
    const edit = (jobKey, skillName, fn) => {
        const key = Object.keys(allProfessionsData).find(k => k.indexOf(jobKey) === 0); if (!key) return;
        for (const arr of Object.values(allProfessionsData[key].skills)) for (const s of arr) {
            if (s.name !== skillName || !s.levels) continue;
            s.levels.forEach((lv, i) => {
                if (!lv) return;
                for (const f of ['effect', 'fullDescription']) if (typeof lv[f] === 'string') lv[f] = fn(lv[f], i);
            });
        }
    };
    edit('暗影神偷', '瞬身迴避', (t, i) => t.replace(/(完全迴避機率[:：]?\s*)\d+%/, '$1' + (i + 10) + '%'));
    edit('夜使者', '忍術風影', (t, i) => {
        if (i < 19) return t;
        const n = i >= 25 ? 6 : 5;
        return t.replace(/(擊退數量[:：]?\s*)\d+/, '$1' + n).replace(/(最多擊退)\d+/, '$1' + n);
    });
})();
