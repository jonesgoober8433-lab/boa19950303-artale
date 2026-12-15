/**
 * Artale 2.0 職業輔助技講解舞台 - 互動邏輯控制
 */
(function () {
  "use strict";

  const DATA = window.ARTALE_DATA;
  if (!DATA) {
    console.error("Missing window.ARTALE_DATA");
    return;
  }

  const STORAGE_KEYS = {
    CUSTOM_ORDERS: "artale_stage_custom_orders_v1",
    CUSTOM_ICONS: "artale_stage_custom_icons_v1",
    PREFS: "artale_stage_prefs_v1",
  };

  const ALL_BG_CLASSES = ["bg-luxury", "bg-daylight", "bg-black", "bg-green", "bg-blue"];
  const OBS_MODES = [
    { cls: null, label: "關" },
    { cls: "bg-black", label: "純黑" },
    { cls: "bg-green", label: "綠幕" },
    { cls: "bg-blue", label: "藍幕" },
  ];

  // ==================== Application State ====================
  const state = {
    view: "stage",
    faction: "cygnus",
    stageMode: "blessing", // 'blessing' | 'raid'
    selectedJobId: "soulmaster",
    pinPriest: true,
    showDpm: false,
    recordingMode: false,
    theme: "dark", // 'dark' | 'daylight'
    obsIndex: 0,
    revealLimit: null, // null = show all, number = step reveal count
    dockCat: "script",
    matrixFaction: "cygnus",
    matrixMode: "blessing",
    matrixHoverSkill: null,
    matrixLockedSkill: null,
    codexFilter: "script",
    selectedMuleId: "mule_priest",
    packageFilter: "all",
    pqTier: "all",
    pqLevel: null,
    pqMult: "3x",
    pqPace: "fast",
    pqLayout: "table",
    pqExpandedIds: new Set(),
    modalSkillId: null,
    customOrders: loadJSON(STORAGE_KEYS.CUSTOM_ORDERS, {}),
    customIcons: loadJSON(STORAGE_KEYS.CUSTOM_ICONS, {}),
    dragPayload: null,
  };

  // ==================== Helpers ====================
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Ignore storage quota errors
    }
  }

  function savePrefs() {
    saveJSON(STORAGE_KEYS.PREFS, {
      pinPriest: state.pinPriest,
      showDpm: state.showDpm,
      theme: state.theme,
      obsIndex: state.obsIndex,
    });
  }

  function loadPrefs() {
    const p = loadJSON(STORAGE_KEYS.PREFS, null);
    if (!p) return;
    if (typeof p.pinPriest === "boolean") state.pinPriest = p.pinPriest;
    if (typeof p.showDpm === "boolean") state.showDpm = p.showDpm;
    if (p.theme === "dark" || p.theme === "daylight") state.theme = p.theme;
    if (typeof p.obsIndex === "number" && OBS_MODES[p.obsIndex]) state.obsIndex = p.obsIndex;
  }

  function getJob(jobId) {
    return DATA.JOBS.find((j) => j.id === jobId) || DATA.JOBS[0];
  }

  function getSkillIcon(skillId) {
    if (state.customIcons[skillId]) return state.customIcons[skillId];
    const sk = DATA.SKILLS[skillId];
    return sk ? sk.icon : "";
  }

  function orderKey(jobId, mode) {
    return `${jobId}__${mode}`;
  }

  function getJobSteps(jobId, mode) {
    const key = orderKey(jobId, mode);
    if (Array.isArray(state.customOrders[key])) {
      return state.customOrders[key].map((s) => ({
        skillIds: s.skillIds.map((id) => (id === "priest_core" ? "holy_symbol" : id)),
        note: s.note || "",
      }));
    }
    const job = getJob(jobId);
    const source = mode === "raid" ? job.raidOrder : job.blessingOrder;
    return source.map((s) => ({
      skillIds: [...s.skillIds],
      note: s.note || "",
    }));
  }

  function setJobSteps(jobId, mode, steps) {
    const key = orderKey(jobId, mode);
    state.customOrders[key] = steps.map((s) => ({
      skillIds: [...s.skillIds],
      note: s.note || "",
    }));
    saveJSON(STORAGE_KEYS.CUSTOM_ORDERS, state.customOrders);
  }

  function resetJobSteps(jobId, mode) {
    delete state.customOrders[orderKey(jobId, mode)];
    saveJSON(STORAGE_KEYS.CUSTOM_ORDERS, state.customOrders);
  }

  function getFilteredJobs(faction) {
    if (faction === "all") return DATA.JOBS;
    return DATA.JOBS.filter((j) => j.faction === faction);
  }

  function escapeHTML(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ==================== DOM References ====================
  const els = {
    navTabs: document.querySelectorAll(".nav-tab"),
    views: {
      stage: document.getElementById("view-stage"),
      matrix: document.getElementById("view-matrix"),
      codex: document.getElementById("view-codex"),
      mules: document.getElementById("view-mules"),
      packages: document.getElementById("view-packages"),
      calc: document.getElementById("view-calc"),
      pq: document.getElementById("view-pq"),
    },
    toggleDpmBtn: document.getElementById("toggleDpmBtn"),
    themeToggleBtn: document.getElementById("themeToggleBtn"),
    themeLabel: document.getElementById("themeLabel"),
    settingsMenuWrap: document.getElementById("settingsMenuWrap"),
    settingsBtn: document.getElementById("settingsBtn"),
    settingsObsDot: document.getElementById("settingsObsDot"),
    settingsPopover: document.getElementById("settingsPopover"),
    settingsCloseBtn: document.getElementById("settingsCloseBtn"),
    obsModeGroup: document.getElementById("obsModeGroup"),
    settingsCleanBtn: document.getElementById("settingsCleanBtn"),
    settingsDpmBtn: document.getElementById("settingsDpmBtn"),
    promoBtn: document.getElementById("promoBtn"),
    cleanModeBtn: document.getElementById("cleanModeBtn"),
    cleanExitPill: document.getElementById("cleanExitPill"),

    factionFilter: document.getElementById("factionFilter"),
    stageModeSwitch: document.getElementById("stageModeSwitch"),
    jobStrip: document.getElementById("jobStrip"),

    spotlightFaction: document.getElementById("spotlightFaction"),
    spotlightArchetype: document.getElementById("spotlightArchetype"),
    spotlightStandImg: document.getElementById("spotlightStandImg"),
    spotlightName: document.getElementById("spotlightName"),
    spotlightSelfTags: document.getElementById("spotlightSelfTags"),
    spotlightDpmBox: document.getElementById("spotlightDpmBox"),
    spotlightDpmVariant: document.getElementById("spotlightDpmVariant"),
    spotlightDpmRank: document.getElementById("spotlightDpmRank"),
    spotlightDpmValue: document.getElementById("spotlightDpmValue"),
    spotlightDpmBase: document.getElementById("spotlightDpmBase"),
    spotlightDifficulty: document.getElementById("spotlightDifficulty"),
    spotlightDpmNote: document.getElementById("spotlightDpmNote"),

    sequenceEyebrow: document.getElementById("sequenceEyebrow"),
    sequenceHeading: document.getElementById("sequenceHeading"),
    pinPriestCheckbox: document.getElementById("pinPriestCheckbox"),
    cornerstoneBanner: document.getElementById("cornerstoneBanner"),
    startRevealBtn: document.getElementById("startRevealBtn"),
    prevStepBtn: document.getElementById("prevStepBtn"),
    nextStepBtn: document.getElementById("nextStepBtn"),
    revealAllBtn: document.getElementById("revealAllBtn"),
    resetOrderBtn: document.getElementById("resetOrderBtn"),
    timelineStage: document.getElementById("timelineStage"),
    timelineTrack: document.getElementById("timelineTrack"),
    narrationText: document.getElementById("narrationText"),

    dockFilter: document.getElementById("dockFilter"),
    dockGrid: document.getElementById("dockGrid"),
    customIconTarget: document.getElementById("customIconTarget"),
    customIconInput: document.getElementById("customIconInput"),

    matrixFactionFilter: document.getElementById("matrixFactionFilter"),
    matrixModeSwitch: document.getElementById("matrixModeSwitch"),
    resonanceText: document.getElementById("resonanceText"),
    matrixTable: document.getElementById("matrixTable"),

    codexFilter: document.getElementById("codexFilter"),
    codexGrid: document.getElementById("codexGrid"),

    muleStrip: document.getElementById("muleStrip"),
    mulePriorityTag: document.getElementById("mulePriorityTag"),
    muleTargetLevel: document.getElementById("muleTargetLevel"),
    muleStandImg: document.getElementById("muleStandImg"),
    muleJobTitle: document.getElementById("muleJobTitle"),
    muleTitle: document.getElementById("muleTitle"),
    muleProvidedSkills: document.getElementById("muleProvidedSkills"),
    muleAdvancement: document.getElementById("muleAdvancement"),
    muleStatBuild: document.getElementById("muleStatBuild"),
    muleSkillBuild: document.getElementById("muleSkillBuild"),
    muleEquipGuide: document.getElementById("muleEquipGuide"),
    muleLeveling: document.getElementById("muleLeveling"),
    muleProTip: document.getElementById("muleProTip"),
    goPqBtn: document.getElementById("goPqBtn"),
    goPackagesBtn: document.getElementById("goPackagesBtn"),

    packageFilter: document.getElementById("packageFilter"),
    packagesCompactWrap: document.getElementById("packagesCompactWrap"),
    packagesCompactGrid: document.getElementById("packagesCompactGrid"),
    packagesMilestoneWrap: document.getElementById("packagesMilestoneWrap"),
    packagesMilestoneGrid: document.getElementById("packagesMilestoneGrid"),

    pqLevelInput: document.getElementById("pqLevelInput"),
    pqLevelClear: document.getElementById("pqLevelClear"),
    pqTierFilter: document.getElementById("pqTierFilter"),
    pqMultSwitch: document.getElementById("pqMultSwitch"),
    pqPaceSwitch: document.getElementById("pqPaceSwitch"),
    pqMatchBanner: document.getElementById("pqMatchBanner"),
    pqChartCard: document.getElementById("pqChartCard"),
    pqChartSub: document.getElementById("pqChartSub"),
    pqBarList: document.getElementById("pqBarList"),
    pqExpandAllBtn: document.getElementById("pqExpandAllBtn"),
    pqLayoutSwitch: document.getElementById("pqLayoutSwitch"),
    pqTableWrap: document.getElementById("pqTableWrap"),
    pqCompactWrap: document.getElementById("pqCompactWrap"),
    pqCardsGrid: document.getElementById("pqCardsGrid"),

    skillModal: document.getElementById("skillModal"),
    modalCloseBtn: document.getElementById("modalCloseBtn"),
    modalSkillIcon: document.getElementById("modalSkillIcon"),
    modalSkillSubIcon: document.getElementById("modalSkillSubIcon"),
    modalLevelReq: document.getElementById("modalLevelReq"),
    modalProviderFace: document.getElementById("modalProviderFace"),
    modalProviderLabel: document.getElementById("modalProviderLabel"),
    modalSkillName: document.getElementById("modalSkillName"),
    modalEffectShort: document.getElementById("modalEffectShort"),
    modalEffectDetail: document.getElementById("modalEffectDetail"),
    modalNotes: document.getElementById("modalNotes"),
    modalJobsRow: document.getElementById("modalJobsRow"),
    modalPrevBtn: document.getElementById("modalPrevBtn"),
    modalNextBtn: document.getElementById("modalNextBtn"),

    promoOverlay: document.getElementById("promoOverlay"),
    promoCloseBtn: document.getElementById("promoCloseBtn"),
    promoCreator: document.getElementById("promoCreator"),
    promoCodeBox: document.getElementById("promoCodeBox"),
    promoCodeText: document.getElementById("promoCodeText"),
    copyBadge: document.getElementById("copyBadge"),
    promoDesc: document.getElementById("promoDesc"),
    brandVersionBadge: document.getElementById("brandVersionBadge"),
    footerVersion: document.getElementById("footerVersion"),
    footerUpdatedAt: document.getElementById("footerUpdatedAt"),
    liveStatsWrap: document.getElementById("liveStatsWrap"),
    liveStatsDot: document.getElementById("liveStatsDot"),
    liveOnlineCount: document.getElementById("liveOnlineCount"),
    liveTotalCount: document.getElementById("liveTotalCount"),
  };

  // ==================== Rendering: Global Chrome ====================
  function applyBackgroundMode() {
    const obsMode = OBS_MODES[state.obsIndex] || OBS_MODES[0];
    const activeCls = obsMode.cls || (state.theme === "daylight" ? "bg-luxury" : "bg-luxury");
    ALL_BG_CLASSES.forEach((c) => {
      document.documentElement.classList.remove(c);
      document.body.classList.remove(c);
    });
    document.documentElement.classList.add(activeCls);
    document.body.classList.add(activeCls);
    els.themeLabel.textContent = state.theme === "daylight" ? "☀️ 白天版" : "🌙 黑夜版";
    const obsOn = state.obsIndex > 0;
    if (els.settingsBtn) els.settingsBtn.classList.toggle("has-obs", obsOn);
    if (els.settingsObsDot) els.settingsObsDot.classList.toggle("active", obsOn);
    if (els.obsModeGroup) {
      els.obsModeGroup.querySelectorAll("[data-obs-index]").forEach((btn) => {
        btn.classList.toggle("active", Number(btn.dataset.obsIndex) === state.obsIndex);
      });
    }
  }

  function applyCleanMode() {
    document.body.classList.toggle("recording-mode", state.recordingMode);
    els.cleanModeBtn.classList.toggle("active", state.recordingMode);
    if (els.settingsCleanBtn) els.settingsCleanBtn.classList.toggle("active", state.recordingMode);
  }

  function applyDpmVisibility() {
    const show = state.showDpm || state.stageMode === "raid";
    els.spotlightDpmBox.classList.toggle("hidden", !show);
    els.toggleDpmBtn.classList.toggle("active", state.showDpm);
    if (els.settingsDpmBtn) els.settingsDpmBtn.classList.toggle("active", state.showDpm);
  }

  function toggleSettings(force) {
    if (!els.settingsPopover || !els.settingsBtn) return;
    const currentlyOpen = !els.settingsPopover.classList.contains("hidden");
    const open = typeof force === "boolean" ? force : !currentlyOpen;
    els.settingsPopover.classList.toggle("hidden", !open);
    els.settingsBtn.setAttribute("aria-expanded", open ? "true" : "false");
    els.settingsBtn.classList.toggle("active", open);
  }

  function switchView(viewName) {
    if (viewName === "pq") { location.href = "exp.html#pq"; return; }
    state.view = viewName;
    els.navTabs.forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.view === viewName);
    });
    Object.entries(els.views).forEach(([k, el]) => {
      el.classList.toggle("active", k === viewName);
    });
    if (viewName === "matrix") renderMatrix();
    if (viewName === "codex") renderCodex();
    if (viewName === "mules") renderMules();
    if (viewName === "packages") renderPackages();
    if (viewName === "calc" && window.ARTALE_CALC) window.ARTALE_CALC.render();
    if (viewName === "pq") renderPq();
  }

  // ==================== Rendering: View 1 (Stage) ====================
  function renderJobStrip() {
    const jobs = getFilteredJobs(state.faction);
    if (!jobs.some((j) => j.id === state.selectedJobId)) {
      state.selectedJobId = jobs[0].id;
      state.revealLimit = null;
    }

    els.jobStrip.innerHTML = jobs
      .map((job) => {
        const active = job.id === state.selectedJobId ? "active" : "";
        return `
          <button class="job-pill ${active}" data-job-id="${job.id}" style="--job-accent:${job.accent}">
            <span class="job-face-ring">
              <img src="${job.faceImg}" alt="${escapeHTML(job.name)}" loading="lazy" />
            </span>
            <span>${escapeHTML(job.name)}</span>
          </button>
        `;
      })
      .join("");
  }

  function renderJobSpotlight() {
    const job = getJob(state.selectedJobId);
    document.documentElement.style.setProperty("--job-accent", job.accent);

    els.spotlightFaction.textContent = job.factionLabel;
    els.spotlightArchetype.textContent = job.archetype;
    els.spotlightStandImg.src = job.standImg;
    els.spotlightStandImg.alt = job.name;
    els.spotlightName.textContent = job.name;

    els.spotlightSelfTags.innerHTML = (job.selfTags || [])
      .map((t) => `<span class="self-tag">✓ ${escapeHTML(t)}</span>`)
      .join("");

    els.spotlightDpmVariant.textContent = job.dpmVariantLabel;
    els.spotlightDpmRank.textContent = `#${job.dpmRank}`;
    els.spotlightDpmValue.textContent = job.dpmBest.toFixed(1);
    els.spotlightDpmBase.textContent = `${job.dpmBase.toFixed(1)}萬`;
    els.spotlightDifficulty.textContent = `${job.difficulty} ★`;
    els.spotlightDpmNote.textContent = job.dpmNote;

    applyDpmVisibility();
  }

  function renderTimeline() {
    const job = getJob(state.selectedJobId);
    const allSteps = getJobSteps(job.id, state.stageMode);
    const isRaidMode = state.stageMode === "raid";

    if (state.stageMode === "blessing") {
      els.sequenceEyebrow.textContent = "MULTI-CHAR BUFF PRIORITY";
      els.sequenceHeading.textContent = `${job.name} — 所需 BUFF 機培養順位`;
    } else {
      els.sequenceEyebrow.textContent = "全新技能改動 · RAID SYNERGY";
      els.sequenceHeading.textContent = `${job.name} — 突襲增傷輔助需求`;
    }

    // Priest cornerstone banner visibility
    const showCornerstone =
      state.stageMode === "blessing" && state.pinPriest && job.id !== "bishop";
    els.cornerstoneBanner.classList.toggle("hidden", !showCornerstone);
    els.pinPriestCheckbox.checked = state.pinPriest;

    const visibleCount =
      state.revealLimit === null ? allSteps.length : Math.min(state.revealLimit, allSteps.length);
    const visibleSteps = allSteps.slice(0, visibleCount);

    if (allSteps.length === 0) {
      els.timelineTrack.innerHTML = `<div class="timeline-empty-placeholder">目前沒有排入任何輔助技，請從下方元件庫點擊加入。</div>`;
    } else if (visibleSteps.length === 0) {
      els.timelineTrack.innerHTML = `
        <div class="timeline-empty-placeholder">
          逐步講解已就緒（共 ${allSteps.length} 個順位）— 請按 <kbd>Space</kbd> 或 <kbd>→</kbd> 依序亮出！
        </div>
      `;
    } else {
      els.timelineTrack.innerHTML = visibleSteps
        .map((step, idx) => {
          const isCombo = step.skillIds.length > 1;
          const chipsHTML = step.skillIds
            .map((sid) => {
              const sk = DATA.SKILLS[sid];
              if (!sk) return "";
              const iconSrc = getSkillIcon(sid);
              const subImg = sk.secondaryIcon
                ? `<img src="${sk.secondaryIcon}" alt="" class="sub-mini skill-pixel-icon" />`
                : "";
              const lvBadge = isRaidMode
                ? ""
                : `<span class="chip-lv">${escapeHTML(sk.levelReq)}</span>`;
              return `
                <div class="step-skill-chip" data-skill-click="${sid}" title="點擊查看詳細技能圖卡">
                  <div class="chip-icon-box">
                    <img src="${iconSrc}" alt="${escapeHTML(sk.name)}" class="skill-pixel-icon" />
                    ${subImg}
                  </div>
                  <div class="chip-meta">
                    <div class="chip-name">${escapeHTML(sk.shortName)}</div>
                    <div class="chip-sub">
                      ${lvBadge}
                      <span>${escapeHTML(sk.effectShort)}</span>
                    </div>
                  </div>
                  <button class="chip-del" data-del-skill="${sid}" data-step-idx="${idx}" title="移除此技能">✕</button>
                </div>
              `;
            })
            .join("");

          const noteHTML = step.note
            ? `<div class="step-note">${escapeHTML(step.note)}</div>`
            : "";

          const arrowHTML = idx > 0 ? `<span class="step-arrow" aria-hidden="true">→</span>` : "";

          return `
            <div class="step-wrapper">
              ${arrowHTML}
              <div class="step-card ${isCombo ? "is-combo" : ""}" draggable="true" data-step-idx="${idx}">
                <div class="step-head">
                  <span class="step-badge">STEP ${idx + 1}${isCombo ? " · 並排" : ""}</span>
                  <button class="step-remove-btn" data-remove-step="${idx}" title="移除整格">✕</button>
                </div>
                <div class="step-skills-list">${chipsHTML}</div>
                ${noteHTML}
              </div>
            </div>
          `;
        })
        .join("");
    }

    // Update narration bar
    if (state.revealLimit !== null) {
      if (visibleCount === 0) {
        els.narrationText.textContent = `【逐步講解預備】${job.name}（${
          (job.selfTags || [])[0] || "準備介紹"
        }）— 按 Space 揭曉第 1 順位`;
      } else {
        const lastStep = visibleSteps[visibleSteps.length - 1];
        const names = lastStep.skillIds
          .map((id) => {
            const sk = DATA.SKILLS[id];
            if (!sk) return id;
            return isRaidMode ? sk.shortName : `${sk.shortName}(${sk.levelReq})`;
          })
          .join(" ＋ ");
        const tail = visibleCount >= allSteps.length ? "（已全部展開）" : `（進度 ${visibleCount}/${allSteps.length}）`;
        els.narrationText.textContent = `第 ${visibleCount} 順位：${names}${
          lastStep.note ? ` — ${lastStep.note}` : ""
        } ${tail}`;
      }
    } else {
      els.narrationText.textContent = `${job.name}｜共 ${allSteps.length} 步順位。點擊技能卡可開特寫，或按「▶ 逐步講解」搭配 Space 鍵錄影。`;
    }
  }

  function renderDock() {
    const steps = getJobSteps(state.selectedJobId, state.stageMode);
    const activeSkillIds = new Set(steps.flatMap((s) => s.skillIds));
    const hideLevel = state.stageMode === "raid" || state.dockCat === "raid_dmg";

    let skillList = [];
    if (state.dockCat === "script") {
      skillList = DATA.SCRIPT_CORE_ORDER.map((id) => DATA.SKILLS[id]).filter(Boolean);
    } else {
      skillList = Object.values(DATA.SKILLS).filter((sk) => sk.category === state.dockCat);
    }

    els.dockGrid.innerHTML = skillList
      .map((sk) => {
        const inTimeline = activeSkillIds.has(sk.id) ? "in-timeline" : "";
        const subText = hideLevel
          ? escapeHTML(sk.effectShort)
          : `${escapeHTML(sk.levelReq)} · ${escapeHTML(sk.effectShort)}`;
        return `
          <div class="dock-item ${inTimeline}" draggable="true" data-dock-skill="${sk.id}" title="點擊加入最後一格，或拖曳到上方時間軸">
            <img src="${getSkillIcon(sk.id)}" alt="${escapeHTML(sk.shortName)}" class="dock-icon skill-pixel-icon" />
            <div>
              <div class="dock-name">${escapeHTML(sk.shortName)}</div>
              <div class="dock-sub">${subText}</div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function populateCustomIconSelect() {
    els.customIconTarget.innerHTML = Object.values(DATA.SKILLS)
      .map((sk) => `<option value="${sk.id}">${escapeHTML(sk.shortName)} (${sk.levelReq})</option>`)
      .join("");
  }

  function renderStageAll() {
    renderJobStrip();
    renderJobSpotlight();
    renderTimeline();
    renderDock();
  }

  // ==================== Rendering: View 2 (Matrix) ====================
  function renderMatrix() {
    const jobs = getFilteredJobs(state.matrixFaction);
    const cols =
      state.matrixMode === "raid" ? DATA.RAID_MATRIX_COLUMNS : DATA.BLESSING_MATRIX_COLUMNS;
    const activeSkill = state.matrixLockedSkill || state.matrixHoverSkill;

    // Count coverage per column
    const counts = {};
    cols.forEach((cid) => {
      counts[cid] = jobs.filter((j) =>
        state.matrixMode === "raid" ? j.raidMatrix[cid] : j.blessingMatrix[cid]
      ).length;
    });

    // Update resonance banner
    if (activeSkill && DATA.SKILLS[activeSkill]) {
      const sk = DATA.SKILLS[activeSkill];
      const cnt = counts[activeSkill] || 0;
      const pct = jobs.length ? Math.round((cnt / jobs.length) * 100) : 0;
      els.resonanceText.textContent = `${sk.name}（${sk.levelReq}）：${cnt} / ${jobs.length} 職業需要（${pct}% 覆蓋率）— ${sk.effectShort}`;
    } else {
      els.resonanceText.textContent = "點擊或滑過上方任一技能欄位，立即高亮顯示需要該技能的所有職業！";
    }

    const maxDpm = Math.max(...jobs.map((j) => j.dpmBest), 1750);

    const headerCols = cols
      .map((cid) => {
        const sk = DATA.SKILLS[cid];
        const isActive = activeSkill === cid ? "active" : "";
        return `
          <th class="matrix-th-skill ${isActive}" data-matrix-skill="${cid}">
            <div class="th-skill-inner">
              <img src="${getSkillIcon(cid)}" alt="${escapeHTML(sk.shortName)}" class="th-skill-icon skill-pixel-icon" />
              <span>${escapeHTML(sk.shortName)}</span>
              <span class="th-count-pill">${counts[cid]}/${jobs.length}</span>
            </div>
          </th>
        `;
      })
      .join("");

    const dpmHeader = state.matrixMode === "raid" ? `<th>全新技能改動 單體 DPM (萬)</th>` : "";

    const rowsHTML = jobs
      .map((job) => {
        const matrixMap = state.matrixMode === "raid" ? job.raidMatrix : job.blessingMatrix;
        let rowCls = "matrix-row";
        if (activeSkill) {
          rowCls += matrixMap[activeSkill] ? " highlighted" : " dimmed";
        }
        const cells = cols
          .map((cid) => {
            const yes = !!matrixMap[cid];
            return `<td><span class="matrix-check ${yes ? "yes" : "no"}">${yes ? "✓" : "—"}</span></td>`;
          })
          .join("");

        const dpmCell =
          state.matrixMode === "raid"
            ? `<td>
                <div class="dpm-bar-wrap">
                  <div class="dpm-bar-num">${job.dpmBest.toFixed(1)} 萬</div>
                  <div class="dpm-bar-track">
                    <div class="dpm-bar-fill" style="width:${Math.round((job.dpmBest / maxDpm) * 100)}%"></div>
                  </div>
                </div>
              </td>`
            : "";

        return `
          <tr class="${rowCls}">
            <td>
              <div class="matrix-job-cell" data-jump-job="${job.id}" title="點擊跳轉到此職業講解舞台">
                <span class="job-face-ring">
                  <img src="${job.faceImg}" alt="${escapeHTML(job.name)}" />
                </span>
                <div>
                  <div style="font-weight:800;font-size:13.5px;">${escapeHTML(job.name)}</div>
                  <div style="font-size:11px;color:var(--text-muted);">${escapeHTML(job.factionLabel)} · ${escapeHTML(job.archetype)}</div>
                </div>
              </div>
            </td>
            ${cells}
            ${dpmCell}
          </tr>
        `;
      })
      .join("");

    els.matrixTable.innerHTML = `
      <thead>
        <tr>
          <th style="text-align:left;padding-left:14px;">職業（點擊前往舞台）</th>
          ${headerCols}
          ${dpmHeader}
        </tr>
      </thead>
      <tbody>${rowsHTML}</tbody>
    `;
  }

  // ==================== Rendering: View 3 (Codex) ====================
  function renderCodex() {
    const list =
      state.codexFilter === "script"
        ? DATA.SCRIPT_CORE_ORDER.map((id) => DATA.SKILLS[id]).filter(Boolean)
        : Object.values(DATA.SKILLS);

    els.codexGrid.innerHTML = list
      .map((sk) => {
        const provider = getJob(sk.providerJobId);
        const subImg = sk.secondaryIcon
          ? `<img src="${sk.secondaryIcon}" alt="" class="sub-mini skill-pixel-icon" />`
          : "";
        return `
          <article class="codex-card glass-panel" data-skill-click="${sk.id}">
            <div class="codex-card-top">
              <div class="codex-icon-frame">
                <img src="${getSkillIcon(sk.id)}" alt="${escapeHTML(sk.name)}" class="skill-pixel-icon" />
                ${subImg}
              </div>
              <div>
                <div class="codex-meta-row">
                  <span class="level-pill">${escapeHTML(sk.levelReq)}</span>
                  <span class="provider-pill">
                    <img src="${provider.faceImg}" alt="" />
                    <span>${escapeHTML(sk.providerLabel)}</span>
                  </span>
                </div>
                <h3 class="codex-title">${escapeHTML(sk.name)}</h3>
              </div>
            </div>
            <div class="codex-effect">${escapeHTML(sk.effectShort)}</div>
            <p class="codex-detail">${escapeHTML(sk.effectDetail)}</p>
          </article>
        `;
      })
      .join("");
  }

  // ==================== Rendering: View 4 (Buff Mules) ====================
  function getMule(muleId) {
    const list = DATA.BUFF_MULES || [];
    return list.find((m) => m.id === muleId) || list[0];
  }

  function renderMules() {
    const list = DATA.BUFF_MULES || [];
    if (!list.length) return;
    const activeMule = getMule(state.selectedMuleId);
    state.selectedMuleId = activeMule.id;

    const activeJob = getJob(activeMule.jobId);
    document.documentElement.style.setProperty("--job-accent", activeJob.accent);

    els.muleStrip.innerHTML = list
      .map((mule) => {
        const job = getJob(mule.jobId);
        const isActive = mule.id === activeMule.id ? "active" : "";
        return `
          <button class="job-pill ${isActive}" data-mule-id="${mule.id}" style="--job-accent:${job.accent}">
            <span class="job-face-ring">
              <img src="${job.faceImg}" alt="${escapeHTML(mule.jobTitle)}" loading="lazy" />
            </span>
            <span class="mule-pill-lv">${escapeHTML(mule.targetLevel)}</span>
            <span class="mule-pill-label">${escapeHTML(mule.title)}</span>
          </button>
        `;
      })
      .join("");

    els.mulePriorityTag.textContent = activeMule.priorityTag;
    els.muleTargetLevel.textContent = activeMule.targetLevel;
    els.muleStandImg.src = activeJob.standImg;
    els.muleStandImg.alt = activeMule.jobTitle;
    els.muleJobTitle.textContent = activeMule.jobTitle;
    els.muleTitle.textContent = activeMule.title;

    els.muleProvidedSkills.innerHTML = activeMule.skillIds
      .map((sid) => {
        const sk = DATA.SKILLS[sid];
        if (!sk) return "";
        return `
          <button class="mule-skill-pill" data-skill-click="${sid}">
            <img src="${getSkillIcon(sid)}" alt="${escapeHTML(sk.name)}" class="skill-pixel-icon" />
            <div>
              <div class="mule-skill-pill-name">${escapeHTML(sk.name)}</div>
              <div class="mule-skill-pill-eff">${escapeHTML(sk.effectShort)}</div>
            </div>
          </button>
        `;
      })
      .join("");

    els.muleAdvancement.innerHTML = activeMule.advancementPath
      .map((node, idx) => {
        const isFinal = idx === activeMule.advancementPath.length - 1;
        const arrow = idx > 0 ? `<span class="step-arrow" aria-hidden="true">→</span>` : "";
        return `
          ${arrow}
          <div class="mule-adv-node ${isFinal ? "final" : ""}">
            <span class="mule-adv-stage">${escapeHTML(node.stage)}</span>
            <span class="mule-adv-name">${escapeHTML(node.name)}</span>
            <span class="mule-adv-lv">${escapeHTML(node.level)}</span>
          </div>
        `;
      })
      .join("");

    els.muleStatBuild.innerHTML = (activeMule.statBuild || [])
      .map((line) => `<li>${escapeHTML(line)}</li>`)
      .join("");

    els.muleSkillBuild.innerHTML = activeMule.skillBuild
      .map((line) => `<li>${escapeHTML(line)}</li>`)
      .join("");

    if (activeMule.equipGuide) {
      els.muleEquipGuide.style.display = "";
      els.muleEquipGuide.textContent = `🎒 裝備推薦：${activeMule.equipGuide}`;
    } else {
      els.muleEquipGuide.style.display = "none";
      els.muleEquipGuide.textContent = "";
    }

    els.muleLeveling.innerHTML = activeMule.levelingGuide
      .map(
        (step) => `
        <div class="mule-level-card">
          <span class="mule-level-range">${escapeHTML(step.range)}</span>
          <div class="mule-level-spots">${escapeHTML(step.spots)}</div>
          <div class="mule-level-tip">${escapeHTML(step.tip)}</div>
        </div>
      `
      )
      .join("");

    els.muleProTip.textContent = `💡 養成小撇步：${activeMule.proTip}`;
  }

  function stepMule(dir) {
    const list = DATA.BUFF_MULES || [];
    if (!list.length) return;
    const idx = list.findIndex((m) => m.id === state.selectedMuleId);
    const nextIdx = ((idx === -1 ? 0 : idx) + dir + list.length) % list.length;
    state.selectedMuleId = list[nextIdx].id;
    renderMules();
  }

  // ==================== Rendering: View 5 (Packages) ====================
  function renderPackageCardHTML(pkg) {
    const formattedPrice = Number(pkg.priceWC).toLocaleString("en-US");
    const itemsHTML = (pkg.items || [])
      .map((item) => `<li>${escapeHTML(item)}</li>`)
      .join("");

    const totalHTML = pkg.totalHighlight
      ? `<div class="pkg-total-banner">${escapeHTML(pkg.totalHighlight)}</div>`
      : "";

    let milestonesHTML = "";
    if (pkg.hasMilestones && Array.isArray(pkg.milestones) && pkg.milestones.length) {
      const rows = pkg.milestones
        .map(
          (m) => `
          <div class="pkg-milestone-row">
            <div class="pkg-milestone-head">
              <span class="pkg-milestone-box">${escapeHTML(m.boxName)}</span>
              <span class="pkg-milestone-cond">${escapeHTML(m.unlockCond)}</span>
            </div>
            <ul class="pkg-items-list">
              ${m.items.map((it) => `<li>${escapeHTML(it)}</li>`).join("")}
            </ul>
          </div>
        `
        )
        .join("");

      milestonesHTML = `
        <details class="pkg-milestones-details" open>
          <summary>📦 各等級達成箱內容物明細（點擊展開 / 收合）</summary>
          <div class="pkg-milestone-list">${rows}</div>
        </details>
      `;
    }

    return `
      <article class="pkg-card glass-panel ${pkg.hasMilestones ? "has-milestones" : ""}">
        <div class="pkg-card-head">
          <div>
            <div class="pkg-badges">
              <span class="pkg-badge tag-gold">${escapeHTML(pkg.tag)}</span>
              <span class="pkg-badge tag-lv">${escapeHTML(pkg.levelLimit)}</span>
              <span class="pkg-badge">限購 ${pkg.buyLimit} 次</span>
              ${pkg.isNew ? '<span class="pkg-badge tag-new">12/15 新增</span>' : ""}
            </div>
            <h3 class="pkg-title">${escapeHTML(pkg.name)}</h3>
          </div>
          <div class="pkg-price">${formattedPrice} <small>WC</small></div>
        </div>

        <div>
          <div class="pkg-sub-label">購買立即獲得內容物</div>
          <ul class="pkg-items-list">${itemsHTML}</ul>
        </div>

        ${pkg.salePeriod ? `<div class="pkg-period">⏱ 販售期間：${escapeHTML(pkg.salePeriod)}</div>` : ""}
        ${totalHTML}
        ${milestonesHTML}

        <div class="pkg-summary-bar">
          <span>💡 ${escapeHTML(pkg.summary)}</span>
          <span class="pkg-remark-pill">不可交易</span>
        </div>
        ${pkg.source ? `<div class="pkg-source">資料：<a href="${escapeHTML(pkg.source.url)}" target="_blank" rel="noopener">${escapeHTML(pkg.source.label)}</a>（官方公告）</div>` : ""}
      </article>
    `;
  }

  function renderPackages() {
    const all = DATA.RECOMMENDED_PACKAGES || [];
    const filtered =
      state.packageFilter === "all"
        ? all
        : all.filter((p) => p.levelGroup === state.packageFilter);

    const compact = filtered.filter((p) => !p.hasMilestones);
    const milestones = filtered.filter((p) => p.hasMilestones);

    els.packagesCompactWrap.classList.toggle("hidden", compact.length === 0);
    els.packagesMilestoneWrap.classList.toggle("hidden", milestones.length === 0);

    els.packagesCompactGrid.innerHTML = compact.map(renderPackageCardHTML).join("");
    els.packagesMilestoneGrid.innerHTML = milestones.map(renderPackageCardHTML).join("");
  }

  // ==================== Rendering: View 7 (Party Quests) ====================
  function getPqMultInfo(pq, mult) {
    if (mult === "1x") {
      return {
        exp: pq.exp1x,
        per10mText: pq.per10m1xText,
        per10mNote: pq.per10m1xNote,
        min: pq.per10m1xMin,
        max: pq.per10m1xMax,
        multLabel: "平時 1倍",
      };
    }
    if (mult === "4x") {
      return {
        exp: pq.exp4x,
        per10mText: pq.per10m4xText,
        per10mNote: pq.per10m4xNote,
        min: pq.per10m4xMin,
        max: pq.per10m4xMax,
        multLabel: "4倍活動",
      };
    }
    return {
      exp: pq.exp3x,
      per10mText: pq.per10m3xText,
      per10mNote: pq.per10m3xNote,
      min: pq.per10m3xMin,
      max: pq.per10m3xMax,
      multLabel: "3倍活動",
    };
  }

  function getPqPaceVal(info, pace) {
    return pace === "casual" ? info.min : info.max;
  }

  function formatExp(num) {
    return Number(num || 0).toLocaleString("en-US");
  }

  function renderPq() {
    const all = DATA.PARTY_QUESTS || [];
    const mult = state.pqMult;
    const pace = state.pqPace;
    const lv = typeof state.pqLevel === "number" && !Number.isNaN(state.pqLevel) ? state.pqLevel : null;
    const hasLevel = lv !== null && lv >= 1 && lv <= 250;

    const list =
      hasLevel || state.pqTier === "all"
        ? all
        : all.filter((pq) => pq.tier === state.pqTier);

    const enriched = list.map((pq) => {
      const info = getPqMultInfo(pq, mult);
      const paceVal = getPqPaceVal(info, pace);
      const isMatch = hasLevel ? lv >= pq.minLv && lv <= pq.maxLv : false;
      return { pq, info, paceVal, isMatch };
    });

    const candidates = hasLevel ? enriched.filter((item) => item.isMatch) : enriched;
    let bestId = null;
    let bestItem = null;
    candidates.forEach((item) => {
      if (!bestItem || item.paceVal > bestItem.paceVal) {
        bestItem = item;
        bestId = item.pq.id;
      }
    });

    // Update level recommendation banner
    if (hasLevel) {
      els.pqMatchBanner.classList.remove("hidden");
      if (candidates.length > 0 && bestItem) {
        const noteText = bestItem.info.per10mNote ? `（${bestItem.info.per10mNote}）` : "";
        els.pqMatchBanner.innerHTML = `
          <span class="pq-match-pill">Lv.${lv} 推薦</span>
          <span>可進場 <strong>${candidates.length}</strong> 個組隊任務 ｜ 目前設定下每 10 分鐘效率最高：<strong>${escapeHTML(
            bestItem.pq.name
          )}</strong>（${escapeHTML(bestItem.info.per10mText)}${escapeHTML(noteText)}）</span>
        `;
      } else {
        els.pqMatchBanner.innerHTML = `
          <span class="pq-match-pill warn">Lv.${lv} 尚無對應 PQ</span>
          <span>目前列表對應等級為 <strong>10 等以上</strong>，建議先練至 10 等前往「月妙的年糕」或點擊上方「全部 (9)」檢視。</span>
        `;
      }
    } else {
      els.pqMatchBanner.classList.add("hidden");
      els.pqMatchBanner.innerHTML = "";
    }

    const multText = mult === "1x" ? "平時 1倍" : mult === "4x" ? "4倍活動" : "3倍活動";
    const paceText = pace === "casual" ? "一般路人團" : "熟練速刷團";
    els.pqChartSub.textContent = `基準：${multText} · ${paceText}（點擊長條跳轉下方詳情）`;

    // Chart bars sorted by paceVal descending
    const sortedForChart = [...enriched].sort((a, b) => b.paceVal - a.paceVal);
    const maxVal = Math.max(...sortedForChart.map((x) => x.paceVal), 1);

    els.pqBarList.innerHTML = sortedForChart
      .map(({ pq, info, paceVal, isMatch }) => {
        const pct = Math.max(4, Math.round((paceVal / maxVal) * 100));
        const isBest = pq.id === bestId;
        const rowCls = [
          "pq-bar-row",
          isMatch ? "is-match" : "",
          isBest ? "is-best" : "",
          hasLevel && !isMatch ? "is-dimmed" : "",
        ]
          .filter(Boolean)
          .join(" ");
        const timeStr = pace === "casual" ? pq.casualTime : pq.fastTime;
        const noteStr = info.per10mNote ? `（${info.per10mNote}）` : "";
        const bestBadge = isBest ? `<span class="pq-best-badge">★ 效率最高</span>` : "";

        return `
          <button type="button" class="${rowCls}" data-pq-jump="${pq.id}" style="--pq-accent:${pq.accent}">
            <div class="pq-bar-meta">
              <div class="pq-bar-title-row">
                <span class="pq-bar-name">${escapeHTML(pq.name)}</span>
                <span class="pq-bar-lv">${escapeHTML(pq.levelLabel)}</span>
                ${bestBadge}
              </div>
              <div class="pq-bar-sub">${escapeHTML(pq.location)} · ${paceText} ${escapeHTML(timeStr)}</div>
            </div>
            <div class="pq-bar-track">
              <div class="pq-bar-fill" style="width:${pct}%"></div>
            </div>
            <div class="pq-bar-val">
              <strong>${escapeHTML(info.per10mText)}</strong>
              ${noteStr ? `<span>${escapeHTML(noteStr)}</span>` : ""}
            </div>
          </button>
        `;
      })
      .join("");

    // Toggle layout visibility
    const isCompact = state.pqLayout === "compact";
    const isCards = state.pqLayout === "cards";
    const isTable = state.pqLayout === "table";

    els.pqChartCard.classList.toggle("hidden", isCompact);
    els.pqTableWrap.classList.toggle("hidden", !isTable);
    els.pqCompactWrap.classList.toggle("hidden", !isCompact);
    els.pqCardsGrid.classList.toggle("hidden", !isCards);
    els.pqExpandAllBtn.classList.toggle("hidden", !isCompact);

    const allExpanded = enriched.length > 0 && enriched.every(({ pq }) => state.pqExpandedIds.has(pq.id));
    els.pqExpandAllBtn.textContent = allExpanded ? "收合全部拆解" : "展開全部拆解";

    // Table view
    els.pqTableWrap.innerHTML = `
      <table class="pq-table">
        <thead>
          <tr>
            <th>組隊任務 (PQ) / 等級</th>
            <th>單場經驗（${multText}）</th>
            <th>單場耗時（${paceText}）</th>
            <th>每 10 分鐘總經驗</th>
            <th>繁中服關卡經驗拆解（平時 1 倍基準）</th>
            <th>實戰重點與關鍵獎勵</th>
          </tr>
        </thead>
        <tbody>
          ${enriched
            .map(({ pq, info, isMatch }) => {
              const isBest = pq.id === bestId;
              const trCls = [
                isMatch ? "is-match" : "",
                isBest ? "is-best" : "",
                hasLevel && !isMatch ? "is-dimmed" : "",
              ]
                .filter(Boolean)
                .join(" ");
              const mainTime = pace === "casual" ? pq.casualTime : pq.fastTime;
              const altPaceLabel = pace === "casual" ? "速刷團" : "路人團";
              const altTime = pace === "casual" ? pq.fastTime : pq.casualTime;
              const rewardTags = (pq.rewards || [])
                .map((r) => `<span class="pq-reward-pill">${escapeHTML(r)}</span>`)
                .join("");

              return `
                <tr class="${trCls}" data-pq-id="${pq.id}">
                  <td>
                    <div class="pq-cell-name">
                      <span class="pq-color-dot" style="background:${pq.accent}"></span>
                      <strong>${escapeHTML(pq.name)}</strong>
                      ${isBest ? `<span class="pq-best-badge">★ 效率最高</span>` : ""}
                    </div>
                    <div class="pq-cell-sub">
                      <span class="pq-lv-chip">${escapeHTML(pq.levelLabel)}</span>
                      <span>${escapeHTML(pq.location)}</span>
                    </div>
                  </td>
                  <td>
                    <div class="pq-exp-main">${formatExp(info.exp)}</div>
                    <div class="pq-exp-sub">
                      1x ${formatExp(pq.exp1x)} · 3x ${formatExp(pq.exp3x)} · 4x ${formatExp(pq.exp4x)}
                    </div>
                  </td>
                  <td>
                    <div class="pq-time-main">${escapeHTML(mainTime)}</div>
                    <div class="pq-time-sub">${altPaceLabel}：${escapeHTML(altTime)}</div>
                  </td>
                  <td>
                    <div class="pq-rate-main">${escapeHTML(info.per10mText)}</div>
                    ${info.per10mNote ? `<div class="pq-rate-note">${escapeHTML(info.per10mNote)}</div>` : ""}
                    <div class="pq-rate-sub">3倍：${escapeHTML(pq.per10m3xText)}<br/>4倍：${escapeHTML(
                pq.per10m4xText
              )}</div>
                  </td>
                  <td>
                    <div class="pq-breakdown-text">${escapeHTML(pq.breakdown)}</div>
                  </td>
                  <td>
                    <div class="pq-reward-row">${rewardTags}</div>
                    <div class="pq-note-text">${escapeHTML(pq.note)}</div>
                  </td>
                </tr>
              `;
            })
            .join("")}
        </tbody>
      </table>
    `;

    // Compact Screenshot Overview Table (Plan C)
    const c1x = mult === "1x" ? "pq-col-active" : "";
    const c3x = mult === "3x" ? "pq-col-active" : "";
    const c4x = mult === "4x" ? "pq-col-active" : "";
    const pCas = pace === "casual" ? "pq-col-active-pace" : "";
    const pFast = pace === "fast" ? "pq-col-active-pace" : "";

    els.pqCompactWrap.innerHTML = `
      <table class="pq-compact-table">
        <thead>
          <tr>
            <th>組隊任務 (PQ)</th>
            <th>推薦等級</th>
            <th class="${c1x}">平時 1倍</th>
            <th class="${c3x}">3倍活動</th>
            <th class="${c4x}">4倍活動</th>
            <th class="${pCas}">路人團耗時</th>
            <th class="${pFast}">速刷團耗時</th>
            <th class="${c3x}">3倍 / 10分鐘</th>
            <th class="${c4x}">4倍 / 10分鐘</th>
            <th>詳情</th>
          </tr>
        </thead>
        <tbody>
          ${enriched
            .map(({ pq, isMatch }) => {
              const isBest = pq.id === bestId;
              const isExpanded = state.pqExpandedIds.has(pq.id);
              const rowCls = [
                "pq-compact-row",
                isMatch ? "is-match" : "",
                isBest ? "is-best" : "",
                isExpanded ? "is-expanded" : "",
                hasLevel && !isMatch ? "is-dimmed" : "",
              ]
                .filter(Boolean)
                .join(" ");
              const rewardTags = (pq.rewards || [])
                .map((r) => `<span class="pq-reward-pill">${escapeHTML(r)}</span>`)
                .join("");

              return `
                <tr class="${rowCls}" data-pq-toggle="${pq.id}" data-pq-id="${pq.id}" title="點擊展開/收合關卡拆解與實戰備註">
                  <td>
                    <div class="pq-compact-name">
                      <span class="pq-color-dot" style="background:${pq.accent}"></span>
                      <strong>${escapeHTML(pq.name)}</strong>
                      ${isBest ? `<span class="pq-best-badge">★ 效率最高</span>` : ""}
                    </div>
                    <div class="pq-compact-loc">${escapeHTML(pq.location)}</div>
                  </td>
                  <td><span class="pq-lv-chip">${escapeHTML(pq.levelLabel)}</span></td>
                  <td class="pq-num ${c1x}">${formatExp(pq.exp1x)}</td>
                  <td class="pq-num ${c3x}">${formatExp(pq.exp3x)}</td>
                  <td class="pq-num ${c4x}">${formatExp(pq.exp4x)}</td>
                  <td class="${pCas}">${escapeHTML(pq.casualTime)}</td>
                  <td class="${pFast}">${escapeHTML(pq.fastTime)}</td>
                  <td class="${c3x}">
                    <div class="pq-compact-rate">${escapeHTML(pq.per10m3xText)}</div>
                    ${pq.per10m3xNote ? `<div class="pq-compact-subnote">(${escapeHTML(pq.per10m3xNote)})</div>` : ""}
                  </td>
                  <td class="${c4x}">
                    <div class="pq-compact-rate">${escapeHTML(pq.per10m4xText)}</div>
                    ${pq.per10m4xNote ? `<div class="pq-compact-subnote">(${escapeHTML(pq.per10m4xNote)})</div>` : ""}
                  </td>
                  <td class="pq-chevron-cell">
                    <span class="pq-chevron">${isExpanded ? "▴" : "▾"}</span>
                  </td>
                </tr>
                ${
                  isExpanded
                    ? `
                  <tr class="pq-expand-row">
                    <td colspan="10">
                      <div class="pq-expand-grid">
                        <div class="pq-expand-col">
                          <span class="pq-box-label">繁中服關卡經驗拆解（平時 1 倍基準）</span>
                          <p>${escapeHTML(pq.breakdown)}</p>
                          ${pq.per10m3xNote ? `<div class="pq-expand-extra">註：${escapeHTML(pq.per10m3xNote)}</div>` : ""}
                        </div>
                        <div class="pq-expand-col">
                          <span class="pq-box-label">實戰重點與關鍵獎勵</span>
                          <div class="pq-reward-row">${rewardTags}</div>
                          <p>${escapeHTML(pq.note)}</p>
                        </div>
                      </div>
                    </td>
                  </tr>
                `
                    : ""
                }
              `;
            })
            .join("")}
        </tbody>
      </table>
    `;

    // Cards view
    els.pqCardsGrid.innerHTML = enriched
      .map(({ pq, info, isMatch }) => {
        const isBest = pq.id === bestId;
        const cardCls = [
          "pq-card",
          isMatch ? "is-match" : "",
          isBest ? "is-best" : "",
          hasLevel && !isMatch ? "is-dimmed" : "",
        ]
          .filter(Boolean)
          .join(" ");
        const mainTime = pace === "casual" ? pq.casualTime : pq.fastTime;
        const rewardTags = (pq.rewards || [])
          .map((r) => `<span class="pq-reward-pill">${escapeHTML(r)}</span>`)
          .join("");

        return `
          <article class="${cardCls}" data-pq-id="${pq.id}" style="--pq-accent:${pq.accent}">
            <div class="pq-card-head">
              <div>
                <div class="pq-card-title-row">
                  <span class="pq-color-dot" style="background:${pq.accent}"></span>
                  <h4>${escapeHTML(pq.name)}</h4>
                  ${isBest ? `<span class="pq-best-badge">★ 效率最高</span>` : ""}
                </div>
                <div class="pq-card-loc">${escapeHTML(pq.location)}</div>
              </div>
              <span class="pq-lv-chip">${escapeHTML(pq.levelLabel)}</span>
            </div>

            <div class="pq-card-stats">
              <div class="pq-stat-box">
                <span>單場經驗 (${multText})</span>
                <strong>${formatExp(info.exp)}</strong>
                <small>1x ${formatExp(pq.exp1x)} / 3x ${formatExp(pq.exp3x)} / 4x ${formatExp(pq.exp4x)}</small>
              </div>
              <div class="pq-stat-box highlight">
                <span>每 10 分鐘總經驗</span>
                <strong>${escapeHTML(info.per10mText)}</strong>
                <small>${info.per10mNote ? escapeHTML(info.per10mNote) : `${paceText} ${escapeHTML(mainTime)}`}</small>
              </div>
              <div class="pq-stat-box">
                <span>單場耗時參考</span>
                <strong>${escapeHTML(mainTime)}</strong>
                <small>路人 ${escapeHTML(pq.casualTime)} · 速刷 ${escapeHTML(pq.fastTime)}</small>
              </div>
            </div>

            <div class="pq-breakdown-box">
              <span class="pq-box-label">繁中服關卡經驗拆解（平時 1 倍基準）</span>
              <p>${escapeHTML(pq.breakdown)}</p>
            </div>

            <div class="pq-card-footer">
              <div class="pq-reward-row">${rewardTags}</div>
              <p class="pq-note-text">${escapeHTML(pq.note)}</p>
            </div>
          </article>
        `;
      })
      .join("");
  }

  // ==================== Skill Spotlight Modal ====================
  function openSkillModal(skillId) {
    const sk = DATA.SKILLS[skillId];
    if (!sk) return;
    state.modalSkillId = skillId;

    const provider = getJob(sk.providerJobId);
    els.modalSkillIcon.src = getSkillIcon(skillId);
    els.modalSkillIcon.alt = sk.name;

    if (sk.secondaryIcon) {
      els.modalSkillSubIcon.src = sk.secondaryIcon;
      els.modalSkillSubIcon.classList.remove("hidden");
    } else {
      els.modalSkillSubIcon.classList.add("hidden");
    }

    els.modalLevelReq.textContent = sk.levelReq;
    els.modalProviderFace.src = provider.faceImg;
    els.modalProviderLabel.textContent = sk.providerLabel;
    els.modalSkillName.textContent = sk.name;
    els.modalEffectShort.textContent = sk.effectShort;
    els.modalEffectDetail.textContent = sk.effectDetail;
    els.modalNotes.textContent = sk.notes;

    // Matching jobs
    const matchingJobs = DATA.JOBS.filter((job) => {
      const inBlessing = job.blessingOrder.some((s) => s.skillIds.includes(skillId));
      const inRaid = job.raidOrder.some((s) => s.skillIds.includes(skillId));
      return inBlessing || inRaid || ((skillId === "holy_symbol" || skillId === "bless") && job.id !== "bishop");
    });

    els.modalJobsRow.innerHTML = matchingJobs.length
      ? matchingJobs
          .map(
            (j) => `
            <span class="modal-job-chip">
              <img src="${j.faceImg}" alt="" />
              <span>${escapeHTML(j.name)}</span>
            </span>`
          )
          .join("")
      : `<span class="modal-job-chip">泛用 / 特定突襲隊伍配置</span>`;

    els.skillModal.classList.add("open");
    els.skillModal.setAttribute("aria-hidden", "false");
  }

  function closeSkillModal() {
    state.modalSkillId = null;
    els.skillModal.classList.remove("open");
    els.skillModal.setAttribute("aria-hidden", "true");
  }

  function stepModalSkill(dir) {
    if (!state.modalSkillId) return;
    const pool =
      state.codexFilter === "script" && DATA.SCRIPT_CORE_ORDER.includes(state.modalSkillId)
        ? DATA.SCRIPT_CORE_ORDER
        : Object.keys(DATA.SKILLS);
    const idx = pool.indexOf(state.modalSkillId);
    if (idx === -1) return;
    const nextIdx = (idx + dir + pool.length) % pool.length;
    openSkillModal(pool[nextIdx]);
  }

  // ==================== Promo Overlay ====================
  function initPromo() {
    els.promoCreator.textContent = DATA.BRAND.creator;
    els.promoCodeText.textContent = DATA.BRAND.promoCode;
    els.promoDesc.textContent = DATA.BRAND.promoDesc;
    if (DATA.BRAND.version) {
      if (els.brandVersionBadge) els.brandVersionBadge.textContent = DATA.BRAND.version;
      if (els.footerVersion) els.footerVersion.textContent = DATA.BRAND.version;
    }
    if (DATA.BRAND.updatedAt && els.footerUpdatedAt) {
      els.footerUpdatedAt.textContent = DATA.BRAND.updatedAt;
    }
  }

  function togglePromo(force) {
    const open = typeof force === "boolean" ? force : !els.promoOverlay.classList.contains("open");
    els.promoOverlay.classList.toggle("open", open);
    els.promoOverlay.setAttribute("aria-hidden", open ? "false" : "true");
    if (open) els.copyBadge.textContent = "點擊複製";
  }

  // ==================== Step Reveal Controls ====================
  function startReveal() {
    state.revealLimit = 0;
    renderTimeline();
  }

  function revealNext() {
    const total = getJobSteps(state.selectedJobId, state.stageMode).length;
    if (state.revealLimit === null) {
      state.revealLimit = 1;
    } else if (state.revealLimit < total) {
      state.revealLimit += 1;
    }
    renderTimeline();
  }

  function revealPrev() {
    const total = getJobSteps(state.selectedJobId, state.stageMode).length;
    if (state.revealLimit === null) {
      state.revealLimit = Math.max(0, total - 1);
    } else if (state.revealLimit > 0) {
      state.revealLimit -= 1;
    }
    renderTimeline();
  }

  function revealAll() {
    state.revealLimit = null;
    renderTimeline();
  }

  // ==================== Timeline Editing & Drag-Drop ====================
  function appendSkillToTimeline(skillId) {
    const steps = getJobSteps(state.selectedJobId, state.stageMode);
    steps.push({ skillIds: [skillId], note: "" });
    setJobSteps(state.selectedJobId, state.stageMode, steps);
    state.revealLimit = null;
    renderTimeline();
    renderDock();
  }

  function combineSkillIntoStep(skillId, targetIdx) {
    const steps = getJobSteps(state.selectedJobId, state.stageMode);
    const target = steps[targetIdx];
    if (!target) return;
    if (!target.skillIds.includes(skillId)) {
      target.skillIds.push(skillId);
      setJobSteps(state.selectedJobId, state.stageMode, steps);
    }
    state.revealLimit = null;
    renderTimeline();
    renderDock();
  }

  function reorderSteps(fromIdx, toIdx) {
    if (fromIdx === toIdx) return;
    const steps = getJobSteps(state.selectedJobId, state.stageMode);
    if (fromIdx < 0 || fromIdx >= steps.length || toIdx < 0 || toIdx >= steps.length) return;
    const [moved] = steps.splice(fromIdx, 1);
    steps.splice(toIdx, 0, moved);
    setJobSteps(state.selectedJobId, state.stageMode, steps);
    renderTimeline();
  }

  function removeStep(idx) {
    const steps = getJobSteps(state.selectedJobId, state.stageMode);
    steps.splice(idx, 1);
    setJobSteps(state.selectedJobId, state.stageMode, steps);
    renderTimeline();
    renderDock();
  }

  function removeSkillFromStep(stepIdx, skillId) {
    const steps = getJobSteps(state.selectedJobId, state.stageMode);
    const step = steps[stepIdx];
    if (!step) return;
    step.skillIds = step.skillIds.filter((id) => id !== skillId);
    if (step.skillIds.length === 0) {
      steps.splice(stepIdx, 1);
    }
    setJobSteps(state.selectedJobId, state.stageMode, steps);
    renderTimeline();
    renderDock();
  }

  // ==================== Event Bindings ====================
  function bindEvents() {
    // Top nav tabs
    els.navTabs.forEach((tab) => {
      tab.addEventListener("click", () => switchView(tab.dataset.view));
    });

    // Top utilities
    els.toggleDpmBtn.addEventListener("click", () => {
      state.showDpm = !state.showDpm;
      savePrefs();
      applyDpmVisibility();
    });

    els.themeToggleBtn.addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "daylight" : "dark";
      state.obsIndex = 0;
      savePrefs();
      applyBackgroundMode();
    });

    if (els.settingsBtn) {
      els.settingsBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleSettings();
      });
    }

    if (els.settingsCloseBtn) {
      els.settingsCloseBtn.addEventListener("click", () => toggleSettings(false));
    }

    if (els.obsModeGroup) {
      els.obsModeGroup.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-obs-index]");
        if (!btn) return;
        const idx = Number(btn.dataset.obsIndex);
        if (!OBS_MODES[idx]) return;
        state.obsIndex = idx;
        savePrefs();
        applyBackgroundMode();
      });
    }

    if (els.settingsCleanBtn) {
      els.settingsCleanBtn.addEventListener("click", () => {
        state.recordingMode = !state.recordingMode;
        applyCleanMode();
        toggleSettings(false);
      });
    }

    if (els.settingsDpmBtn) {
      els.settingsDpmBtn.addEventListener("click", () => {
        state.showDpm = !state.showDpm;
        savePrefs();
        applyDpmVisibility();
      });
    }

    document.addEventListener("click", (e) => {
      if (
        els.settingsPopover &&
        !els.settingsPopover.classList.contains("hidden") &&
        els.settingsMenuWrap &&
        !els.settingsMenuWrap.contains(e.target)
      ) {
        toggleSettings(false);
      }
    });

    els.promoBtn.addEventListener("click", () => togglePromo(true));
    els.cleanModeBtn.addEventListener("click", () => {
      state.recordingMode = !state.recordingMode;
      applyCleanMode();
    });
    els.cleanExitPill.addEventListener("click", () => {
      state.recordingMode = false;
      applyCleanMode();
    });

    // Promo modal events
    els.promoCloseBtn.addEventListener("click", () => togglePromo(false));
    els.promoOverlay.addEventListener("click", (e) => {
      if (e.target === els.promoOverlay) togglePromo(false);
    });
    els.promoCodeBox.addEventListener("click", () => {
      const code = DATA.BRAND.promoCode;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).catch(() => {});
      }
      els.copyBadge.textContent = "已複製 ✓";
    });

    // Faction & stage mode segmented controls
    els.factionFilter.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      state.faction = btn.dataset.faction;
      els.factionFilter.querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
      state.revealLimit = null;
      renderStageAll();
    });

    els.stageModeSwitch.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      state.stageMode = btn.dataset.mode;
      els.stageModeSwitch.querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
      state.revealLimit = null;
      applyDpmVisibility();
      renderTimeline();
      renderDock();
    });

    // Job selection
    els.jobStrip.addEventListener("click", (e) => {
      const pill = e.target.closest(".job-pill");
      if (!pill) return;
      state.selectedJobId = pill.dataset.jobId;
      state.revealLimit = null;
      renderStageAll();
    });

    // Sequence controls
    els.pinPriestCheckbox.addEventListener("change", (e) => {
      state.pinPriest = e.target.checked;
      savePrefs();
      renderTimeline();
    });
    els.startRevealBtn.addEventListener("click", startReveal);
    els.prevStepBtn.addEventListener("click", revealPrev);
    els.nextStepBtn.addEventListener("click", revealNext);
    els.revealAllBtn.addEventListener("click", revealAll);
    els.resetOrderBtn.addEventListener("click", () => {
      resetJobSteps(state.selectedJobId, state.stageMode);
      state.revealLimit = null;
      renderTimeline();
      renderDock();
    });

    // Timeline clicks & deletions
    els.timelineTrack.addEventListener("click", (e) => {
      const delSkillBtn = e.target.closest("[data-del-skill]");
      if (delSkillBtn) {
        e.stopPropagation();
        removeSkillFromStep(Number(delSkillBtn.dataset.stepIdx), delSkillBtn.dataset.delSkill);
        return;
      }
      const removeStepBtn = e.target.closest("[data-remove-step]");
      if (removeStepBtn) {
        e.stopPropagation();
        removeStep(Number(removeStepBtn.dataset.removeStep));
        return;
      }
      const chip = e.target.closest("[data-skill-click]");
      if (chip) {
        openSkillModal(chip.dataset.skillClick);
      }
    });

    els.cornerstoneBanner.addEventListener("click", (e) => {
      const target = e.target.closest("[data-skill-click]");
      if (target) openSkillModal(target.dataset.skillClick);
    });

    // Drag-and-drop: Dock -> Timeline / Step Card, Step Card -> Step Card
    els.dockGrid.addEventListener("dragstart", (e) => {
      const item = e.target.closest("[data-dock-skill]");
      if (!item) return;
      state.dragPayload = { type: "dock", skillId: item.dataset.dockSkill };
      e.dataTransfer.effectAllowed = "copy";
    });

    els.timelineTrack.addEventListener("dragstart", (e) => {
      const card = e.target.closest(".step-card");
      if (!card) return;
      state.dragPayload = { type: "step", stepIdx: Number(card.dataset.stepIdx) };
      e.dataTransfer.effectAllowed = "move";
    });

    els.timelineStage.addEventListener("dragover", (e) => {
      if (!state.dragPayload) return;
      e.preventDefault();
      els.timelineStage.classList.add("drag-over");
      const overCard = e.target.closest(".step-card");
      els.timelineTrack.querySelectorAll(".step-card").forEach((c) => {
        c.classList.toggle("drag-combine-target", c === overCard);
      });
    });

    els.timelineStage.addEventListener("dragleave", (e) => {
      if (!els.timelineStage.contains(e.relatedTarget)) {
        els.timelineStage.classList.remove("drag-over");
        els.timelineTrack.querySelectorAll(".step-card").forEach((c) => c.classList.remove("drag-combine-target"));
      }
    });

    els.timelineStage.addEventListener("drop", (e) => {
      e.preventDefault();
      els.timelineStage.classList.remove("drag-over");
      els.timelineTrack.querySelectorAll(".step-card").forEach((c) => c.classList.remove("drag-combine-target"));

      const payload = state.dragPayload;
      state.dragPayload = null;
      if (!payload) return;

      const targetCard = e.target.closest(".step-card");
      if (payload.type === "dock") {
        if (targetCard) {
          combineSkillIntoStep(payload.skillId, Number(targetCard.dataset.stepIdx));
        } else {
          appendSkillToTimeline(payload.skillId);
        }
      } else if (payload.type === "step" && targetCard) {
        reorderSteps(payload.stepIdx, Number(targetCard.dataset.stepIdx));
      }
    });

    // Dock click-to-add & filter
    els.dockGrid.addEventListener("click", (e) => {
      const item = e.target.closest("[data-dock-skill]");
      if (item) appendSkillToTimeline(item.dataset.dockSkill);
    });

    els.dockFilter.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      state.dockCat = btn.dataset.cat;
      els.dockFilter.querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
      renderDock();
    });

    // Custom icon upload
    els.customIconInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      const targetId = els.customIconTarget.value;
      if (!file || !targetId) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          state.customIcons[targetId] = reader.result;
          saveJSON(STORAGE_KEYS.CUSTOM_ICONS, state.customIcons);
          renderStageAll();
          if (state.view === "matrix") renderMatrix();
          if (state.view === "codex") renderCodex();
        }
      };
      reader.readAsDataURL(file);
      e.target.value = "";
    });

    // Matrix interactions
    els.matrixFactionFilter.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      state.matrixFaction = btn.dataset.faction;
      els.matrixFactionFilter.querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
      renderMatrix();
    });

    els.matrixModeSwitch.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      state.matrixMode = btn.dataset.mode;
      state.matrixHoverSkill = null;
      state.matrixLockedSkill = null;
      els.matrixModeSwitch.querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
      renderMatrix();
    });

    els.matrixTable.addEventListener("click", (e) => {
      const th = e.target.closest("[data-matrix-skill]");
      if (th) {
        const sid = th.dataset.matrixSkill;
        state.matrixLockedSkill = state.matrixLockedSkill === sid ? null : sid;
        renderMatrix();
        return;
      }
      const jump = e.target.closest("[data-jump-job]");
      if (jump) {
        const jobId = jump.dataset.jumpJob;
        const job = getJob(jobId);
        state.selectedJobId = jobId;
        state.faction = job.faction;
        els.factionFilter.querySelectorAll(".seg-btn").forEach((b) =>
          b.classList.toggle("active", b.dataset.faction === state.faction)
        );
        state.revealLimit = null;
        switchView("stage");
        renderStageAll();
      }
    });

    els.matrixTable.addEventListener("mouseover", (e) => {
      const th = e.target.closest("[data-matrix-skill]");
      const next = th ? th.dataset.matrixSkill : null;
      if (next !== state.matrixHoverSkill && !state.matrixLockedSkill) {
        state.matrixHoverSkill = next;
        renderMatrix();
      }
    });

    els.matrixTable.addEventListener("mouseleave", () => {
      if (state.matrixHoverSkill && !state.matrixLockedSkill) {
        state.matrixHoverSkill = null;
        renderMatrix();
      }
    });

    // Codex interactions
    els.codexFilter.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      state.codexFilter = btn.dataset.filter;
      els.codexFilter.querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
      renderCodex();
    });

    els.codexGrid.addEventListener("click", (e) => {
      const card = e.target.closest("[data-skill-click]");
      if (card) openSkillModal(card.dataset.skillClick);
    });

    // Mule Guide interactions
    els.muleStrip.addEventListener("click", (e) => {
      const pill = e.target.closest("[data-mule-id]");
      if (!pill) return;
      state.selectedMuleId = pill.dataset.muleId;
      renderMules();
    });

    els.muleProvidedSkills.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-skill-click]");
      if (btn) openSkillModal(btn.dataset.skillClick);
    });

    els.goPackagesBtn.addEventListener("click", () => switchView("packages"));
    els.goPqBtn.addEventListener("click", () => switchView("pq"));

    // Packages Filter interactions
    els.packageFilter.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      state.packageFilter = btn.dataset.pkgFilter;
      els.packageFilter.querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
      renderPackages();
    });

    // Party Quest (PQ) interactions
    els.pqLevelInput.addEventListener("input", () => {
      const raw = els.pqLevelInput.value.trim();
      const parsed = raw === "" ? null : Number(raw);
      state.pqLevel = parsed !== null && !Number.isNaN(parsed) ? parsed : null;
      if (state.pqLevel !== null && state.pqTier !== "all") {
        state.pqTier = "all";
        els.pqTierFilter.querySelectorAll(".seg-btn").forEach((b) =>
          b.classList.toggle("active", b.dataset.pqTier === "all")
        );
      }
      renderPq();
    });

    els.pqLevelClear.addEventListener("click", () => {
      els.pqLevelInput.value = "";
      state.pqLevel = null;
      renderPq();
    });

    els.pqTierFilter.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      state.pqTier = btn.dataset.pqTier;
      state.pqLevel = null;
      els.pqLevelInput.value = "";
      els.pqTierFilter.querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
      renderPq();
    });

    els.pqMultSwitch.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      state.pqMult = btn.dataset.pqMult;
      els.pqMultSwitch.querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
      renderPq();
    });

    els.pqPaceSwitch.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      state.pqPace = btn.dataset.pqPace;
      els.pqPaceSwitch.querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
      renderPq();
    });

    els.pqLayoutSwitch.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      state.pqLayout = btn.dataset.pqLayout;
      els.pqLayoutSwitch.querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
      renderPq();
    });

    els.pqCompactWrap.addEventListener("click", (e) => {
      const row = e.target.closest("[data-pq-toggle]");
      if (!row) return;
      const pqId = row.dataset.pqToggle;
      if (state.pqExpandedIds.has(pqId)) {
        state.pqExpandedIds.delete(pqId);
      } else {
        state.pqExpandedIds.add(pqId);
      }
      renderPq();
    });

    els.pqExpandAllBtn.addEventListener("click", () => {
      const all = DATA.PARTY_QUESTS || [];
      const lv = typeof state.pqLevel === "number" && !Number.isNaN(state.pqLevel) ? state.pqLevel : null;
      const hasLevel = lv !== null && lv >= 1 && lv <= 250;
      const visibleList =
        hasLevel || state.pqTier === "all" ? all : all.filter((pq) => pq.tier === state.pqTier);
      const allOpen = visibleList.length > 0 && visibleList.every((pq) => state.pqExpandedIds.has(pq.id));
      if (allOpen) {
        state.pqExpandedIds.clear();
      } else {
        visibleList.forEach((pq) => state.pqExpandedIds.add(pq.id));
      }
      renderPq();
    });

    els.pqBarList.addEventListener("click", (e) => {
      const jumpBtn = e.target.closest("[data-pq-jump]");
      if (!jumpBtn) return;
      const pqId = jumpBtn.dataset.pqJump;
      const container = state.pqLayout === "cards" ? els.pqCardsGrid : els.pqTableWrap;
      const target = container.querySelector(`[data-pq-id="${pqId}"]`);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        target.classList.remove("pq-flash");
        void target.offsetWidth;
        target.classList.add("pq-flash");
      }
    });

    // Skill Modal
    els.modalCloseBtn.addEventListener("click", closeSkillModal);
    els.skillModal.addEventListener("click", (e) => {
      if (e.target === els.skillModal) closeSkillModal();
    });
    els.modalPrevBtn.addEventListener("click", () => stepModalSkill(-1));
    els.modalNextBtn.addEventListener("click", () => stepModalSkill(1));

    // Global Keyboard Shortcuts (guarded for inputs/selects)
    document.addEventListener("keydown", (e) => {
      const tag = e.target && e.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target && e.target.isContentEditable)) {
        return;
      }

      if (e.key === "Escape") {
        if (els.settingsPopover && !els.settingsPopover.classList.contains("hidden")) {
          toggleSettings(false);
        } else if (state.modalSkillId) closeSkillModal();
        else if (els.promoOverlay.classList.contains("open")) togglePromo(false);
        else if (state.recordingMode) {
          state.recordingMode = false;
          applyCleanMode();
        }
        return;
      }

      if (state.modalSkillId) {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          stepModalSkill(-1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          stepModalSkill(1);
        }
        return;
      }

      const lower = e.key.toLowerCase();
      if (lower === "h") {
        state.recordingMode = !state.recordingMode;
        applyCleanMode();
      } else if (lower === "p") {
        togglePromo();
      } else if (false) {
        state.theme = state.theme === "dark" ? "daylight" : "dark";
        state.obsIndex = 0;
        savePrefs();
        applyBackgroundMode();
      } else if (lower === "b") {
        state.obsIndex = (state.obsIndex + 1) % OBS_MODES.length;
        savePrefs();
        applyBackgroundMode();
      } else if (e.key === "1") {
        switchView("stage");
      } else if (e.key === "2") {
        switchView("matrix");
      } else if (e.key === "3") {
        switchView("codex");
      } else if (e.key === "4") {
        switchView("mules");
      } else if (e.key === "5") {
        switchView("packages");
      } else if (e.key === "6") {
        switchView("calc");
      } else if (e.key === "7" && (location.href = "exp.html#pq")) {
        switchView("pq");
      } else if (state.view === "mules") {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          stepMule(1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          stepMule(-1);
        }
      } else if (false) {
        if (e.code === "Space" || e.key === "ArrowRight") {
          e.preventDefault();
          revealNext();
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          revealPrev();
        } else if (lower === "a") {
          revealAll();
        }
      }
    });
  }

  // ==================== Live Visitor Stats ====================
  function initLiveStats() {
    if (!els.liveStatsWrap || !els.liveOnlineCount || !els.liveTotalCount) return;

    if (window.location.protocol === "file:") {
      els.liveStatsWrap.classList.add("hidden");
      return;
    }

    const VISITOR_KEY = "artale_visitor_id_v1";
    const LAST_VISIT_KEY = "artale_last_visit_ts_v1";
    const COOLDOWN_MS = 30 * 60 * 1000;

    let visitorId = "";
    try {
      visitorId = localStorage.getItem(VISITOR_KEY) || "";
      if (!visitorId) {
        visitorId =
          typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem(VISITOR_KEY, visitorId);
      }
    } catch {
      visitorId = `v_${Date.now().toString(36)}`;
    }

    let shouldCountOnFirstConnect = false;
    try {
      const now = Date.now();
      const lastTs = Number(localStorage.getItem(LAST_VISIT_KEY) || "0");
      if (!lastTs || now - lastTs > COOLDOWN_MS) {
        shouldCountOnFirstConnect = true;
        localStorage.setItem(LAST_VISIT_KEY, String(now));
      }
    } catch {
      shouldCountOnFirstConnect = true;
    }

    let ws = null;
    let pingTimer = null;
    let reconnectTimer = null;
    let backoffMs = 3000;
    let hasAttemptedConnect = false;

    function updateStatsUI(online, total) {
      if (typeof online === "number" && !Number.isNaN(online)) {
        els.liveOnlineCount.textContent = Math.max(1, Math.floor(online)).toLocaleString("en-US");
      }
      if (typeof total === "number" && !Number.isNaN(total)) {
        els.liveTotalCount.textContent = Math.max(0, Math.floor(total)).toLocaleString("en-US");
      }
    }

    function fetchFallbackStats(countFlag) {
      fetch(`/api/stats?count=${countFlag ? "1" : "0"}`, { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data) updateStatsUI(data.online, data.total);
        })
        .catch(() => {});
    }

    function connect() {
      const countParam = !hasAttemptedConnect && shouldCountOnFirstConnect ? "1" : "0";
      hasAttemptedConnect = true;

      const wsProto = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${wsProto}//${window.location.host}/api/stats/ws?vid=${encodeURIComponent(
        visitorId
      )}&count=${countParam}`;

      try {
        ws = new WebSocket(wsUrl);
      } catch {
        fetchFallbackStats(countParam === "1");
        return;
      }

      ws.addEventListener("open", () => {
        backoffMs = 3000;
        if (els.liveStatsDot) els.liveStatsDot.classList.add("connected");
        clearInterval(pingTimer);
        pingTimer = setInterval(() => {
          if (ws && ws.readyState === WebSocket.OPEN) {
            try {
              ws.send("ping");
            } catch {
              // Ignore
            }
          }
        }, 45000);
      });

      ws.addEventListener("message", (ev) => {
        if (ev.data === "pong") return;
        try {
          const msg = JSON.parse(ev.data);
          if (msg && msg.type === "stats") {
            updateStatsUI(msg.online, msg.total);
          }
        } catch {
          // Ignore malformed message
        }
      });

      ws.addEventListener("close", () => {
        clearInterval(pingTimer);
        if (els.liveStatsDot) els.liveStatsDot.classList.remove("connected");
        fetchFallbackStats(false);
        clearTimeout(reconnectTimer);
        reconnectTimer = setTimeout(connect, backoffMs);
        backoffMs = Math.min(12000, backoffMs * 2);
      });

      ws.addEventListener("error", () => {
        if (ws && ws.readyState === WebSocket.OPEN) {
          ws.close();
        }
      });
    }

    connect();
  }

  // ==================== Bootstrap ====================
  function init() {
    loadPrefs();
    applyBackgroundMode();
    applyCleanMode();
    initPromo();
    populateCustomIconSelect();
    bindEvents();
    renderStageAll();
    if (window.ARTALE_CALC) window.ARTALE_CALC.init();
  }

  init();
})();
