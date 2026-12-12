(() => {
  "use strict";

  const WEAPON_COEFFS = [
    { id: "1h_sword", name: "單手劍", coeffMax: 4.2, coeffMin: 4.2, avgMain: 2.1, subAttr: "DEX" },
    { id: "2h_sword", name: "雙手劍", coeffMax: 4.8, coeffMin: 4.8, avgMain: 2.4, subAttr: "DEX" },
    { id: "1h_axe_bw", name: "單手斧/棍", coeffMax: 4.8, coeffMin: 3.6, avgMain: 2.4, subAttr: "DEX" },
    { id: "2h_axe_bw", name: "雙手斧/棍", coeffMax: 5.2, coeffMin: 4.0, avgMain: 2.6, subAttr: "DEX" },
    { id: "polearm", name: "矛（含矛無雙）", coeffMax: 5.2, coeffMin: 3.5, avgMain: 2.6, subAttr: "DEX" },
    { id: "spear", name: "槍（含槍連擊）", coeffMax: 5.1, coeffMin: 3.6, avgMain: 2.55, subAttr: "DEX" },
    { id: "claw", name: "拳套", coeffMax: 3.6, coeffMin: 3.6, avgMain: 2.772, subAttr: "DEX+STR" },
    { id: "claw_l7", name: "拳套（雙飛斬專用）", coeffMax: 5.25, coeffMin: 5.25, avgMain: 3.9375, subAttr: "DEX+STR" },
    { id: "claw_tt", name: "拳套（三飛閃專用）", coeffMax: 5.26, coeffMin: 5.26, avgMain: 4.32372, subAttr: "DEX+STR" },
    { id: "dagger", name: "短劍", coeffMax: 4.2, coeffMin: 3.6, avgMain: 3.072, subAttr: "STR+DEX" },
    { id: "bow", name: "弓", coeffMax: 3.4, coeffMin: 3.4, avgMain: 3.077, subAttr: "STR" },
    { id: "crossbow", name: "弩", coeffMax: 3.6, coeffMin: 3.6, avgMain: 3.258, subAttr: "STR" },
    { id: "knuckle", name: "指虎", coeffMax: 4.8, coeffMin: 4.8, avgMain: 3.696, subAttr: "DEX" },
    { id: "gun", name: "火槍", coeffMax: 3.6, coeffMin: 3.6, avgMain: 2.772, subAttr: "STR" },
    { id: "summon", name: "召喚物（章魚/鳳凰）", coeffMax: 2.5, coeffMin: 2.5, avgMain: 2.125, subAttr: "副屬" },
  ];

  // 12/06 [23:11] P大試算表 17 職業隊伍 DPM 與實戰增傷特性基準
  const PARTY_PROFILES = {
    hero: {
      name: "英雄",
      dmgType: "physical",
      baseDpm: 1007.3,
      aoeDpm: 3022.0,
      aoeNote: "無雙劍舞 3 目標 3,022 萬",
      usesSe: true,
      usesSi: false,
      usesRage: true,
      usesMc: false,
      usesHell: false,
      siBoost: 1.0,
      seBoost: 1.15,
      note: "自帶激勵+防消，此數據默認純無雙（無混黑暗）",
    },
    paladin: {
      name: "聖騎士",
      dmgType: "physical",
      baseDpm: 1132.8,
      aoeDpm: 2140.0,
      aoeNote: "屬性攻擊 3 目標+單體約 2,140 萬",
      usesSe: true,
      usesSi: true,
      usesRage: true,
      usesMc: true,
      usesHell: true,
      siBoost: 1.095,
      seBoost: 1.13,
      note: "雙手劍需極速，剋屬+魔消+寒冰/炎靈收益極大",
    },
    darkknight: {
      name: "黑騎士",
      dmgType: "physical",
      baseDpm: 1101.4,
      aoeDpm: 4405.6,
      aoeNote: "暗之靈魂風暴 4 目標 4,406 萬 / 矛無雙 6 目標 3,787 萬",
      usesSe: true,
      usesSi: true,
      usesRage: true,
      usesMc: false,
      usesHell: false,
      siBoost: 1.087,
      seBoost: 1.15,
      note: "自帶 30% 無視防禦與黑球 +5 攻",
    },
    soulmaster: {
      name: "聖魂劍士",
      dmgType: "physical",
      baseDpm: 1023.9,
      aoeDpm: 4656.6,
      aoeNote: "靈魂突刺 6 目標 4,657 萬（炎魔可跳打 8 手）",
      usesSe: true,
      usesSi: true,
      usesRage: true,
      usesMc: true,
      usesHell: false,
      siBoost: 1.095,
      seBoost: 1.14,
      note: "12/06 更新：魂之劍改採乘算，吃極速與魔防消除",
    },
    "archmage-fp": {
      name: "火毒大魔導士",
      dmgType: "magic",
      baseDpm: 1264.2,
      aoeDpm: 2983.8,
      aoeNote: "火流星+毒霧+火炎神綜合範圍 2,984 萬",
      usesSe: true,
      usesSi: false,
      usesRage: true,
      usesMc: true,
      usesHell: true,
      siBoost: 1.0,
      seBoost: 1.12,
      note: "搭冰雷寒冰地獄賦予火弱點，DOT 不吃魔消/魔激",
    },
    "archmage-il": {
      name: "冰雷大魔導士",
      dmgType: "magic",
      baseDpm: 1190.9,
      aoeDpm: 2770.5,
      aoeNote: "暴風雪模式 2,770 萬 / 閃連模式 1,955 萬",
      usesSe: true,
      usesSi: false,
      usesRage: true,
      usesMc: true,
      usesHell: true,
      siBoost: 1.0,
      seBoost: 1.13,
      note: "搭火毒炎靈地獄賦予雷弱點可省下寒冰地獄施放時間",
    },
    bishop: {
      name: "主教",
      dmgType: "magic",
      baseDpm: 279.1,
      aoeDpm: 1759.8,
      aoeNote: "天怒 8 目標 1,588 萬 + 神龍共約 1,760 萬",
      usesSe: true,
      usesSi: false,
      usesRage: true,
      usesMc: true,
      usesHell: false,
      siBoost: 1.0,
      seBoost: 1.08,
      note: "聖靈祈禱領域爆發核心（5打手+1主教總傷 > 6打手）",
    },
    flamewizard: {
      name: "烈焰巫師",
      dmgType: "magic",
      baseDpm: 1004.1,
      aoeDpm: 4530.1,
      aoeNote: "火流星+火牢+水靈範圍 4,530 萬（受惠魔印 -40% 雙防）",
      usesSe: true,
      usesSi: false,
      usesRage: true,
      usesMc: true,
      usesHell: true,
      siBoost: 1.0,
      seBoost: 1.11,
      note: "自帶魔法封印（全團 -40% 雙防）與火之書增傷",
    },
    bowmaster: {
      name: "箭神",
      dmgType: "physical",
      baseDpm: 1059.0,
      aoeDpm: 2069.1,
      aoeNote: "2 體練功含鳳凰約 2,069 萬（單體+鳥3目標 1,191 萬）",
      usesSe: true,
      usesSi: false,
      usesRage: true,
      usesMc: false,
      usesHell: false,
      siBoost: 1.0,
      seBoost: 1.24,
      note: "暴風神射自帶滿速，並提供全團會心之眼",
    },
    marksman: {
      name: "神射手",
      dmgType: "physical",
      baseDpm: 1093.1,
      aoeDpm: 4328.9,
      aoeNote: "光速神弩 6 目標 + 冰鳥 3 目標共 4,329 萬",
      usesSe: true,
      usesSi: true,
      usesRage: true,
      usesMc: false,
      usesHell: false,
      siBoost: 1.04,
      seBoost: 1.24,
      note: "滿層必殺狙擊 1,093 萬；中等/高頻被斷降至 925 / 853 萬",
    },
    windbreaker: {
      name: "破風使者",
      dmgType: "physical",
      baseDpm: 1144.7,
      aoeDpm: 3735.3,
      aoeNote: "疾風光速神弩 6 目標 3,735 萬",
      usesSe: true,
      usesSi: false,
      usesRage: true,
      usesMc: false,
      usesHell: false,
      siBoost: 1.0,
      seBoost: 1.15,
      note: "最遠距離無視 40% 防禦 + 自身 50% 爆率與 30% 爆傷",
    },
    shadower: {
      name: "暗影神偷",
      dmgType: "physical",
      baseDpm: 1157.9,
      aoeDpm: 2573.4,
      aoeNote: "瞬步連擊+忍影+飛毒 4 目標 2,573 萬",
      usesSe: true,
      usesSi: false,
      usesRage: true,
      usesMc: false,
      usesHell: false,
      siBoost: 1.0,
      seBoost: 1.12,
      note: "12/06 更新：存錢機率 60%→65%＋詛咒術 -5% 物理防禦（官方校正）",
    },
    nightlord: {
      name: "夜使者",
      dmgType: "physical",
      baseDpm: 1179.8,
      aoeDpm: 1789.2,
      aoeNote: "風魔手裏劍+忍影+飛毒 6 目標 1,789 萬",
      usesSe: true,
      usesSi: false,
      usesRage: true,
      usesMc: false,
      usesHell: false,
      siBoost: 1.0,
      seBoost: 1.18,
      note: "影分身+三飛閃＋飛毒殺，詛咒術 -5% 物理防禦（官方校正）",
    },
    nightwalker: {
      name: "暗夜行者",
      dmgType: "physical",
      baseDpm: 1182.8,
      aoeDpm: 1549.9,
      aoeNote: "吸血蝙蝠 6 目標 + 毒炸彈綜合 1,550 萬",
      usesSe: true,
      usesSi: false,
      usesRage: true,
      usesMc: true,
      usesHell: false,
      siBoost: 1.0,
      seBoost: 1.16,
      note: "毒炸彈＋蝙蝠吃魔消，五飛與蝙蝠單體合計 1,183 萬",
    },
    viper: {
      name: "拳霸",
      dmgType: "physical",
      baseDpm: 994.7,
      aoeDpm: 2949.2,
      aoeNote: "閃索命 6 目標 2,949 萬",
      usesSe: true,
      usesSi: true,
      usesRage: true,
      usesMc: false,
      usesHell: false,
      siBoost: 1.05,
      seBoost: 1.13,
      note: "閃爆破 804ms 搭配蓄能 83.83% 覆蓋率＋全團最終極速",
    },
    striker: {
      name: "閃雷悍將",
      dmgType: "physical",
      baseDpm: 1879.3,
      aoeDpm: 6789.9,
      aoeNote: "歐拉模式 6 目標 6,790 萬 / 鯨噬模式 5,093 萬",
      usesSe: true,
      usesSi: true,
      usesRage: true,
      usesMc: true,
      usesHell: true,
      siBoost: 1.09,
      seBoost: 1.25,
      note: "極度吃會心、極速、魔消與火毒炎靈地獄，單體爆發榜首",
    },
    captain: {
      name: "槍神",
      dmgType: "physical",
      baseDpm: 1431.0,
      aoeDpm: 2905.3,
      aoeNote: "海盜魚雷 6 目標 1,644 萬＋章魚與冰火 10 秒循環實戰最高 ~2,905 萬",
      usesSe: true,
      usesSi: true,
      usesRage: true,
      usesMc: true,
      usesHell: true,
      siBoost: 1.048,
      seBoost: 1.15,
      note: "採用 200 等 34E 校準基準 1,431 萬（12/06 CSV 原列係 Lv.130 測試值）",
    },
  };

  // 五大職業群 34E 標準裝範本（對應 P大 12/06 試算表裝備模擬器）
  const GEAR_PRESETS = {
    warrior: {
      label: "劍士（英雄基準）",
      mode: "physical",
      mainStatName: "力量 STR",
      subStatName: "敏捷 DEX",
      attName: "物理攻擊",
      defaultWeaponId: "2h_axe_bw",
      pureMain: 1008,
      pureSub: 4,
      mwMain: 100,
      mwSub: 0,
      buffAtt: 28, // 補品 20 + 激勵 8
      mastery: 0.6,
      skillName: "無雙劍舞（英雄）",
      skillMs: 630,
      skillMult: 2.86,
      skillHits: 2,
      critRate: 0.15,
      critDmg: 1.5,
      items: [
        { slot: "頭盔", main: 15, sub: 25, att: 0, cost: 6000, note: "炎盔 3000+300*10" },
        { slot: "套服/上衣", main: 22, sub: 3, att: 0, cost: 16000, note: "100等上衣/套服" },
        { slot: "下衣/褲裙", main: 6, sub: 14, att: 0, cost: 13500, note: "100等下衣" },
        { slot: "鞋子", main: 8, sub: 7, att: 0, cost: 3500, note: "110等鞋子" },
        { slot: "手套", main: 6, sub: 4, att: 11, cost: 36000, note: "100等手套 11攻" },
        { slot: "武器", main: 17, sub: 2, att: 135, cost: 110000, note: "120成長雙手斧（含卷135攻）" },
        { slot: "副手/盾/矢", main: 0, sub: 0, att: 0, cost: 0, note: "雙手武無副手" },
        { slot: "披風", main: 11, sub: 0, att: 0, cost: 6000, note: "速激披風" },
        { slot: "耳環", main: 2, sub: 7, att: 0, cost: 31350, note: "次元耳環" },
        { slot: "眼飾", main: 3, sub: 3, att: 0, cost: 40000, note: "拉圖斯記號" },
        { slot: "臉飾", main: 2, sub: 2, att: 0, cost: 27000, note: "異界5卷" },
        { slot: "項鍊", main: 22, sub: 22, att: 0, cost: 36000, note: "上龍蛋" },
        { slot: "肩章", main: 2, sub: 2, att: 0, cost: 26000, note: "拉圖斯肩章3卷" },
        { slot: "腰帶", main: 3, sub: 3, att: 0, cost: 0, note: "藍腰帶" },
        { slot: "勳章", main: 3, sub: 3, att: 1, cost: 0, note: "蝴蝶勳章" },
        { slot: "女皇的祝福", main: 0, sub: 0, att: 7, cost: 0, note: "皇家祝福 +7 攻" },
        { slot: "戒指", main: 0, sub: 0, att: 0, cost: 0, note: "自由填寫" },
        { slot: "寵物/飾品Set", main: 0, sub: 0, att: 0, cost: 0, note: "自由填寫" },
      ],
    },
    mage: {
      label: "法師（大法 Gear1 基準）",
      mode: "magic",
      mainStatName: "智力 INT",
      subStatName: "幸運 LUK",
      attName: "魔法攻擊 TMA",
      defaultWeaponId: "1h_sword",
      pureMain: 1000,
      pureSub: 12,
      mwMain: 100,
      mwSub: 1,
      buffAtt: 10, // +10 雜項魔攻 (20 精神強化視需求加)
      mastery: 0.8,
      skillName: "劇毒麻痺（火毒）",
      skillMs: 630,
      skillMult: 280,
      skillHits: 1,
      critRate: 0.15,
      critDmg: 1.5,
      items: [
        { slot: "頭盔", main: 30, sub: 17, att: 0, cost: 26680, note: "18智17幸炎盔+6張60%" },
        { slot: "套服", main: 6, sub: 26, att: 0, cost: 30000, note: "LV98套" },
        { slot: "下衣", main: 0, sub: 0, att: 0, cost: 0, note: "套服佔位" },
        { slot: "鞋子", main: 8, sub: 5, att: 3, cost: 10000, note: "成長鞋" },
        { slot: "手套", main: 9, sub: 8, att: 2, cost: 9500, note: "成長手套" },
        { slot: "武器", main: 13, sub: 2, att: 158, cost: 53000, note: "120成長法武 158AP" },
        { slot: "副手/盾", main: 2, sub: 18, att: 0, cost: 28000, note: "楓葉法盾" },
        { slot: "披風", main: 11, sub: 0, att: 0, cost: 5000, note: "普通披風" },
        { slot: "耳環", main: 8, sub: 0, att: 14, cost: 25000, note: "10%*2+60%*2" },
        { slot: "眼飾", main: 3, sub: 3, att: 0, cost: 40000, note: "拉圖斯記號" },
        { slot: "臉飾", main: 2, sub: 2, att: 0, cost: 27000, note: "異界5卷" },
        { slot: "項鍊", main: 27, sub: 22, att: 0, cost: 60000, note: "上龍蛋+過1張30%" },
        { slot: "肩章", main: 2, sub: 2, att: 0, cost: 26000, note: "拉圖斯肩章3卷" },
        { slot: "腰帶", main: 3, sub: 3, att: 0, cost: 0, note: "藍腰帶" },
        { slot: "勳章", main: 3, sub: 3, att: 1, cost: 0, note: "蝴蝶勳章" },
        { slot: "女皇的祝福", main: 0, sub: 0, att: 21, cost: 0, note: "女皇祝福（含21AP）" },
        { slot: "戒指", main: 0, sub: 0, att: 0, cost: 0, note: "自由填寫" },
        { slot: "寵物/飾品Set", main: 0, sub: 0, att: 0, cost: 0, note: "自由填寫" },
      ],
    },
    archer: {
      label: "弓手（箭神基準）",
      mode: "physical",
      mainStatName: "敏捷 DEX",
      subStatName: "力量 STR",
      attName: "物理攻擊",
      defaultWeaponId: "bow",
      pureMain: 968,
      pureSub: 44,
      mwMain: 96,
      mwSub: 4,
      buffAtt: 43, // 補品 20 + 雪 20? 20+5+10+8 = 43 (145 + 43 = 188)
      mastery: 0.9,
      skillName: "暴風神射（箭神）",
      skillMs: 120,
      skillMult: 1.2,
      skillHits: 1,
      critRate: 0.55,
      critDmg: 3.0,
      items: [
        { slot: "頭盔", main: 25, sub: 15, att: 0, cost: 6000, note: "炎盔" },
        { slot: "套服/上衣", main: 26, sub: 8, att: 0, cost: 5000, note: "100等上衣" },
        { slot: "下衣/褲", main: 10, sub: 5, att: 0, cost: 3600, note: "100等下衣" },
        { slot: "鞋子", main: 4, sub: 3, att: 11, cost: 30000, note: "100等（配手套）" },
        { slot: "手套", main: 0, sub: 0, att: 0, cost: 0, note: "已計入上列" },
        { slot: "武器", main: 7, sub: 2, att: 124, cost: 115000, note: "120等成長弓" },
        { slot: "箭矢", main: 0, sub: 0, att: 2, cost: 27000, note: "鋼鐵箭矢" },
        { slot: "披風", main: 0, sub: 11, att: 0, cost: 6000, note: "普通披風" },
        { slot: "耳環", main: 7, sub: 2, att: 0, cost: 31350, note: "次元耳環" },
        { slot: "眼飾", main: 3, sub: 3, att: 0, cost: 40000, note: "拉圖斯記號" },
        { slot: "臉飾", main: 2, sub: 2, att: 0, cost: 27000, note: "異界5卷" },
        { slot: "項鍊", main: 22, sub: 22, att: 0, cost: 36000, note: "上龍蛋" },
        { slot: "肩章", main: 2, sub: 2, att: 0, cost: 26000, note: "拉圖斯肩章3卷" },
        { slot: "腰帶", main: 3, sub: 3, att: 0, cost: 0, note: "藍腰帶" },
        { slot: "勳章", main: 3, sub: 3, att: 1, cost: 0, note: "蝴蝶勳章" },
        { slot: "女皇的祝福", main: 0, sub: 0, att: 7, cost: 0, note: "女皇祝福 +7 攻" },
        { slot: "戒指", main: 0, sub: 0, att: 0, cost: 0, note: "自由填寫" },
        { slot: "寵物/飾品Set", main: 0, sub: 0, att: 0, cost: 0, note: "自由填寫" },
      ],
    },
    thief: {
      label: "盜賊（夜使者基準）",
      mode: "physical",
      mainStatName: "幸運 LUK",
      subStatName: "力+敏 (STR+DEX)",
      attName: "物理攻擊",
      defaultWeaponId: "claw",
      pureMain: 955,
      pureSub: 61, // 純力4 + 純敏57
      mwMain: 95,
      mwSub: 5,
      buffAtt: 28, // 補品 20 + 激勵 8
      mastery: 0.6,
      skillName: "三飛閃（夜使者）",
      skillMs: 600,
      skillMult: 1.5,
      skillHits: 3,
      critRate: 0.65,
      critDmg: 2.4,
      items: [
        { slot: "頭盔", main: 15, sub: 40, att: 0, cost: 6000, note: "炎盔 15力25敏15幸" },
        { slot: "套服/上衣", main: 14, sub: 7, att: 0, cost: 16000, note: "70等" },
        { slot: "下衣/褲", main: 5, sub: 12, att: 0, cost: 13000, note: "80等" },
        { slot: "鞋子", main: 6, sub: 10, att: 0, cost: 5000, note: "100等" },
        { slot: "手套", main: 4, sub: 4, att: 11, cost: 30000, note: "100等" },
        { slot: "武器", main: 14, sub: 3, att: 73, cost: 95000, note: "120成長拳套" },
        { slot: "飛鏢", main: 0, sub: 0, att: 25, cost: 25000, note: "雷鏢（日鏢27AD另計）" },
        { slot: "披風", main: 11, sub: 0, att: 0, cost: 4000, note: "普通披風" },
        { slot: "耳環", main: 2, sub: 9, att: 0, cost: 31350, note: "次元耳環 2力7敏2幸" },
        { slot: "眼飾", main: 3, sub: 6, att: 0, cost: 40000, note: "拉圖斯記號" },
        { slot: "臉飾", main: 2, sub: 4, att: 0, cost: 27000, note: "異界5卷" },
        { slot: "項鍊", main: 22, sub: 44, att: 0, cost: 36000, note: "上龍蛋" },
        { slot: "肩章", main: 2, sub: 4, att: 0, cost: 26000, note: "拉圖斯肩章3卷" },
        { slot: "腰帶", main: 3, sub: 6, att: 0, cost: 0, note: "藍腰帶" },
        { slot: "勳章", main: 3, sub: 6, att: 1, cost: 0, note: "蝴蝶勳章" },
        { slot: "女皇的祝福", main: 0, sub: 0, att: 7, cost: 0, note: "女皇祝福" },
        { slot: "戒指", main: 0, sub: 0, att: 0, cost: 0, note: "自由填寫" },
        { slot: "寵物/飾品Set", main: 0, sub: 0, att: 0, cost: 0, note: "自由填寫" },
      ],
    },
    pirate: {
      label: "海盜（拳霸基準）",
      mode: "physical",
      mainStatName: "力量 STR",
      subStatName: "敏捷 DEX",
      attName: "物理攻擊",
      defaultWeaponId: "knuckle",
      pureMain: 998,
      pureSub: 14,
      mwMain: 99,
      mwSub: 1,
      buffAtt: 28, // 補品 20 + 激勵 8 (蓄能另加 16.765)
      mastery: 0.6,
      skillName: "閃．爆破（拳霸）",
      skillMs: 804,
      skillMult: 4.0,
      skillHits: 1,
      critRate: 0.25,
      critDmg: 1.5,
      items: [
        { slot: "頭盔", main: 15, sub: 25, att: 0, cost: 6000, note: "炎盔" },
        { slot: "套服", main: 8, sub: 28, att: 0, cost: 28000, note: "110套" },
        { slot: "下衣", main: 0, sub: 0, att: 0, cost: 0, note: "套服佔位" },
        { slot: "鞋子", main: 9, sub: 6, att: 0, cost: 3600, note: "100等" },
        { slot: "手套", main: 5, sub: 3, att: 11, cost: 29000, note: "100等" },
        { slot: "武器", main: 13, sub: 2, att: 101, cost: 110000, note: "120成長指虎" },
        { slot: "副手/子彈", main: 0, sub: 0, att: 0, cost: 0, note: "拳霸無彈藥" },
        { slot: "披風", main: 11, sub: 0, att: 0, cost: 6000, note: "普通披風" },
        { slot: "耳環", main: 2, sub: 7, att: 0, cost: 31350, note: "次元耳環" },
        { slot: "眼飾", main: 3, sub: 3, att: 0, cost: 40000, note: "拉圖斯記號" },
        { slot: "臉飾", main: 2, sub: 2, att: 0, cost: 27000, note: "異界5卷" },
        { slot: "項鍊", main: 22, sub: 22, att: 0, cost: 36000, note: "上龍蛋" },
        { slot: "肩章", main: 2, sub: 2, att: 0, cost: 26000, note: "拉圖斯肩章3卷" },
        { slot: "腰帶", main: 3, sub: 3, att: 0, cost: 0, note: "藍腰帶" },
        { slot: "勳章", main: 3, sub: 3, att: 1, cost: 0, note: "蝴蝶勳章" },
        { slot: "女皇的祝福", main: 0, sub: 0, att: 7, cost: 0, note: "女皇祝福" },
        { slot: "戒指", main: 0, sub: 0, att: 0, cost: 0, note: "自由填寫" },
        { slot: "寵物/飾品Set", main: 0, sub: 0, att: 0, cost: 0, note: "自由填寫" },
      ],
    },
  };

  const GEAR_PRESET_JOB_IDS = {
    warrior: "hero",
    mage: "archmage-fp",
    archer: "bowmaster",
    thief: "nightlord",
    pirate: "viper",
  };

  function getJobMeta(jobId) {
    const dataJobs = (window.ARTALE_DATA && window.ARTALE_DATA.JOBS) || [];
    return dataJobs.find((j) => j.id === jobId) || null;
  }

  function getSkillIconPath(skillId) {
    const skills = (window.ARTALE_DATA && window.ARTALE_DATA.SKILLS) || {};
    return skills[skillId] ? skills[skillId].icon : "";
  }

  // Artale 全職業實測攻速表（ms），整理自 P大 12/06 試算表底部實測庫
  const SKILL_SPEEDS = [
    { group: "warrior", jobId: "darkknight", weapon: "槍矛", skill: "槍/矛連擊・暗之靈魂風暴", s2: 690, s3: 750, s4: 810, s5: 870, s6: 900, note: "黑騎士吃極速跳 690ms" },
    { group: "warrior", jobId: "darkknight", weapon: "槍矛", skill: "槍/矛無雙", s2: 600, s3: 660, s4: 720, s5: 750, s6: 810, note: "群體 6 目標" },
    { group: "warrior", jobId: "darkknight", weapon: "槍矛", skill: "龍咆哮", s2: 1140, s3: 1230, s4: 1320, s5: 1410, s6: 1500, note: "" },
    { group: "warrior", jobId: "darkknight", weapon: "槍矛", skill: "魔天/劍氣/龍之獻祭", s2: 570, s3: 630, s4: 660, s5: 720, s6: 750, note: "" },
    { group: "warrior", jobId: "hero", weapon: "劍斧棍", skill: "無雙劍舞 / 騎士衝擊波", s2: 630, s3: 690, s4: 750, s5: 810, s6: 840, note: "原 630ms（單手/雙手皆同）" },
    { group: "warrior", jobId: "soulmaster", weapon: "劍斧棍", skill: "英勇狂斬 / 靈魂斬", s2: 630, s3: 690, s4: 750, s5: 810, s6: 840, note: "聖魂劍士主攻" },
    { group: "warrior", jobId: "soulmaster", weapon: "劍斧棍", skill: "靈魂突刺", s2: 1200, s3: 1300, s4: 1400, s5: 1500, s6: 1600, note: "6 目標（炎魔打 8 手）" },
    { group: "warrior", jobId: "paladin", weapon: "劍斧棍", skill: "屬性攻擊 / 魔天 / 劍氣", s2: 600, s3: 660, s4: 720, s5: 750, s6: 810, note: "聖騎士屬性攻擊" },
    { group: "warrior", jobId: "hero", weapon: "全劍士", skill: "突刺（本體 / 冷卻）", s2: 500, s3: 500, s4: 500, s5: 500, s6: 500, note: "固定 500ms（CD 1,770ms）" },

    { group: "archer", jobId: "bowmaster", weapon: "弓", skill: "暴風神射（每箭）", s2: 120, s3: 120, s4: 120, s5: 120, s6: 120, note: "全部攻速固定 120ms（起動 300ms）" },
    { group: "archer", jobId: "windbreaker", weapon: "弓/弩", skill: "疾風掃射 / 疾風光速神弩", s2: 702, s3: 722, s4: 741, s5: 761, s6: 780, note: "破風使者主攻 / 範圍" },
    { group: "archer", jobId: "bowmaster", weapon: "弓", skill: "四連箭 / 箭雨 / 烈焰箭", s2: 600, s3: 660, s4: 720, s5: 750, s6: 810, note: "" },
    { group: "archer", jobId: "marksman", weapon: "弩", skill: "四連箭 / 昇龍弩 / 必殺狙擊", s2: 630, s3: 690, s4: 750, s5: 780, s6: 870, note: "神射手吃極速上更快(2)" },
    { group: "archer", jobId: "marksman", weapon: "弩", skill: "光速神弩", s2: 780, s3: 810, s4: 840, s5: 870, s6: 900, note: "6 目標範圍技" },

    { group: "thief", jobId: "nightlord", weapon: "拳套", skill: "雙飛斬 / 三飛閃 / 五連投擲", s2: 600, s3: 660, s4: 720, s5: 750, s6: 810, note: "鏢賊/暗夜極速後皆 600ms" },
    { group: "thief", jobId: "nightwalker", weapon: "拳套", skill: "風魔手裏劍", s2: 630, s3: 690, s4: 750, s5: 810, s6: 840, note: "6 目標" },
    { group: "thief", jobId: "shadower", weapon: "短劍", skill: "致命暗殺（測服前3刀 / 補刀）", s2: 955, s3: 955, s4: 955, s5: 955, s6: 955, note: "前3刀 625ms + 補刀 330ms = 955ms" },
    { group: "thief", jobId: "shadower", weapon: "短劍", skill: "瞬步連擊 / 楓幣炸彈 / 落葉斬", s2: 690, s3: 750, s4: 810, s5: 870, s6: null, note: "刀賊主力技" },
    { group: "thief", jobId: "shadower", weapon: "短劍", skill: "迴旋斬", s2: 720, s3: 780, s4: 840, s5: 900, s6: null, note: "" },

    { group: "pirate", jobId: "viper", weapon: "指虎", skill: "閃．爆破（全新技能改動）", s2: 804, s3: 840, s4: 876, s5: 912, s6: null, note: "拳霸單體（舊版為 2010ms）" },
    { group: "pirate", jobId: "viper", weapon: "指虎", skill: "閃索命 / 能量暴擊 / 衝擊拳", s2: 600, s3: 660, s4: 720, s5: 750, s6: null, note: "閃索命 600ms / 能量暴擊 570ms" },
    { group: "pirate", jobId: "striker", weapon: "指虎", skill: "閃電疾拳（每下）", s2: 202.5, s3: 229.5, s4: 243, s5: 256.5, s6: 270, note: "閃雷主力（閃光擊亦 202.5ms）" },
    { group: "pirate", jobId: "striker", weapon: "指虎", skill: "鯨噬", s2: 930, s3: 980, s4: 1030, s5: 1070, s6: 1120, note: "閃雷 6 目標範圍技" },
    { group: "pirate", jobId: "viper", weapon: "指虎", skill: "魔龍降臨", s2: 1080, s3: 1110, s4: 1140, s5: 1170, s6: 1200, note: "" },
    { group: "pirate", jobId: "captain", weapon: "火槍", skill: "瞬迅雷（每發）", s2: 120, s3: 120, s4: 120, s5: 120, s6: 120, note: "固定 120ms（CD 330ms）" },
    { group: "pirate", jobId: "captain", weapon: "火槍", skill: "加農砲", s2: 600, s3: 630, s4: 690, s5: 750, s6: 780, note: "吃極速由 690/630 → 600ms" },
    { group: "pirate", jobId: "captain", weapon: "火槍", skill: "火焰噴射 / 寒冰噴射", s2: 480, s3: 540, s4: 570, s5: 600, s6: 630, note: "CD 1,050ms" },
    { group: "pirate", jobId: "captain", weapon: "火槍", skill: "海盜魚雷 / 散射", s2: 630, s3: 690, s4: 750, s5: 810, s6: 840, note: "" },

    { group: "mage", jobId: "archmage-fp", weapon: "法杖（詠唱）", skill: "劇毒麻痺", s2: 630, s3: null, s4: null, s5: null, s6: null, note: "詠唱2：630ms（火毒單體）" },
    { group: "mage", jobId: "archmage-il", weapon: "法杖（詠唱）", skill: "連鎖閃電", s2: 690, s3: 750, s4: 780, s5: null, s6: null, note: "欄位分別對應 詠唱2 / 詠唱1 / 一般" },
    { group: "mage", jobId: "archmage-il", weapon: "法杖（詠唱）", skill: "魔力爪 / 火焰箭 / 寒冰・炎靈地獄 / 核爆延遲", s2: 720, s3: 750, s4: 810, s5: null, s6: null, note: "欄位對應 詠唱2 / 詠唱1 / 一般" },
    { group: "mage", jobId: "flamewizard", weapon: "法杖（詠唱）", skill: "火風暴 / 冰雷合擊 / 火毒合擊", s2: 810, s3: 870, s4: 900, s5: null, s6: null, note: "欄位對應 詠唱2 / 詠唱1 / 一般" },
    { group: "mage", jobId: "archmage-fp", weapon: "法杖（詠唱）", skill: "暴風雪 / 火流星", s2: 3060, s3: 3060, s4: 3060, s5: null, s6: null, note: "固定 3,060ms" },
    { group: "mage", jobId: "bishop", weapon: "法杖（一般）", skill: "天怒（主教）", s2: 2700, s3: 2700, s4: 2700, s5: null, s6: null, note: "固定 2,700ms / 8 目標" },
  ];

  // ==================== Core Math Functions ====================
  function calcPhysicalRange({ mainStat, subStat, totalAtt, coeffMax, coeffMin, mastery }) {
    const m = Math.max(0, Number(mainStat) || 0);
    const s = Math.max(0, Number(subStat) || 0);
    const att = Math.max(0, Number(totalAtt) || 0);
    const mast = Math.min(1, Math.max(0.1, Number(mastery) || 0.6));
    const maxRange = ((m * coeffMax + s) * att) / 100;
    const minRange = ((m * coeffMin * 0.9 * mast + s) * att) / 100;
    const avgRange = (maxRange + minRange) / 2;
    const attToStat = att > 0 ? (m + (2 * s) / (coeffMax + coeffMin * 0.9 * mast)) / att : 0;
    const tenStatEquivAtt = attToStat > 0 ? 10 / attToStat : 0;
    return {
      minRange: Math.floor(minRange),
      maxRange: Math.floor(maxRange),
      avgRange,
      attToStat,
      tenStatEquivAtt,
    };
  }

  function calcMageRange({ tma, intStat, mastery, skillAtk }) {
    const T = Math.max(0, Number(tma) || 0);
    const I = Math.max(0, Number(intStat) || 0);
    const mast = Math.min(1, Math.max(0.1, Number(mastery) || 0.8));
    const atk = Math.max(0, Number(skillAtk) || 0);
    const maxDmg = ((T * T / 1000 + T) / 30 + I / 200) * atk;
    const minDmg = ((T * T / 1000 + T * mast * 0.9) / 30 + I / 200) * atk;
    return {
      minDmg: Math.floor(minDmg),
      maxDmg: Math.floor(maxDmg),
      avgDmg: (maxDmg + minDmg) / 2,
    };
  }

  function calcDefenseEffect({ minRange, maxRange, skillMult, defBefore, redPct }) {
    const minR = Math.max(0, Number(minRange) || 0);
    const maxR = Math.max(minR, Number(maxRange) || 0);
    const mult = Math.max(0.01, Number(skillMult) || 1);
    const defB = Math.max(0, Number(defBefore) || 0);
    const red = Math.min(99, Math.max(0, Number(redPct) || 0)) / 100;
    const defAfter = defB * (1 - red);
    const avgBefore = ((minR * mult - defB * 0.6) + (maxR * mult - defB * 0.5)) / 2;
    const avgAfter = ((minR * mult - defAfter * 0.6) + (maxR * mult - defAfter * 0.5)) / 2;
    const finalMult = avgBefore > 0 ? avgAfter / avgBefore : 1;
    return {
      defBefore: defB,
      defAfter,
      avgBefore,
      avgAfter,
      finalMult,
      gainPct: (finalMult - 1) * 100,
    };
  }

  function calcHolyPrayerMult({ bishopCount, bishopInt }) {
    const count = Math.min(2, Math.max(0, Number(bishopCount) || 0));
    const intl = Math.max(0, Number(bishopInt) || 0);
    const uptimeSec = count === 0 ? 0 : count === 1 ? 25 : 50; // 20s 領域 + 5s 殘留，共用 CD 30s
    const activeBonus = intl * 0.00025;
    const avgMult = 1 + (uptimeSec / 60) * activeBonus;
    return {
      bishopCount: count,
      uptimeSec,
      activeMult: 1 + activeBonus,
      activeBonusPct: activeBonus * 100,
      avgMult,
      avgBonusPct: (avgMult - 1) * 100,
    };
  }

  // ==================== UI State ====================
  function cloneGearItems(presetKey) {
    return GEAR_PRESETS[presetKey].items.map((it) => ({ ...it }));
  }

  const calcState = {
    subTab: "party", // 'party' | 'gear' | 'def' | 'speed'
    // Party tab
    slots: ["hero", "darkknight", "bowmaster", "nightlord", "striker", "bishop"],
    bishopMode: "auto", // 'auto' | '0' | '1' | '2'
    bishopInt: 1227,
    charLv: 165,
    monsterLv: 165,
    monsterDef: 2000,
    partyBuffs: {
      se: true,
      si: true,
      rage: true,
      mc: true,
      hell: true,
      armorCrash: true,
      curse: false,
      seal: false,
    },
    // Gear tab
    gearPreset: "warrior",
    gearMode: "sim", // 'sim' | 'direct'
    gearItems: cloneGearItems("warrior"),
    weaponId: GEAR_PRESETS.warrior.defaultWeaponId,
    pureMain: GEAR_PRESETS.warrior.pureMain,
    pureSub: GEAR_PRESETS.warrior.pureSub,
    mwMain: GEAR_PRESETS.warrior.mwMain,
    mwSub: GEAR_PRESETS.warrior.mwSub,
    buffAtt: GEAR_PRESETS.warrior.buffAtt,
    directMain: 1303,
    directSub: 91,
    directAtt: 186,
    mastery: GEAR_PRESETS.warrior.mastery,
    skillMs: GEAR_PRESETS.warrior.skillMs,
    skillMult: GEAR_PRESETS.warrior.skillMult,
    skillHits: GEAR_PRESETS.warrior.skillHits,
    critRate: GEAR_PRESETS.warrior.critRate,
    critDmg: GEAR_PRESETS.warrior.critDmg,
    // Defense tab
    defMin: 6172,
    defMax: 7565,
    defSkillMult: 1,
    defMonster: 2000,
    defRedPct: 20,
    // Speed tab
    speedGroup: "all",
    speedQuery: "",
  };

  function escapeHTML(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function loadGearPreset(presetKey) {
    const p = GEAR_PRESETS[presetKey];
    if (!p) return;
    calcState.gearPreset = presetKey;
    calcState.gearItems = cloneGearItems(presetKey);
    calcState.weaponId = p.defaultWeaponId;
    calcState.pureMain = p.pureMain;
    calcState.pureSub = p.pureSub;
    calcState.mwMain = p.mwMain;
    calcState.mwSub = p.mwSub;
    calcState.buffAtt = p.buffAtt;
    calcState.mastery = p.mastery;
    calcState.skillMs = p.skillMs;
    calcState.skillMult = p.skillMult;
    calcState.skillHits = p.skillHits;
    calcState.critRate = p.critRate;
    calcState.critDmg = p.critDmg;
    const gearTotals = p.items.reduce(
      (acc, it) => ({
        main: acc.main + (Number(it.main) || 0),
        sub: acc.sub + (Number(it.sub) || 0),
        att: acc.att + (Number(it.att) || 0),
      }),
      { main: 0, sub: 0, att: 0 }
    );
    calcState.directMain = gearTotals.main + p.pureMain + p.mwMain;
    calcState.directSub = gearTotals.sub + p.pureSub + p.mwSub;
    calcState.directAtt =
      p.mode === "magic"
        ? calcState.directMain + gearTotals.att + p.buffAtt
        : gearTotals.att + p.buffAtt;
  }

  // ==================== Party DPM Calculation ====================
  function evaluateParty() {
    const autoBishops = calcState.slots.filter((s) => s === "bishop").length;
    const activeBishops =
      calcState.bishopMode === "auto" ? Math.min(2, autoBishops) : Number(calcState.bishopMode);
    const prayer = calcHolyPrayerMult({
      bishopCount: activeBishops,
      bishopInt: calcState.bishopInt,
    });

    const lvDiff = Math.max(0, calcState.monsterLv - calcState.charLv);
    const lvMult = Math.max(0, 1 - lvDiff * 0.01);

    // Physical defense adjustment relative to sheet baseline (defBefore=2000, armorCrash ON -> 1600)
    let physDefKeep = 1;
    if (calcState.partyBuffs.armorCrash) physDefKeep *= 0.8;
    if (calcState.partyBuffs.curse) physDefKeep *= 0.95;
    if (calcState.partyBuffs.seal) physDefKeep *= 0.6;
    const effectiveDef = Math.round(calcState.monsterDef * physDefKeep);

    const defBaseRef = calcDefenseEffect({
      minRange: 6172,
      maxRange: 7565,
      skillMult: 1,
      defBefore: 2000,
      redPct: 20,
    });
    const defCurrent = calcDefenseEffect({
      minRange: 6172,
      maxRange: 7565,
      skillMult: 1,
      defBefore: calcState.monsterDef,
      redPct: (1 - physDefKeep) * 100,
    });
    const physDefRatio = defBaseRef.avgAfter > 0 ? defCurrent.avgAfter / defBaseRef.avgAfter : 1;

    // Magic defense adjustment (baseline only Magic Crash; Seal adds extra)
    const magDefRatio = calcState.partyBuffs.seal ? 1.035 : 1.0;

    const members = calcState.slots.map((jobId, idx) => {
      if (!jobId || !PARTY_PROFILES[jobId]) {
        return { slotIndex: idx, empty: true, dpm: 0 };
      }
      const prof = PARTY_PROFILES[jobId];
      let dpm = prof.baseDpm;

      // Apply level diff penalty
      dpm *= lvMult;

      // Buff sensitivity relative to sheet's fully-buffed baseline
      if (!calcState.partyBuffs.se && prof.usesSe) {
        dpm /= prof.seBoost;
      }
      if (!calcState.partyBuffs.si && prof.usesSi) {
        dpm /= prof.siBoost;
      }
      if (!calcState.partyBuffs.rage && prof.usesRage) {
        dpm *= prof.dmgType === "magic" ? 0.985 : 0.96;
      }
      if (!calcState.partyBuffs.mc && prof.usesMc) {
        dpm /= 1.1;
      }
      if (!calcState.partyBuffs.hell && prof.usesHell) {
        dpm *= jobId === "archmage-fp" || jobId === "archmage-il" ? 0.68 : 0.78;
      }

      dpm *= prof.dmgType === "magic" ? magDefRatio : physDefRatio;
      dpm *= prayer.avgMult;

      return {
        slotIndex: idx,
        empty: false,
        jobId,
        prof,
        dpm,
      };
    });

    const totalDpm = members.reduce((sum, m) => sum + m.dpm, 0);
    return {
      autoBishops,
      activeBishops,
      prayer,
      lvDiff,
      lvMult,
      effectiveDef,
      members,
      totalDpm,
    };
  }

  // ==================== Sub-Tab Renderers ====================
  function renderPartyTab() {
    const jobOptionsHTML = [
      `<option value="">— 空位 —</option>`,
      ...Object.entries(PARTY_PROFILES).map(
        ([id, p]) => `<option value="${id}">${escapeHTML(p.name)}（單體 ${p.baseDpm.toFixed(1)}萬）</option>`
      ),
    ].join("");

    const res = evaluateParty();
    const maxMemberDpm = Math.max(1, ...res.members.map((m) => m.dpm));

    const stageCardsHTML = res.members
      .map((m, i) => {
        if (m.empty) {
          return `
            <div class="calc-stage-card empty">
              <span class="calc-stage-slot">P${i + 1}</span>
              <span class="calc-stage-empty-txt">未指派隊員</span>
            </div>
          `;
        }
        const jobMeta = getJobMeta(m.jobId);
        const accent = jobMeta ? jobMeta.accent : "#f5c451";
        const standSrc = jobMeta ? jobMeta.standImg : "";
        return `
          <div class="calc-stage-card" style="--job-accent:${accent}">
            <span class="calc-stage-slot">P${i + 1}</span>
            ${standSrc ? `<img class="calc-stage-sprite" src="${standSrc}" alt="${escapeHTML(m.prof.name)}" loading="lazy" />` : ""}
            <div class="calc-stage-name">${escapeHTML(m.prof.name)}</div>
            <div class="calc-stage-dpm">${m.dpm.toFixed(1)} 萬</div>
          </div>
        `;
      })
      .join("");

    const slotsHTML = res.members
      .map((m, i) => {
        const jobMeta = m.jobId ? getJobMeta(m.jobId) : null;
        const faceHTML = jobMeta
          ? `<img src="${jobMeta.faceImg}" alt="${escapeHTML(m.prof.name)}" />`
          : `<span class="calc-empty-face">${i + 1}</span>`;
        const opts = jobOptionsHTML.replace(
          `value="${m.jobId || ""}"`,
          `value="${m.jobId || ""}" selected`
        );
        const barPct = m.empty ? 0 : Math.min(100, (m.dpm / maxMemberDpm) * 100);
        const sharePct = res.totalDpm > 0 && !m.empty ? (m.dpm / res.totalDpm) * 100 : 0;

        return `
          <div class="calc-party-row">
            <div class="calc-slot-num">P${i + 1}</div>
            <div class="calc-slot-face">${faceHTML}</div>
            <select class="calc-select calc-slot-select" data-slot-idx="${i}">
              ${opts}
            </select>
            <div class="calc-slot-bar-wrap">
              <div class="calc-slot-bar-top">
                <span class="calc-slot-dpm">${m.empty ? "—" : `${m.dpm.toFixed(1)} 萬/分`}</span>
                <span class="calc-slot-share">${m.empty ? "" : `${sharePct.toFixed(1)}% · ${m.prof.aoeNote}`}</span>
              </div>
              <div class="calc-bar-track"><div class="calc-bar-fill" style="width:${barPct.toFixed(1)}%"></div></div>
            </div>
          </div>
        `;
      })
      .join("");

    const shadowerMeta = getJobMeta("shadower");
    const buffDefs = [
      ["se", "會心之眼", getSkillIconPath("sharp_eyes"), "skill"],
      ["si", "最終極速", getSkillIconPath("speed_infusion"), "skill"],
      ["rage", "激勵（+8攻/10魔）", getSkillIconPath("rage"), "skill"],
      ["mc", "魔防消除 (+10%屬傷)", getSkillIconPath("magic_crash"), "skill"],
      ["hell", "冰火轉屬 (寒冰/炎靈)", getSkillIconPath("ifrit_hell"), "skill"],
      ["armorCrash", "防禦消除 (-20%物防)", getSkillIconPath("armor_crash"), "skill"],
      ["curse", "盜賊詛咒術 (-5%物防)", shadowerMeta ? shadowerMeta.faceImg : "", "face"],
      ["seal", "魔法封印 (-40%雙防)", getSkillIconPath("seal"), "skill"],
    ];

    const buffChipsHTML = buffDefs
      .map(([k, label, iconPath, iconType]) => {
        const iconHTML = iconPath
          ? `<img class="calc-chip-icon ${iconType === "face" ? "is-face" : ""}" src="${iconPath}" alt="" />`
          : "";
        return `
          <button type="button" class="calc-toggle-chip ${calcState.partyBuffs[k] ? "active" : ""}" data-party-buff="${k}">
            ${iconHTML}
            <span>${calcState.partyBuffs[k] ? "✓" : "○"} ${escapeHTML(label)}</span>
          </button>
        `;
      })
      .join("");

    const holyPrayerIcon = getSkillIconPath("holy_prayer");

    return `
      <div class="calc-party-stage">${stageCardsHTML}</div>

      <div class="calc-grid-2">
        <div class="calc-card glass-panel">
          <div class="calc-card-head">
            <div>
              <div class="eyebrow">6-MEMBER RAID BUILDER</div>
              <h3 class="mule-sec-title">6 人組隊陣容與快速組合</h3>
            </div>
            <div class="calc-preset-pills">
              <button type="button" class="action-btn small" data-party-preset="phys_bishop">5打手+1主教</button>
              <button type="button" class="action-btn small" data-party-preset="double_mage">雙法合璧團</button>
              <button type="button" class="action-btn small" data-party-preset="double_bishop">雙主教鍋蓋團</button>
              <button type="button" class="action-btn small" data-party-preset="no_bishop">6純打手無主教</button>
            </div>
          </div>
          <div class="calc-party-list">${slotsHTML}</div>
        </div>

        <div class="calc-card glass-panel">
          <div class="calc-card-head">
            <div>
              <div class="eyebrow">HOLY PRAYER &amp; RAID CONDITIONS</div>
              <h3 class="mule-sec-title">主教鍋蓋覆蓋率・王防禦與共通 BUFF</h3>
            </div>
          </div>

          <div class="calc-kpi-grid">
            <div class="calc-kpi gold">
              <span class="calc-kpi-label">全隊估算總 DPM</span>
              <strong class="calc-kpi-val">${res.totalDpm.toFixed(1)} <small>萬/分</small></strong>
              <span class="calc-kpi-sub">等差減傷：${res.lvDiff > 0 ? `-${res.lvDiff}%` : "無懲罰 (100%)"}</span>
            </div>
            <div class="calc-kpi">
              <span class="calc-kpi-label">${holyPrayerIcon ? `<img class="calc-chip-icon" src="${holyPrayerIcon}" alt="" /> ` : ""}聖靈祈禱平均增傷</span>
              <strong class="calc-kpi-val">+${res.prayer.avgBonusPct.toFixed(2)}<small>%</small></strong>
              <span class="calc-kpi-sub">${res.activeBishops} 主教｜每分覆蓋 ${res.prayer.uptimeSec} 秒（開鍋蓋 +${res.prayer.activeBonusPct.toFixed(2)}%）</span>
            </div>
            <div class="calc-kpi">
              <span class="calc-kpi-label">扣防後怪物物防</span>
              <strong class="calc-kpi-val">${res.effectiveDef}</strong>
              <span class="calc-kpi-sub">原始防禦 ${calcState.monsterDef}</span>
            </div>
          </div>

          <div class="calc-form-grid">
            <label class="calc-field">
              <span>主教人數（支援雙鍋蓋）</span>
              <select class="calc-select" id="calcBishopMode">
                <option value="auto" ${calcState.bishopMode === "auto" ? "selected" : ""}>自動偵測隊伍（目前 ${res.autoBishops} 位）</option>
                <option value="0" ${calcState.bishopMode === "0" ? "selected" : ""}>0 位（0 秒/分）</option>
                <option value="1" ${calcState.bishopMode === "1" ? "selected" : ""}>1 位（25 秒/分）</option>
                <option value="2" ${calcState.bishopMode === "2" ? "selected" : ""}>2 位雙主教（50 秒/分）</option>
              </select>
            </label>
            <label class="calc-field">
              <span>隊伍主教平均智力</span>
              <input class="calc-input" type="number" id="calcBishopInt" value="${calcState.bishopInt}" min="0" max="3000" />
            </label>
            <label class="calc-field">
              <span>角色等級</span>
              <input class="calc-input" type="number" id="calcCharLv" value="${calcState.charLv}" min="1" max="250" />
            </label>
            <label class="calc-field">
              <span>怪物 / 突襲王等級</span>
              <input class="calc-input" type="number" id="calcMonsterLv" value="${calcState.monsterLv}" min="1" max="250" />
            </label>
            <label class="calc-field">
              <span>怪物原始防禦</span>
              <input class="calc-input" type="number" id="calcMonsterDef" value="${calcState.monsterDef}" min="0" max="10000" />
            </label>
          </div>

          <div class="calc-sub-heading">共通 BUFF 與主動扣防勾選</div>
          <div class="calc-chip-wrap">${buffChipsHTML}</div>
        </div>
      </div>
    `;
  }

  function renderGearTab() {
    const preset = GEAR_PRESETS[calcState.gearPreset];
    const isMage = preset.mode === "magic";

    const gearSums = calcState.gearItems.reduce(
      (acc, it) => ({
        main: acc.main + (Number(it.main) || 0),
        sub: acc.sub + (Number(it.sub) || 0),
        att: acc.att + (Number(it.att) || 0),
        cost: acc.cost + (Number(it.cost) || 0),
      }),
      { main: 0, sub: 0, att: 0, cost: 0 }
    );

    const effectiveMain =
      calcState.gearMode === "sim"
        ? gearSums.main + Number(calcState.pureMain) + Number(calcState.mwMain)
        : Number(calcState.directMain);
    const effectiveSub =
      calcState.gearMode === "sim"
        ? gearSums.sub + Number(calcState.pureSub) + Number(calcState.mwSub)
        : Number(calcState.directSub);
    const effectiveAtt =
      calcState.gearMode === "sim"
        ? isMage
          ? effectiveMain + gearSums.att + Number(calcState.buffAtt)
          : gearSums.att + Number(calcState.buffAtt)
        : Number(calcState.directAtt);

    let kpiHTML = "";
    let dpmSummary = "";
    const ms = Math.max(60, Number(calcState.skillMs) || 630);
    const mult = Math.max(0.1, Number(calcState.skillMult) || 1);
    const hits = Math.max(1, Number(calcState.skillHits) || 1);
    const critMult = 1 + (Math.min(1, Math.max(0, Number(calcState.critRate) || 0)) * ((Number(calcState.critDmg) || 1.5) - 1));

    if (isMage) {
      const mRes = calcMageRange({
        tma: effectiveAtt,
        intStat: effectiveMain,
        mastery: calcState.mastery,
        skillAtk: mult,
      });
      const avgWithCrit = mRes.avgDmg * critMult;
      const dps = (avgWithCrit * hits) / (ms / 1000);
      const dpmWan = (dps * 60) / 10000;
      kpiHTML = `
        <div class="calc-kpi gold">
          <span class="calc-kpi-label">總智力 / 總魔攻 (TMA)</span>
          <strong class="calc-kpi-val">${effectiveMain} <small>INT</small> / ${effectiveAtt} <small>TMA</small></strong>
          <span class="calc-kpi-sub">裝備貢獻：${gearSums.main} 智・${gearSums.sub} 幸・${gearSums.att} 魔攻</span>
        </div>
        <div class="calc-kpi">
          <span class="calc-kpi-label">單發魔法傷害區間</span>
          <strong class="calc-kpi-val">${mRes.minDmg.toLocaleString()} ~ ${mRes.maxDmg.toLocaleString()}</strong>
          <span class="calc-kpi-sub">熟練度 ${Math.round(calcState.mastery * 100)}%｜單段均傷 ${Math.round(avgWithCrit).toLocaleString()}</span>
        </div>
        <div class="calc-kpi">
          <span class="calc-kpi-label">理論單體估算 DPM</span>
          <strong class="calc-kpi-val">${dpmWan.toFixed(1)} <small>萬/分</small></strong>
          <span class="calc-kpi-sub">裝備總造價 ${(gearSums.cost / 10000).toFixed(2)} 億楓幣</span>
        </div>
      `;
    } else {
      const w = WEAPON_COEFFS.find((x) => x.id === calcState.weaponId) || WEAPON_COEFFS[0];
      const pRes = calcPhysicalRange({
        mainStat: effectiveMain,
        subStat: effectiveSub,
        totalAtt: effectiveAtt,
        coeffMax: w.coeffMax,
        coeffMin: w.coeffMin,
        mastery: calcState.mastery,
      });
      const hitAvg = pRes.avgRange * mult * critMult;
      const dps = (hitAvg * hits) / (ms / 1000);
      const dpmWan = (dps * 60) / 10000;
      kpiHTML = `
        <div class="calc-kpi gold">
          <span class="calc-kpi-label">實質面板表攻（${escapeHTML(w.name)}）</span>
          <strong class="calc-kpi-val">${pRes.minRange.toLocaleString()} ~ ${pRes.maxRange.toLocaleString()}</strong>
          <span class="calc-kpi-sub">平均表攻 ${Math.round(pRes.avgRange).toLocaleString()}｜主${effectiveMain}・副${effectiveSub}・${effectiveAtt}攻</span>
        </div>
        <div class="calc-kpi">
          <span class="calc-kpi-label">攻屬比（換裝比價基準）</span>
          <strong class="calc-kpi-val">1 攻 ≈ ${pRes.attToStat.toFixed(2)} <small>主屬</small></strong>
          <span class="calc-kpi-sub">每 +10 主屬 ≈ +${pRes.tenStatEquivAtt.toFixed(2)} 攻｜係數 ${w.coeffMax}/${w.coeffMin}</span>
        </div>
        <div class="calc-kpi">
          <span class="calc-kpi-label">套用技能理論估算 DPM</span>
          <strong class="calc-kpi-val">${dpmWan.toFixed(1)} <small>萬/分</small></strong>
          <span class="calc-kpi-sub">裝備總造價 ${(gearSums.cost / 10000).toFixed(2)} 億楓幣</span>
        </div>
      `;
      dpmSummary = `單段理論均傷 ${Math.round(hitAvg).toLocaleString()} × ${hits} 段 ÷ ${ms}ms`;
    }

    const presetTabsHTML = Object.entries(GEAR_PRESETS)
      .map(([k, p]) => {
        const jMeta = getJobMeta(GEAR_PRESET_JOB_IDS[k]);
        const face = jMeta ? `<img src="${jMeta.faceImg}" alt="${escapeHTML(p.label)}" loading="lazy" />` : "";
        return `
          <button type="button" class="calc-preset-card ${calcState.gearPreset === k ? "active" : ""}" data-gear-preset="${k}">
            ${face}
            <span>${escapeHTML(p.label)}</span>
          </button>
        `;
      })
      .join("");

    const activePresetJob = getJobMeta(GEAR_PRESET_JOB_IDS[calcState.gearPreset]);
    const presetAccent = activePresetJob ? activePresetJob.accent : "#f5c451";
    const presetStand = activePresetJob ? activePresetJob.standImg : "";

    const weaponSelectHTML = WEAPON_COEFFS.map(
      (w) => `<option value="${w.id}" ${w.id === calcState.weaponId ? "selected" : ""}>${escapeHTML(w.name)}（大${w.coeffMax} / 小${w.coeffMin}）</option>`
    ).join("");

    const rowsHTML = calcState.gearItems
      .map(
        (it, idx) => `
        <tr>
          <td class="gear-slot-name">${escapeHTML(it.slot)}</td>
          <td><input class="calc-input table-num" type="number" data-gear-idx="${idx}" data-gear-field="main" value="${it.main}" /></td>
          <td><input class="calc-input table-num" type="number" data-gear-idx="${idx}" data-gear-field="sub" value="${it.sub}" /></td>
          <td><input class="calc-input table-num" type="number" data-gear-idx="${idx}" data-gear-field="att" value="${it.att}" /></td>
          <td><input class="calc-input table-num" type="number" data-gear-idx="${idx}" data-gear-field="cost" value="${it.cost}" /></td>
          <td class="gear-note-cell">${escapeHTML(it.note)}</td>
        </tr>
      `
      )
      .join("");

    return `
      <div class="calc-card glass-panel" style="margin-bottom:16px;">
        <div class="calc-card-head">
          <div class="calc-gear-preset-strip" id="gearPresetTabs">${presetTabsHTML}</div>
          <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
            <div class="segmented small">
              <button type="button" class="seg-btn ${calcState.gearMode === "sim" ? "active" : ""}" data-gear-mode="sim">34E 裝備模擬器</button>
              <button type="button" class="seg-btn ${calcState.gearMode === "direct" ? "active" : ""}" data-gear-mode="direct">直接使用目前狀態</button>
            </div>
            <button type="button" class="action-btn small" id="resetGearPresetBtn">↺ 重置標準裝</button>
          </div>
        </div>
        <div class="calc-gear-summary-row">
          <div class="calc-gear-hero-stage" style="--job-accent:${presetAccent}">
            ${presetStand ? `<img src="${presetStand}" alt="${escapeHTML(preset.label)}" />` : ""}
          </div>
          <div class="calc-kpi-grid">${kpiHTML}</div>
        </div>
      </div>

      <div class="calc-grid-2">
        <div class="calc-card glass-panel ${calcState.gearMode === "direct" ? "dim-card" : ""}">
          <div class="calc-card-head">
            <div>
              <div class="eyebrow">18-SLOT 34E BUDGET TEMPLATE</div>
              <h3 class="mule-sec-title">18 部位裝備編輯表（單位：萬楓幣）</h3>
            </div>
            <span class="pkg-remark-pill">總造價 ${(gearSums.cost / 10000).toFixed(2)} 億</span>
          </div>
          <div class="calc-table-scroll">
            <table class="calc-gear-table">
              <thead>
                <tr>
                  <th>部位</th>
                  <th>${escapeHTML(preset.mainStatName)}</th>
                  <th>${escapeHTML(preset.subStatName)}</th>
                  <th>${escapeHTML(preset.attName)}</th>
                  <th>造價(萬)</th>
                  <th>備註</th>
                </tr>
              </thead>
              <tbody>${rowsHTML}</tbody>
            </table>
          </div>
        </div>

        <div class="calc-card glass-panel">
          <div class="calc-card-head">
            <div>
              <div class="eyebrow">ABILITY &amp; SKILL PARAMETERS</div>
              <h3 class="mule-sec-title">能力值・武器係數與技能設定</h3>
            </div>
          </div>

          <div class="calc-form-grid">
            ${
              calcState.gearMode === "sim"
                ? `
              <label class="calc-field">
                <span>純能力值 ${escapeHTML(preset.mainStatName)}</span>
                <input class="calc-input" type="number" id="gearPureMain" value="${calcState.pureMain}" />
              </label>
              <label class="calc-field">
                <span>純能力值 ${escapeHTML(preset.subStatName)}</span>
                <input class="calc-input" type="number" id="gearPureSub" value="${calcState.pureSub}" />
              </label>
              <label class="calc-field">
                <span>楓祝加成（主 / 副）</span>
                <div style="display:flex; gap:6px;">
                  <input class="calc-input" type="number" id="gearMwMain" value="${calcState.mwMain}" />
                  <input class="calc-input" type="number" id="gearMwSub" value="${calcState.mwSub}" />
                </div>
              </label>
              <label class="calc-field">
                <span>補品・技能額外 ${escapeHTML(preset.attName)}</span>
                <input class="calc-input" type="number" id="gearBuffAtt" value="${calcState.buffAtt}" />
              </label>
            `
                : `
              <label class="calc-field">
                <span>直接填入總 ${escapeHTML(preset.mainStatName)}</span>
                <input class="calc-input" type="number" id="gearDirectMain" value="${calcState.directMain}" />
              </label>
              <label class="calc-field">
                <span>直接填入總 ${escapeHTML(preset.subStatName)}</span>
                <input class="calc-input" type="number" id="gearDirectSub" value="${calcState.directSub}" />
              </label>
              <label class="calc-field">
                <span>直接填入總 ${escapeHTML(preset.attName)}</span>
                <input class="calc-input" type="number" id="gearDirectAtt" value="${calcState.directAtt}" />
              </label>
            `
            }
            ${
              !isMage
                ? `
              <label class="calc-field">
                <span>武器種類（表攻係數）</span>
                <select class="calc-select" id="gearWeaponId">${weaponSelectHTML}</select>
              </label>
            `
                : ""
            }
            <label class="calc-field">
              <span>武器 / 魔法熟練度（0.1~0.95）</span>
              <input class="calc-input" type="number" step="0.05" id="gearMastery" value="${calcState.mastery}" min="0.1" max="0.95" />
            </label>
            <label class="calc-field">
              <span>技能攻速 (ms)</span>
              <input class="calc-input" type="number" id="gearSkillMs" value="${calcState.skillMs}" min="60" max="5000" />
            </label>
            <label class="calc-field">
              <span>${isMage ? "技能基礎魔攻(如劇毒280)" : "技能倍率（如無雙 2.86）"}</span>
              <input class="calc-input" type="number" step="0.05" id="gearSkillMult" value="${calcState.skillMult}" />
            </label>
            <label class="calc-field">
              <span>每次技能段數 (Hits)</span>
              <input class="calc-input" type="number" id="gearSkillHits" value="${calcState.skillHits}" min="1" max="10" />
            </label>
            <label class="calc-field">
              <span>綜合爆擊率（0~1）</span>
              <input class="calc-input" type="number" step="0.05" id="gearCritRate" value="${calcState.critRate}" min="0" max="1" />
            </label>
            <label class="calc-field">
              <span>爆擊倍率（如 1.5 / 2.4 / 3.0）</span>
              <input class="calc-input" type="number" step="0.1" id="gearCritDmg" value="${calcState.critDmg}" min="1" max="4" />
            </label>
          </div>
          ${dpmSummary ? `<div class="mule-protip-bar">💡 ${escapeHTML(dpmSummary)}（無含王防禦減傷與額外 BOSS 終傷）</div>` : ""}
        </div>
      </div>
    `;
  }

  function renderDefTab() {
    const res = calcDefenseEffect({
      minRange: calcState.defMin,
      maxRange: calcState.defMax,
      skillMult: calcState.defSkillMult,
      defBefore: calcState.defMonster,
      redPct: calcState.defRedPct,
    });

    const shadowerMeta = getJobMeta("shadower");
    const shadowerFace = shadowerMeta ? shadowerMeta.faceImg : "";
    const armorCrashIcon = getSkillIconPath("armor_crash");
    const sealIcon = getSkillIconPath("seal");
    const iconTag = (src, isFace) =>
      src ? `<img class="calc-chip-icon ${isFace ? "is-face" : ""}" src="${src}" alt="" /> ` : "";

    const compareDefs = [1000, 1500, 2000, 2500, 3110];
    const compareRows = compareDefs
      .map((d) => {
        const r20 = calcDefenseEffect({ minRange: calcState.defMin, maxRange: calcState.defMax, skillMult: calcState.defSkillMult, defBefore: d, redPct: 20 });
        const r5 = calcDefenseEffect({ minRange: calcState.defMin, maxRange: calcState.defMax, skillMult: calcState.defSkillMult, defBefore: d, redPct: 5 });
        const r40 = calcDefenseEffect({ minRange: calcState.defMin, maxRange: calcState.defMax, skillMult: calcState.defSkillMult, defBefore: d, redPct: 40 });
        return `
          <tr class="${d === calcState.defMonster ? "highlight-row" : ""}">
            <td><strong>${d}</strong></td>
            <td>+${r5.gainPct.toFixed(2)}% <small>(${r5.finalMult.toFixed(4)}×)</small></td>
            <td><strong>+${r20.gainPct.toFixed(2)}%</strong> <small>(${r20.finalMult.toFixed(4)}×)</small></td>
            <td>+${r40.gainPct.toFixed(2)}% <small>(${r40.finalMult.toFixed(4)}×)</small></td>
          </tr>
        `;
      })
      .join("");

    return `
      <div class="calc-grid-2">
        <div class="calc-card glass-panel">
          <div class="calc-card-head">
            <div>
              <div class="eyebrow">DEFENSE REDUCTION TO FINAL DAMAGE</div>
              <h3 class="mule-sec-title">扣防效益換算機（等效終傷倍率）</h3>
            </div>
            <div class="calc-preset-pills">
              <button type="button" class="action-btn small" data-def-preset="5">${iconTag(shadowerFace, true)}詛咒術 5%</button>
              <button type="button" class="action-btn small" data-def-preset="20">${iconTag(armorCrashIcon, false)}防消 20%</button>
              <button type="button" class="action-btn small" data-def-preset="24">防消+詛咒 24%</button>
              <button type="button" class="action-btn small" data-def-preset="40">${iconTag(sealIcon, false)}魔印 40%</button>
            </div>
          </div>

          <div class="calc-form-grid">
            <label class="calc-field">
              <span>小表（最低表攻）</span>
              <input class="calc-input" type="number" id="defMinInput" value="${calcState.defMin}" />
            </label>
            <label class="calc-field">
              <span>大表（最高表攻）</span>
              <input class="calc-input" type="number" id="defMaxInput" value="${calcState.defMax}" />
            </label>
            <label class="calc-field">
              <span>總表倍率（或技能倍率）</span>
              <input class="calc-input" type="number" step="0.1" id="defMultInput" value="${calcState.defSkillMult}" />
            </label>
            <label class="calc-field">
              <span>扣防前怪物防禦</span>
              <input class="calc-input" type="number" id="defMonsterInput" value="${calcState.defMonster}" />
            </label>
            <label class="calc-field">
              <span>總扣防比率（%）</span>
              <input class="calc-input" type="number" step="1" id="defRedInput" value="${calcState.defRedPct}" min="0" max="99" />
            </label>
          </div>

          <div class="mule-protip-bar">
            💡 公式驗算：<code>((小表×倍率 − 防×0.6) + (大表×倍率 − 防×0.5)) / 2</code>；預設值 6172 / 7565 / 2000 防 / 20% 即為試算表標準 <code>1.038138×</code>。<br />
            ⚠️ 官方校正：聖騎「降魔咒」已移除扣防改為降傷 20%；盜賊「詛咒術」扣防已調為 -5%。
          </div>
        </div>

        <div class="calc-card glass-panel">
          <div class="calc-card-head">
            <div>
              <div class="eyebrow">RESULT &amp; BOSS DEF TABLE</div>
              <h3 class="mule-sec-title">換算結果與不同王防對照表</h3>
            </div>
          </div>

          <div class="calc-kpi-grid">
            <div class="calc-kpi gold">
              <span class="calc-kpi-label">等效終傷倍率</span>
              <strong class="calc-kpi-val">${res.finalMult.toFixed(6)}×</strong>
              <span class="calc-kpi-sub">實戰增傷：+${res.gainPct.toFixed(2)}%</span>
            </div>
            <div class="calc-kpi">
              <span class="calc-kpi-label">扣防後怪物防禦</span>
              <strong class="calc-kpi-val">${Math.round(res.defAfter)}</strong>
              <span class="calc-kpi-sub">均傷 ${Math.round(res.avgBefore).toLocaleString()} → ${Math.round(res.avgAfter).toLocaleString()}</span>
            </div>
          </div>

          <div class="calc-table-scroll">
            <table class="calc-speed-table">
              <thead>
                <tr>
                  <th>王原始防禦</th>
                  <th>${iconTag(shadowerFace, true)}詛咒術 (-5%)</th>
                  <th>${iconTag(armorCrashIcon, false)}防禦消除 (-20%)</th>
                  <th>${iconTag(sealIcon, false)}魔法封印 (-40%)</th>
                </tr>
              </thead>
              <tbody>${compareRows}</tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  function renderSpeedTab() {
    const coeffRows = WEAPON_COEFFS.map(
      (w) => `
      <tr>
        <td><strong>${escapeHTML(w.name)}</strong></td>
        <td>${w.coeffMax}</td>
        <td>${w.coeffMin}</td>
        <td>${w.avgMain}</td>
        <td>${escapeHTML(w.subAttr)}</td>
      </tr>
    `
    ).join("");

    const q = calcState.speedQuery.trim().toLowerCase();
    const filteredSpeeds = SKILL_SPEEDS.filter((s) => {
      if (calcState.speedGroup !== "all" && s.group !== calcState.speedGroup) return false;
      if (!q) return true;
      return `${s.weapon} ${s.skill} ${s.note}`.toLowerCase().includes(q);
    });

    const speedRows = filteredSpeeds
      .map((s) => {
        const base = s.group === "mage" ? s.s4 : s.s4;
        const speedup =
          s.s2 && base && base > s.s2 ? `+${(((base / s.s2) - 1) * 100).toFixed(1)}%` : "—";
        const fmt = (v) => (v === null ? "—" : `${v} ms`);
        const jMeta = getJobMeta(s.jobId);
        const faceHTML = jMeta
          ? `<img class="calc-speed-face" src="${jMeta.faceImg}" alt="${escapeHTML(jMeta.name)}" loading="lazy" />`
          : "";
        return `
          <tr>
            <td>
              <div class="calc-speed-job-cell">
                ${faceHTML}
                <span>${escapeHTML(s.weapon)}</span>
              </div>
            </td>
            <td><strong>${escapeHTML(s.skill)}</strong></td>
            <td class="gold-cell">${fmt(s.s2)}</td>
            <td>${fmt(s.s3)}</td>
            <td>${fmt(s.s4)}</td>
            <td>${fmt(s.s5)}</td>
            <td>${fmt(s.s6)}</td>
            <td class="gain-cell">${speedup}</td>
            <td class="gear-note-cell">${escapeHTML(s.note)}</td>
          </tr>
        `;
      })
      .join("");

    const groups = [
      ["all", "全職業", ""],
      ["warrior", "劍士", "hero"],
      ["archer", "弓手", "bowmaster"],
      ["thief", "盜賊", "nightlord"],
      ["pirate", "海盜", "viper"],
      ["mage", "法師 (詠唱2/1/一般)", "archmage-il"],
    ];

    return `
      <div class="calc-card glass-panel" style="margin-bottom:16px;">
        <div class="calc-card-head">
          <div>
            <div class="eyebrow">ARTALE TESTED FRAME DELAYS</div>
            <h3 class="mule-sec-title">Artale 實測技能攻速延遲對照表 (ms)</h3>
          </div>
          <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
            <div class="segmented small">
              ${groups
                .map(([k, label, jId]) => {
                  const jm = jId ? getJobMeta(jId) : null;
                  const fImg = jm ? `<img class="calc-filter-face" src="${jm.faceImg}" alt="" />` : "";
                  return `<button type="button" class="seg-btn ${calcState.speedGroup === k ? "active" : ""}" data-speed-group="${k}">${fImg}${escapeHTML(label)}</button>`;
                })
                .join("")}
            </div>
            <input class="calc-input search-input" type="search" id="speedSearchInput" placeholder="搜尋技能或武器..." value="${escapeHTML(calcState.speedQuery)}" />
          </div>
        </div>
        <div class="calc-table-scroll">
          <table class="calc-speed-table">
            <thead>
              <tr>
                <th>武器 / 類別</th>
                <th>技能名稱</th>
                <th>更快(2) / 詠唱2</th>
                <th>更快(3) / 詠唱1</th>
                <th>快(4) / 一般</th>
                <th>快(5)</th>
                <th>普通(6)</th>
                <th>4速→2速提升</th>
                <th>備註</th>
              </tr>
            </thead>
            <tbody>${speedRows}</tbody>
          </table>
        </div>
      </div>

      <div class="calc-card glass-panel">
        <div class="calc-card-head">
          <div>
            <div class="eyebrow">WEAPON MULTIPLIERS</div>
            <h3 class="mule-sec-title">全武器表攻係數一覽</h3>
          </div>
        </div>
        <div class="calc-table-scroll">
          <table class="calc-speed-table">
            <thead>
              <tr>
                <th>武器 / 技能類型</th>
                <th>係數（大）</th>
                <th>係數（小）</th>
                <th>平均主屬係數</th>
                <th>對應副屬</th>
              </tr>
            </thead>
            <tbody>${coeffRows}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  // ==================== Render & Event Delegation ====================
  function render() {
    const body = document.getElementById("calcBody");
    const subTabs = document.getElementById("calcSubTabs");
    if (!body) return;

    if (subTabs) {
      subTabs.querySelectorAll(".seg-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.calcTab === calcState.subTab);
      });
    }

    if (calcState.subTab === "party") body.innerHTML = renderPartyTab();
    else if (calcState.subTab === "gear") body.innerHTML = renderGearTab();
    else if (calcState.subTab === "def") body.innerHTML = renderDefTab();
    else if (calcState.subTab === "speed") body.innerHTML = renderSpeedTab();
  }

  function applyPartyPreset(name) {
    if (name === "phys_bishop") {
      calcState.slots = ["hero", "darkknight", "bowmaster", "nightlord", "striker", "bishop"];
      calcState.bishopMode = "auto";
    } else if (name === "double_mage") {
      calcState.slots = ["archmage-fp", "archmage-il", "archmage-il", "bishop", "flamewizard", "bowmaster"];
      calcState.bishopMode = "auto";
    } else if (name === "double_bishop") {
      calcState.slots = ["striker", "captain", "paladin", "bowmaster", "bishop", "bishop"];
      calcState.bishopMode = "auto";
    } else if (name === "no_bishop") {
      calcState.slots = ["striker", "captain", "nightwalker", "nightlord", "shadower", "hero"];
      calcState.bishopMode = "auto";
    }
    render();
  }

  function bindCalcEvents() {
    const subTabs = document.getElementById("calcSubTabs");
    const body = document.getElementById("calcBody");
    if (!body) return;

    if (subTabs) {
      subTabs.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-calc-tab]");
        if (!btn) return;
        calcState.subTab = btn.dataset.calcTab;
        render();
      });
    }

    body.addEventListener("click", (e) => {
      const partyBuff = e.target.closest("[data-party-buff]");
      if (partyBuff) {
        const k = partyBuff.dataset.partyBuff;
        calcState.partyBuffs[k] = !calcState.partyBuffs[k];
        render();
        return;
      }

      const partyPreset = e.target.closest("[data-party-preset]");
      if (partyPreset) {
        applyPartyPreset(partyPreset.dataset.partyPreset);
        return;
      }

      const gearPresetBtn = e.target.closest("[data-gear-preset]");
      if (gearPresetBtn) {
        loadGearPreset(gearPresetBtn.dataset.gearPreset);
        render();
        return;
      }

      const gearModeBtn = e.target.closest("[data-gear-mode]");
      if (gearModeBtn) {
        calcState.gearMode = gearModeBtn.dataset.gearMode;
        render();
        return;
      }

      if (e.target.closest("#resetGearPresetBtn")) {
        loadGearPreset(calcState.gearPreset);
        render();
        return;
      }

      const defPresetBtn = e.target.closest("[data-def-preset]");
      if (defPresetBtn) {
        calcState.defRedPct = Number(defPresetBtn.dataset.defPreset);
        render();
        return;
      }

      const speedGroupBtn = e.target.closest("[data-speed-group]");
      if (speedGroupBtn) {
        calcState.speedGroup = speedGroupBtn.dataset.speedGroup;
        render();
      }
    });

    body.addEventListener("change", (e) => {
      const el = e.target;
      if (el.matches("[data-slot-idx]")) {
        calcState.slots[Number(el.dataset.slotIdx)] = el.value;
        render();
        return;
      }
      if (el.id === "calcBishopMode") {
        calcState.bishopMode = el.value;
        render();
        return;
      }
      if (el.id === "gearWeaponId") {
        calcState.weaponId = el.value;
        render();
        return;
      }
      if (el.matches("[data-gear-idx]")) {
        const idx = Number(el.dataset.gearIdx);
        const field = el.dataset.gearField;
        calcState.gearItems[idx][field] = Number(el.value) || 0;
        render();
        return;
      }
      const numBindings = {
        calcBishopInt: "bishopInt",
        calcCharLv: "charLv",
        calcMonsterLv: "monsterLv",
        calcMonsterDef: "monsterDef",
        gearPureMain: "pureMain",
        gearPureSub: "pureSub",
        gearMwMain: "mwMain",
        gearMwSub: "mwSub",
        gearBuffAtt: "buffAtt",
        gearDirectMain: "directMain",
        gearDirectSub: "directSub",
        gearDirectAtt: "directAtt",
        gearMastery: "mastery",
        gearSkillMs: "skillMs",
        gearSkillMult: "skillMult",
        gearSkillHits: "skillHits",
        gearCritRate: "critRate",
        gearCritDmg: "critDmg",
        defMinInput: "defMin",
        defMaxInput: "defMax",
        defMultInput: "defSkillMult",
        defMonsterInput: "defMonster",
        defRedInput: "defRedPct",
      };
      if (numBindings[el.id]) {
        calcState[numBindings[el.id]] = Number(el.value) || 0;
        render();
      }
    });

    body.addEventListener("input", (e) => {
      if (e.target.id === "speedSearchInput") {
        const pos = e.target.selectionStart;
        calcState.speedQuery = e.target.value;
        render();
        const nextInput = document.getElementById("speedSearchInput");
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(pos, pos);
        }
      }
    });
  }

  let initialized = false;
  function init() {
    if (initialized) return;
    initialized = true;
    loadGearPreset("warrior");
    bindCalcEvents();
    render();
  }

  window.ARTALE_CALC = {
    init,
    render,
    WEAPON_COEFFS,
    PARTY_PROFILES,
    GEAR_PRESETS,
    SKILL_SPEEDS,
    math: {
      calcPhysicalRange,
      calcMageRange,
      calcDefenseEffect,
      calcHolyPrayerMult,
    },
  };
})();
