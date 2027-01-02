const loginPage = document.querySelector("[data-member-login]");
const portalPage = document.querySelector("[data-member-portal]");
const memberPageIsFramed = (loginPage || portalPage) && window.top !== window.self;

if (memberPageIsFramed) {
  // GitHub Pages cannot emit frame-ancestors/X-Frame-Options response headers.
  // Hide the authenticated UI before attempting to escape a hostile frame.
  document.documentElement.style.display = "none";
  try {
    window.top.location.replace(window.self.location.href);
  } catch (_error) {
    // Sandboxed cross-origin frames can block top navigation; the page stays hidden.
  }
}

if ((loginPage || portalPage) && !memberPageIsFramed) {
  const statusElement = document.querySelector("[data-member-status]");
  const config = window.CORE_LAB_FIREBASE_CONFIG || {};
  const syncApiUrl = String(window.CORE_LAB_SYNC_API_URL || "").replace(/\/$/, "");
  const resourceApiUrl = String(window.CORE_LAB_RESOURCE_API_URL || syncApiUrl).replace(/\/$/, "");
  const configured = Boolean(config.apiKey && config.apiKey !== "PENDING_FIREBASE_SETUP" && config.authDomain && config.projectId && config.appId);

  const fallPresentationDateChanges = {
    "11/3": "11/4",
    "11/10": "11/11", "11/17": "11/18", "11/24": "11/25",
    "12/1": "12/2", "12/8": "12/9", "12/15": "12/16",
    "12/22": "12/23", "12/29": "12/30",
  };
  const fallPresentationDates = ["10/7", "10/14", "10/21", "10/28", "11/4", "11/11", "11/18", "11/25", "12/2", "12/9", "12/16", "12/23", "12/30"];
  const correctedPresentationDate = (date) => {
    const value = String(date || "").trim();
    return fallPresentationDateChanges[value] || value;
  };
  // Keep existing database record IDs when publishing a corrected date.
  const presentationRecordDate = (date) => Object.keys(fallPresentationDateChanges)
    .find((priorDate) => fallPresentationDateChanges[priorDate] === date) || date;

  const signInJa = {
    "Opening Google sign-in...": "Googleログインを開いています…",
    "Member access is being configured. Please contact the laboratory administrator.": "メンバーアクセスを設定中です。研究室の管理者へお問い合わせください。",
    "Sign-in was cancelled.": "ログインがキャンセルされました。",
    "This website domain has not been authorized for sign-in.": "このサイトのドメインはログイン用に承認されていません。",
    "The sign-in service could not be reached. Check your connection and try again.": "ログインサービスに接続できませんでした。接続を確認して再試行してください。",
    "Your account does not have permission to perform this action.": "この操作を実行する権限がありません。",
    "The portal could not complete that request. Please try again or contact the administrator.": "処理を完了できませんでした。再試行するか、管理者にお問い合わせください。",
    "Sign-in is unavailable. Check your connection and reload this page.": "ログインできません。接続を確認し、ページを再読み込みしてください。",
    "Sign in to continue.": "続行するにはログインしてください。"
  };
  let lastStatusMessage = "";
  const renderStatus = () => {
    if (statusElement && lastStatusMessage) statusElement.textContent = document.documentElement.lang === "ja"
      ? signInJa[lastStatusMessage] || lastStatusMessage : lastStatusMessage;
  };
  new MutationObserver(renderStatus).observe(document.documentElement, {attributes:true,attributeFilter:["lang"]});
  const setStatus = (message, tone = "") => {
    if (!statusElement) return;
    lastStatusMessage = message;
    renderStatus();
    statusElement.dataset.tone = tone;
  };

  const friendlyError = (error) => {
    // Keep the real error in the console; the returned text is intentionally generic.
    console.error("[member-portal]", error);
    const code = String(error?.code || "");
    if (code.includes("popup-closed-by-user")) return "Sign-in was cancelled.";
    if (code.includes("unauthorized-domain")) return "This website domain has not been authorized for sign-in.";
    if (code.includes("network-request-failed")) return "The sign-in service could not be reached. Check your connection and try again.";
    if (code.includes("permission-denied")) return "Your account does not have permission to perform this action.";
    return "The portal could not complete that request. Please try again or contact the administrator.";
  };

  const portalTabs = Array.from(document.querySelectorAll("[data-member-tab-target]"));
  const portalPanels = Array.from(document.querySelectorAll("[data-member-panel]"));
  const availablePortalTabs = () => portalTabs.filter((tab) => !tab.hidden);
  const resizeResearchMapFrame = (frame) => {
    const mapDocument = frame?.contentDocument;
    if (!mapDocument?.documentElement || !mapDocument.body) return;
    const height = Math.max(
      mapDocument.body.scrollHeight,
      mapDocument.documentElement.scrollHeight,
      mapDocument.body.offsetHeight,
      mapDocument.documentElement.offsetHeight,
    );
    if (height >= 600 && height <= 60000) frame.style.height = `${Math.ceil(height)}px`;
  };
  const wireResearchMapFrame = () => {
    const frame = document.querySelector(".member-research-map-frame");
    if (!frame || frame.dataset.heightWired === "true") return;
    frame.dataset.heightWired = "true";
    frame.addEventListener("load", () => {
      resizeResearchMapFrame(frame);
      const mapDocument = frame.contentDocument;
      if (mapDocument?.body && "ResizeObserver" in window) {
        new ResizeObserver(() => resizeResearchMapFrame(frame)).observe(mapDocument.body);
      }
    });
  };
  wireResearchMapFrame();
  window.addEventListener("message", (event) => {
    if (event.origin !== window.location.origin) return;
    const data = event.data || {};
    const frame = document.querySelector(".member-research-map-frame");
    if (data.type !== "core-lab-research-map-height" || !frame || event.source !== frame.contentWindow) return;
    const height = Number(data.height);
    if (Number.isFinite(height) && height >= 600 && height <= 60000) {
      frame.style.height = `${Math.ceil(height)}px`;
    }
  });
      const resourceSubtabs = Array.from(document.querySelectorAll("[data-member-resource-subtab]"));
      let activeResourceSubtab = "experiments";
      let loadMemberRoadmap = () => {};
      let loadMemberResearchPlans = () => {};
      let loadMemberReportSchedule = () => {};
      let loadMemberResourceTree = () => {};
      let loadMemberDirectory = () => {};
      let loadMemberCalendars = () => {};
      let loadMemberProgress = () => {};
      let loadMemberLearning = () => {};
  const activatePortalTab = (target, moveFocus = false) => {
    const selectedTab = portalTabs.find((tab) => tab.dataset.memberTabTarget === target && !tab.hidden);
    if (!selectedTab) return;
    portalTabs.forEach((tab) => {
      const selected = tab === selectedTab;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    portalPanels.forEach((panel) => {
      panel.hidden = panel.dataset.memberPanel !== target;
    });
    if (target === "resources") loadMemberResourceTree();
    if (target === "report-schedule") loadMemberReportSchedule();
    if (target === "research-map") loadMemberResearchPlans();
    if (target === "members") loadMemberDirectory();
    if (target === "calendars") loadMemberCalendars();
    if (target === "progress") loadMemberProgress();
    if (target === "learning") loadMemberLearning();
    if (moveFocus) selectedTab.focus();
  };

  const activateResourceSubtab = (target, moveFocus = false) => {
    const selected = resourceSubtabs.find((tab) => tab.dataset.memberResourceSubtab === target);
    if (!selected) return;
    activeResourceSubtab = target;
    resourceSubtabs.forEach((tab) => {
      const isSelected = tab === selected;
      tab.setAttribute("aria-selected", String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
    });
    const tree = document.querySelector("[data-member-resource-tree]");
    if (tree) {
      Array.from(tree.children).forEach((item) => {
        item.hidden = item.dataset.resourceFolderSection !== target;
      });
    }
    const roadmap = document.querySelector("[data-member-roadmap-container]");
    if (roadmap) roadmap.hidden = target !== "roadmap";
    if (target === "roadmap") loadMemberRoadmap();
    if (moveFocus) selected.focus();
  };

  portalTabs.forEach((tab) => {
    tab.addEventListener("click", () => activatePortalTab(tab.dataset.memberTabTarget));
    tab.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      const tabs = availablePortalTabs();
      const currentIndex = tabs.indexOf(tab);
      if (currentIndex < 0) return;
      event.preventDefault();
      let nextIndex = currentIndex;
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = tabs.length - 1;
      if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
      activatePortalTab(tabs[nextIndex].dataset.memberTabTarget, true);
    });
  });
  resourceSubtabs.forEach((tab) => {
    tab.addEventListener("click", () => activateResourceSubtab(tab.dataset.memberResourceSubtab));
    tab.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      const currentIndex = resourceSubtabs.indexOf(tab);
      if (currentIndex < 0) return;
      event.preventDefault();
      let nextIndex = currentIndex;
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = resourceSubtabs.length - 1;
      if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + resourceSubtabs.length) % resourceSubtabs.length;
      if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % resourceSubtabs.length;
      activateResourceSubtab(resourceSubtabs[nextIndex].dataset.memberResourceSubtab, true);
    });
  });

  if (!configured) {
    setStatus("Member access is being configured. Please contact the laboratory administrator.", "error");
    document.querySelector("[data-member-sign-in]")?.setAttribute("disabled", "");
  } else {
    (async () => {
      const sdkVersion = "11.10.0";
      const [appSdk, authSdk] = await Promise.all([
        import(`https://www.gstatic.com/firebasejs/${sdkVersion}/firebase-app.js`),
        import(`https://www.gstatic.com/firebasejs/${sdkVersion}/firebase-auth.js`),
      ]);
      const app = appSdk.initializeApp(config);
      const auth = authSdk.getAuth(app);
      let dbSdk;
      let db;
      const loadDatabase = async () => {
        if (dbSdk) return;
        dbSdk = await import(`https://www.gstatic.com/firebasejs/${sdkVersion}/firebase-firestore.js`);
        db = dbSdk.getFirestore(app);
      };
      const provider = new authSdk.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      let currentIsAdmin = false;

      loadMemberRoadmap = async () => {
        const frame = document.querySelector("[data-member-roadmap-frame]");
        const state = document.querySelector("[data-member-roadmap-state]");
        if (!frame || frame.dataset.loaded === "true" || frame.dataset.loading === "true") return;
        frame.dataset.loading = "true";
        if (state) state.textContent = "Loading protected student roadmap...";
        try {
          if (!resourceApiUrl) throw new Error("The member resource service is not configured.");
          const token = await auth.currentUser?.getIdToken();
          if (!token) throw new Error("Please sign in again to load the student roadmap.");
          const response = await fetch(`${resourceApiUrl}/api/resources/student-roadmap`, {
            method: "GET",
            headers: { Authorization: `Bearer ${token}` },
          });
          if (!response.ok) {
            const data = await response.json().catch(() => ({}));
            throw new Error(String(data.error || "The student roadmap could not be loaded."));
          }
          const html = await response.text();
          const blobUrl = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
          frame.addEventListener("load", () => {
            frame.hidden = false;
            if (state) state.hidden = true;
            frame.dataset.loaded = "true";
            frame.dataset.loading = "false";
          }, { once: true });
          frame.setAttribute("src", blobUrl);
          window.addEventListener("beforeunload", () => {
            URL.revokeObjectURL(blobUrl);
          }, { once: true });
        } catch (error) {
          frame.dataset.loading = "false";
          if (state) state.textContent = friendlyError(error);
        }
      };

      loadMemberResearchPlans = async () => {
        const frame = document.querySelector("[data-member-research-map-frame]");
        const state = document.querySelector("[data-member-research-map-state]");
        const retry = document.querySelector("[data-member-research-map-retry]");
        if (!frame || frame.dataset.loaded === "true" || frame.dataset.loading === "true") return;
        frame.dataset.loading = "true";
        if (retry) { retry.hidden = true; retry.disabled = true; }
        if (state) { state.hidden = false; state.textContent = "正在載入成員專用研究計畫…"; }
        try {
          if (!resourceApiUrl) throw new Error("The member resource service is not configured.");
          const token = await auth.currentUser?.getIdToken();
          if (!token) throw new Error("Please sign in again to load the research plans.");
          const response = await fetch(`${resourceApiUrl}/api/resources/research-plans`, {
            method: "GET",
            cache: "no-store",
            headers: { Authorization: `Bearer ${token}` },
          });
          if (!response.ok) {
            const data = await response.json().catch(() => ({}));
            const error = new Error(String(data.error || "The research plans could not be loaded."));
            error.status = response.status;
            throw error;
          }
          const html = await response.text();
          const blobUrl = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
          frame.addEventListener("load", () => {
            frame.hidden = false;
            if (state) state.hidden = true;
            frame.dataset.loaded = "true";
            frame.dataset.loading = "false";
          }, { once: true });
          frame.setAttribute("src", blobUrl);
          window.addEventListener("beforeunload", () => URL.revokeObjectURL(blobUrl), { once: true });
        } catch (error) {
          frame.dataset.loading = "false";
          console.error("[member-portal] Research plan load failed", error);
          if (state) state.textContent = error?.status === 401 || error?.status === 403
            ? "目前無法驗證研究計畫的存取資格，請重新登入後再試。"
            : "研究計畫服務暫時無法連線或尚未就緒，請稍後按「重新載入研究計畫」。若持續失敗，請通知管理者。";
          if (retry) retry.hidden = false;
        } finally {
          if (retry) retry.disabled = false;
        }
      };
      document.querySelector("[data-member-research-map-retry]")?.addEventListener("click", () => loadMemberResearchPlans());

      // The protected schedule API returns structured data, never markup.
      // Build each date and presenter card with text nodes so paper titles
      // cannot inject HTML into the signed-in portal.
      // Presenter cells show the English name with the Chinese name beneath it,
      // because members recognize each other by the Chinese name.
      const scheduleChemistryText = (value) => String(value || "")
        .replace(/M1\/PNb12O40/g, "M\u2081/PNb\u2081\u2082O\u2084\u2080")
        .replace(/Fe3O4/g, "Fe\u2083O\u2084")
        .replace(/MoSe2/g, "MoSe\u2082")
        .replace(/CO2/g, "CO\u2082")
        .replace(/CoPx/g, "CoP\u2093");

      const schedulePresentationList = (person) => {
        const list = document.createElement("ul");
        list.className = "member-schedule-reading-list";
        const assigned = Array.isArray(person.presentations)
          ? person.presentations
          : (person.presentation ? [person.presentation] : []);
        const links = assigned.filter((presentation) => presentation && (presentation.label || presentation.url));
        if (!links.length) {
          list.append(createText("li", "Reading assignment is not available yet.", "member-schedule-reading-pending"));
          return list;
        }
        links.forEach((presentation) => {
          const item = document.createElement("li");
          const safeUrl = /^https?:\/\//i.test(String(presentation.url || ""));
          const link = createText(safeUrl ? "a" : "span", scheduleChemistryText(presentation.label || "Open assigned reading"), "member-schedule-paper-link");
          if (safeUrl) {
            link.href = presentation.url;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
          }
          item.append(link);
          list.append(item);
        });
        return list;
      };

      let loadedScheduleRows = null;
      let displayedScheduleDay = "";
      let activeScheduleGroup = "undergraduate";
      const renderScheduleBoard = (host, rows) => {
        const timeline = window.CORE_SCHEDULE_TIMELINE;
        // The legacy mixed schedule is now solely the undergraduate view.
        // Keep graduate source readings in memory for the new weekly schedule,
        // but never render their superseded 15-minute dates in this view.
        const undergraduateRows = rows.map((row) => ({ ...row, graduate: [] }));
        const { today, upcoming, past } = timeline.partition(undergraduateRows);
        displayedScheduleDay = today;
        loadedScheduleRows = rows;
        const content = document.createDocumentFragment();
        const tabs = document.createElement("nav");
        tabs.className = "member-schedule-tabs";
        tabs.setAttribute("role", "tablist");
        tabs.setAttribute("aria-label", "報告學生類別");
        const panels = {};
        const buttons = {};
        const selectGroup = (key, focus = false) => {
          activeScheduleGroup = key;
          Object.keys(panels).forEach((group) => {
            panels[group].hidden = group !== key;
            buttons[group].setAttribute("aria-selected", String(group === key));
            buttons[group].tabIndex = group === key ? 0 : -1;
          });
          const masters = key === "graduate";
          document.querySelector(".member-report-schedule-heading h2").textContent = masters ? "碩士班報告與共同討論" : "專題生報告時程";
          document.querySelector(".member-report-schedule-lead").textContent = masters
            ? "A／B 組每週交替。個別報告 13:00–14:00；每週一 14:00–17:00 四人共同討論下一組文獻。"
            : "專題生沿用原報告日期與指定文獻，每人 15 分鐘。此排程不與 Google Calendar 同步。";
          const total = document.querySelector(".member-report-schedule-total");
          if (total) {
            total.setAttribute("aria-label", masters ? "8 個碩士班報告週" : `${rows.length} 個專題生報告日期`);
            total.querySelector("strong").textContent = masters ? "8" : String(rows.length);
            total.querySelector("span").textContent = masters ? "報告週" : "報告日期";
          }
          if (focus) buttons[key].focus();
        };
        [ ["undergraduate", "專題生"], ["graduate", "碩士班"] ].forEach(([key, label], index) => {
          const button = createText("button", label, "member-schedule-tab");
          button.type = "button"; button.id = `schedule-tab-${key}`;
          button.setAttribute("role", "tab");
          button.setAttribute("aria-controls", `schedule-panel-${key}`);
          button.addEventListener("click", () => selectGroup(key));
          button.addEventListener("keydown", (event) => {
            if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
            event.preventDefault();
            selectGroup(event.key === "Home" ? "undergraduate" : event.key === "End" ? "graduate" : index === 0 ? "graduate" : "undergraduate", true);
          });
          buttons[key] = button; tabs.append(button);
          const panel = document.createElement("section");
          panel.id = `schedule-panel-${key}`;
          panel.setAttribute("role", "tabpanel");
          panel.setAttribute("aria-labelledby", button.id);
          panels[key] = panel;
        });
        const undergraduate = panels.undergraduate;
        const next = upcoming[0];
        const message = next
          ? `${timeline.dateKey(next.date) === today ? "Today" : "Next date"}: ${next.date} · ${upcoming.length} upcoming dates`
          : "All Fall 2026 dates have passed. View the schedule history below.";
        undergraduate.append(createText("p", `Taiwan date: ${today} · ${message}`, "member-schedule-timeline-status"));
        const makeGrid = (entries, highlightNext = false) => {
        const board = document.createElement("div");
        board.className = "member-schedule-date-grid";
        entries.forEach((row, index) => {
          const [month, day] = String(row.date || "").split("/").map(Number);
          const monthLabel = Number.isInteger(month) ? new Intl.DateTimeFormat("en", { month: "long" }).format(new Date(2026, month - 1, 1)).toUpperCase() : "FALL";
          const date = document.createElement("article");
          date.className = "member-schedule-date-card";
          const dateHead = document.createElement("header");
          dateHead.className = "member-schedule-date-head";
          dateHead.append(
            createText("span", `${monthLabel} · ${String(day || "").padStart(2, "0")}`, "member-schedule-date-kicker"),
            createText("h3", row.date || "Presentation date"),
            createText("span", `${(Array.isArray(row.graduate) ? row.graduate.length : 0) + (Array.isArray(row.undergraduate) ? row.undergraduate.length : 0)} presenters`, "member-schedule-presenter-count"),
          );
          if (highlightNext && index === 0) {
            date.classList.add("member-schedule-next-date");
            dateHead.append(createText("span", timeline.dateKey(row.date) === today ? "Today" : "Next date", "member-schedule-next-label"));
          }
          date.append(dateHead);

          [
            { key: "undergraduate", label: "專題生" },
          ].forEach((group) => {
            const people = Array.isArray(row[group.key]) ? row[group.key] : [];
            if (!people.length) return;
            const section = document.createElement("section");
            section.className = "member-schedule-group";
            section.append(createText("h4", group.label, "member-schedule-group-label"));
            people.forEach((person) => {
              const card = document.createElement("article");
              card.className = "member-schedule-presenter-card";
              const identity = document.createElement("div");
              identity.className = "member-schedule-presenter-identity";
              if (person.en) identity.append(createText("span", person.en, "member-schedule-name-en"));
              if (person.zh) identity.append(createText("span", person.zh, "member-schedule-name-zh"));
              identity.append(createText("span", "15 min", "member-schedule-duration"));
              card.append(identity, schedulePresentationList(person));
              section.append(card);
            });
            date.append(section);
          });
          if (!row.graduate.length && !row.undergraduate.length) {
            date.append(createText("p", "Open date · No presentations scheduled.", "member-schedule-open-date"));
          }
          board.append(date);
        });
        return board;
        };
        if (upcoming.length) undergraduate.append(makeGrid(upcoming, true));
        if (past.length) {
          const history = document.createElement("details");
          history.className = "member-schedule-history";
          history.append(createText("summary", `Past dates (${past.length}) · Show history`), makeGrid(past));
          undergraduate.append(history);
        }
        window.CORE_MASTERS_SCHEDULE.render(panels.graduate, rows, schedulePresentationList, today);
        content.append(tabs, undergraduate, panels.graduate);
        host.replaceChildren(content);
        selectGroup(activeScheduleGroup);
      };
      const refreshScheduleDay = () => {
        const host = document.querySelector("[data-member-report-schedule-table]");
        if (!host || host.hidden || !loadedScheduleRows) return;
        if (window.CORE_SCHEDULE_TIMELINE.todayKey() !== displayedScheduleDay) {
          renderScheduleBoard(host, loadedScheduleRows);
        }
      };
      window.setInterval(refreshScheduleDay, 60000);
      window.addEventListener("focus", refreshScheduleDay);
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden) refreshScheduleDay();
      });

      const scheduleEmptyState = () => {
        const message = document.createElement("div");
        message.className = "member-schedule-empty-state";
        message.append(
          createText("span", "FALL 2026", "member-report-schedule-eyebrow"),
          createText("h3", "The Fall 2026 presentation schedule has not been published yet."),
          createText("p", "The schedule will appear here after the administrator publishes it."),
        );
        return message;
      };

      loadMemberReportSchedule = async () => {
        const host = document.querySelector("[data-member-report-schedule-table]");
        const state = document.querySelector("[data-member-report-schedule-state]");
        if (!host || host.dataset.loaded === "true" || host.dataset.loading === "true") return;
        host.dataset.loading = "true";
        if (state) state.textContent = "Loading the presentation schedule...";
        try {
          const scheduleDates = fallPresentationDates;
          const snapshot = await dbSdk.getDocs(dbSdk.query(
            dbSdk.collection(db, "resources"),
            dbSdk.where("category", "==", "presentation-schedule"),
          ));
          const schedulePeople = snapshot.docs
            .map((item) => {
              try {
                const entry = JSON.parse(String(item.data().description || ""));
                return entry && { ...entry, date: correctedPresentationDate(entry.date) };
              }
              catch (_error) { return null; }
            })
            .filter((entry) => entry && scheduleDates.includes(String(entry.date || "").trim())
              && ["graduate", "undergraduate"].includes(entry.role) && entry.person);
          const rowsByDate = new Map(scheduleDates.map((date) => [date, { date, graduate: [], undergraduate: [] }]));
          schedulePeople
            .sort((a, b) => scheduleDates.indexOf(a.date) - scheduleDates.indexOf(b.date)
              || a.role.localeCompare(b.role)
              || Number(a.order || 0) - Number(b.order || 0))
            .forEach((entry) => rowsByDate.get(entry.date)[entry.role].push(entry.person));
          const rows = scheduleDates.map((date) => rowsByDate.get(date));
          if (!rows.length) {
            host.replaceChildren(scheduleEmptyState());
          } else {
            renderScheduleBoard(host, rows);
          }
          host.hidden = false;
          if (state) state.hidden = true;
          host.dataset.loaded = "true";
          host.dataset.loading = "false";
        } catch (error) {
          host.dataset.loading = "false";
          if (state) state.textContent = friendlyError(error);
        }
      };

      // Progress: rich workspace rendered by the same-origin progress-panel.js,
      // fed live from Supabase through the 1b bridge (RLS scopes rows per user).
      let progressAssetsPromise = null;
      const ensureProgressAssets = () => {
        if (progressAssetsPromise) return progressAssetsPromise;
        progressAssetsPromise = new Promise((resolve, reject) => {
          if (!document.querySelector("link[data-progress-panel-css]")) {
            const link = document.createElement("link");
            link.rel = "stylesheet"; link.href = "assets/progress-panel.css?v=editorial-5";
            link.setAttribute("data-progress-panel-css", "");
            document.head.appendChild(link);
          }
          if (window.CoreLabProgress) { resolve(); return; }
          const s = document.createElement("script");
          s.src = "assets/progress-panel.js";
          s.onload = () => resolve();
          s.onerror = () => reject(new Error("Could not load the progress workspace."));
          document.head.appendChild(s);
        });
        return progressAssetsPromise;
      };
      loadMemberProgress = async () => {
        const mount = document.querySelector("[data-member-progress-mount]");
        const state = document.querySelector("[data-member-progress-state]");
        if (!mount || mount.dataset.loaded === "true" || mount.dataset.loading === "true") return;
        mount.dataset.loading = "true";
        if (state) state.textContent = "Loading your progress workspace...";
        try {
          if (!syncApiUrl) throw new Error("The member resource service is not configured.");
          const idToken = await auth.currentUser?.getIdToken();
          if (!idToken) throw new Error("Please sign in again to load the progress workspace.");
          const bridgeRes = await fetch(syncApiUrl + "/api/supabase-token", { method: "GET", headers: { Authorization: "Bearer " + idToken } });
          const bridge = await bridgeRes.json().catch(() => ({}));
          if (!bridgeRes.ok) throw new Error(String(bridge.error || "Progress workspace is unavailable."));
          await ensureProgressAssets();
          await window.CoreLabProgress.mount(mount, {
            supabaseUrl: bridge.supabaseUrl, anonKey: bridge.anonKey, token: bridge.token, role: bridge.role, profileId: bridge.profileId,
          });
          mount.hidden = false;
          if (state) state.hidden = true;
          mount.dataset.loaded = "true";
          mount.dataset.loading = "false";
        } catch (error) {
          mount.dataset.loading = "false";
          if (state) state.textContent = friendlyError(error);
        }
      };

      // Learning: read laboratory materials live via the member API.
      let learningRecords = [];
      const renderLearningList = () => {
        const host = document.querySelector("[data-member-learning-list]");
        if (!host) return;
        const search = document.querySelector("[data-member-learning-search]");
        const term = search ? search.value.trim().toLowerCase() : "";
        const rows = learningRecords.filter((r) => !term
          || String(r.title || "").toLowerCase().includes(term)
          || String(r.description || "").toLowerCase().includes(term));
        host.replaceChildren();
        if (!rows.length) {
          host.append(createText("p", learningRecords.length ? "No materials match that search." : "No learning materials yet.", "muted"));
          return;
        }
        rows.forEach((record) => {
          const card = document.createElement("article");
          card.className = "member-learning-card";
          const copy = document.createElement("div");
          copy.append(createText("h3", record.title || "Untitled material"));
          const meta = [record.uploader, record.date].filter(Boolean).join("  |  ");
          if (meta) copy.append(createText("p", meta, "member-card-meta"));
          if (record.description) copy.append(createText("p", record.description));
          card.append(copy);
          if (record.driveUrl) {
            const actions = document.createElement("div");
            actions.className = "member-resource-actions";
            const link = createText("a", "Open material", "btn btn-secondary");
            link.href = record.driveUrl; link.target = "_blank"; link.rel = "noopener noreferrer";
            actions.append(link);
            card.append(actions);
          }
          host.append(card);
        });
      };
      loadMemberLearning = async () => {
        const host = document.querySelector("[data-member-learning-list]");
        const state = document.querySelector("[data-member-learning-state]");
        if (!host || host.dataset.loaded === "true" || host.dataset.loading === "true") return;
        host.dataset.loading = "true";
        if (state) state.textContent = "Loading learning materials...";
        try {
          if (!syncApiUrl) throw new Error("The member resource service is not configured.");
          const token = await auth.currentUser?.getIdToken();
          if (!token) throw new Error("Please sign in again to load learning materials.");
          const response = await fetch(syncApiUrl + "/api/courses", { method: "GET", headers: { Authorization: "Bearer " + token } });
          const data = await response.json().catch(() => ({}));
          if (!response.ok) throw new Error(String(data.error || "Learning materials could not be loaded."));
          learningRecords = Array.isArray(data.items) ? data.items : (Array.isArray(data.records) ? data.records : []);
          const search = document.querySelector("[data-member-learning-search]");
          if (search) search.addEventListener("input", renderLearningList);
          renderLearningList();
          host.hidden = false;
          if (state) state.hidden = true;
          host.dataset.loaded = "true";
          host.dataset.loading = "false";
        } catch (error) {
          host.dataset.loading = "false";
          if (state) state.textContent = friendlyError(error);
        }
      };

      const memberDirectoryColumns = [
        { key: "fullName", label: "\u59d3\u540d\n(Full Name)" },
        { key: "roleStatus", label: "\u76ee\u524d\u8eab\u4efd\n(Current Role/Status)" },
        { key: "discordNumericId", label: "Discord\n\u6578\u5b57ID", adminOnly: true },
        { key: "discordUsername", label: "Discord\nID", adminOnly: true },
        { key: "discordNickname", label: "Discord\n\u66b1\u7a31" },
        { key: "email", label: "\u96fb\u5b50\u90f5\u4ef6\u5730\u5740\n(Email Address)", adminOnly: true },
      ];

      const renderMemberDirectoryTable = (host, members) => {
        const visibleColumns = memberDirectoryColumns.filter((column) => !column.adminOnly || currentIsAdmin);
        const table = document.createElement("table");
        table.className = `member-directory-table ${currentIsAdmin ? "is-admin" : "is-member"}`;
        const head = document.createElement("thead");
        const headRow = document.createElement("tr");
        visibleColumns.forEach((column) => {
          const cell = createText("th", column.label);
          cell.scope = "col";
          headRow.append(cell);
        });
        head.append(headRow);
        const body = document.createElement("tbody");
        members.forEach((member) => {
          const line = document.createElement("tr");
          const row = { ...member, roleStatus: [member.role, member.status].filter(Boolean).join(" / ") };
          visibleColumns.forEach((column) => {
            if (column.key === "fullName") {
              const cell = document.createElement("td");
              const englishName = String(row.englishName || "").trim();
              const chineseName = String(row.fullName || "").trim();
              if (englishName) cell.append(createText("strong", englishName, "member-directory-name-en"));
              if (chineseName) cell.append(createText("span", chineseName, "member-directory-name-zh"));
              if (!englishName && !chineseName) cell.append(createText("span", "-", "member-directory-empty"));
              line.append(cell);
              return;
            }
            const value = String(row[column.key] || "").trim();
            line.append(createText("td", value || "-", value ? "" : "member-directory-empty"));
          });
          body.append(line);
        });
        table.append(head, body);
        host.replaceChildren(table);
      };

      loadMemberDirectory = async () => {
        const host = document.querySelector("[data-member-directory-table]");
        const state = document.querySelector("[data-member-directory-state]");
        if (!host || host.dataset.loaded === "true" || host.dataset.loading === "true") return;
        host.dataset.loading = "true";
        if (state) state.textContent = "Loading the protected member directory...";
        try {
          if (!resourceApiUrl) throw new Error("The member directory service is not configured.");
          const token = await auth.currentUser?.getIdToken();
          if (!token) throw new Error("Please sign in again to load the member directory.");
          const response = await fetch(`${resourceApiUrl}/api/members`, {
            method: "GET",
            headers: { Authorization: `Bearer ${token}` },
          });
          const data = await response.json().catch(() => ({}));
          if (!response.ok) throw new Error(String(data.error || "The member directory could not be loaded."));
          const members = (Array.isArray(data.members) ? data.members : []).slice().sort((a, b) => {
            const rank = (member) => {
              const role = String(member.role || "");
              if (/\u78a9\u58eb\u751f|Master/i.test(role)) return 0;
              if (/\u5b78\u58eb\u751f|Undergraduate/i.test(role)) return 1;
              return 2;
            };
            return rank(a) - rank(b)
              || String(a.englishName || a.fullName || "").localeCompare(String(b.englishName || b.fullName || ""));
          });
          if (!members.length) {
            host.replaceChildren(createText("p", "No member records are available yet.", "muted"));
          } else {
            renderMemberDirectoryTable(host, members);
          }
          host.hidden = false;
          if (state) state.hidden = true;
          host.dataset.loaded = "true";
          host.dataset.loading = "false";
        } catch (error) {
          host.dataset.loading = "false";
          if (state) state.textContent = friendlyError(error);
        }
      };

      const signInButton = document.querySelector("[data-member-sign-in]");
      if (signInButton) signInButton.disabled = false;
      signInButton?.addEventListener("click", async () => {
        signInButton.disabled = true;
        setStatus("Opening Google sign-in...");
        try {
          await authSdk.signInWithPopup(auth, provider);
        } catch (error) {
          if (String(error?.code || "").includes("popup-blocked")) {
            try {
              await authSdk.signInWithRedirect(auth, provider);
              return;
            } catch (redirectError) {
              setStatus(friendlyError(redirectError), "error");
              signInButton.disabled = false;
              return;
            }
          }
          setStatus(friendlyError(error), "error");
          signInButton.disabled = false;
        }
      });

      document.querySelector("[data-member-sign-out]")?.addEventListener("click", async () => {
        await authSdk.signOut(auth);
        window.location.replace("member-login.html");
      });

      const formatDate = (timestamp) => {
        const value = timestamp?.toDate?.();
        return value ? new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(value) : "Recently added";
      };
      const createText = (tag, text, className = "") => {
        const node = document.createElement(tag);
        node.textContent = text;
        if (className) node.className = className;
        return node;
      };

      const secureHttpsUrl = (value) => {
        try {
          const url = new URL(String(value || ""));
          return url.protocol === "https:" ? url.href : "";
        } catch (_error) {
          return "";
        }
      };

      const appendTextWithLinks = (node, value) => {
        const text = String(value || "");
        const urlPattern = /https:\/\/[^\s<>"']+/g;
        let cursor = 0;
        for (const match of text.matchAll(urlPattern)) {
          const rawUrl = match[0];
          const start = match.index ?? 0;
          if (start > cursor) node.append(document.createTextNode(text.slice(cursor, start)));
          const url = secureHttpsUrl(rawUrl);
          if (url) {
            const link = document.createElement("a");
            link.href = url;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.className = "member-auto-link";
            link.textContent = rawUrl;
            node.append(link);
          } else {
            node.append(document.createTextNode(rawUrl));
          }
          cursor = start + rawUrl.length;
        }
        if (cursor < text.length) node.append(document.createTextNode(text.slice(cursor)));
      };

      const normalizeEmail = (value) => String(value || "").trim().toLowerCase();
      // Domains allowed for pre-approval. To add one, append it inside the parentheses.
      const approvedAddressPattern = /^[A-Za-z0-9._%+\-]+@(gmail\.com|nycu\.edu\.tw)$/;

      const callSyncApi = async (announcementId, method, payload = {}) => {
        if (!syncApiUrl) throw new Error("The Discord synchronization service is not configured.");
        const token = await auth.currentUser?.getIdToken();
        if (!token) throw new Error("Please sign in again before synchronizing with Discord.");
        const response = await fetch(`${syncApiUrl}/api/announcements/${encodeURIComponent(announcementId)}`, {
          method,
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(String(data.error || "Discord synchronization failed."));
        return data;
      };

      const publishAnnouncementToDiscord = async (item, data) => {
        await dbSdk.updateDoc(item.ref, {
          syncStatus: "pending",
          syncError: "",
          discordMessageId: String(data.discordMessageId || ""),
          discordChannelId: String(data.discordChannelId || ""),
          updatedAt: dbSdk.serverTimestamp(),
        });
        try {
          const result = await callSyncApi(item.id, "POST", {
            title: String(data.title || "").trim(),
            body: String(data.body || "").trim(),
            discordMessageId: String(data.discordMessageId || ""),
          });
          await dbSdk.updateDoc(item.ref, {
            syncStatus: "synced",
            syncError: "",
            discordMessageId: String(result.discordMessageId || ""),
            discordChannelId: String(result.discordChannelId || ""),
            syncedAt: dbSdk.serverTimestamp(),
            updatedAt: dbSdk.serverTimestamp(),
          });
          return true;
        } catch (error) {
          await dbSdk.updateDoc(item.ref, {
            syncStatus: "failed",
            syncError: String(error?.message || "Discord synchronization failed.").slice(0, 500),
            updatedAt: dbSdk.serverTimestamp(),
          });
          throw error;
        }
      };

      const calendarIdPattern = /^[A-Za-z0-9._%+-]+@group\.calendar\.google\.com$/;
      const calendarAccount = "corelabfcu@gmail.com";
      const calendarPresentation = Object.freeze({
        instrument: {
          order: 2,
          apiKind: "booking",
          title: "Instrument Reservation",
          mode: "WEEK",
          action: "Create instrument booking",
          eventTitle: "[Instrument] Instrument name - Member name",
          eventDetails: "Instrument:\nMember:\nSample or project:\nNotes:",
        },
        leave: {
          order: 3,
          title: "Leave Schedule",
          mode: "MONTH",
          action: "Submit leave schedule",
          eventTitle: "[Leave] Member name - Leave type",
          eventDetails: "Member:\nLeave type:\nReason or handover note:\nEmergency contact if needed:",
        },
        meeting: {
          order: 1,
          title: "Lab Meetings",
          mode: "MONTH",
          action: "Add meeting",
          eventTitle: "[Meeting] Topic",
          eventDetails: "Organizer:\nLocation or Google Meet:\nParticipants:\nAgenda:",
        },
      });

      const calendarUrl = (base, parameters) => {
        const url = new URL(base);
        Object.entries(parameters).forEach(([key, value]) => url.searchParams.set(key, value));
        return url.href;
      };

      const calendarDateKey = (date) => [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-");

      const localCalendarDate = (value) => {
        const text = String(value || "");
        const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
        if (dateOnly) return new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]));
        const parsed = new Date(text);
        return Number.isNaN(parsed.getTime()) ? null : parsed;
      };

      const startOfCalendarWeek = (value) => {
        const start = new Date(value.getFullYear(), value.getMonth(), value.getDate());
        start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
        return start;
      };

      const calendarRange = (anchor, mode) => {
        if (mode === "WEEK") {
          const start = startOfCalendarWeek(anchor);
          const end = new Date(start);
          end.setDate(end.getDate() + 7);
          return { start, end, cells: 7 };
        }
        const monthStart = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
        const start = startOfCalendarWeek(monthStart);
        const end = new Date(start);
        end.setDate(end.getDate() + 42);
        return { start, end, cells: 42 };
      };

      const fetchCalendarEvents = async (kind, start, end) => {
        if (!syncApiUrl) throw new Error("The calendar service is not configured.");
        const token = await auth.currentUser?.getIdToken();
        if (!token) throw new Error("Please sign in again to load calendar events.");
        const url = new URL(`${syncApiUrl}/api/calendars/events`);
        url.searchParams.set("kind", kind);
        url.searchParams.set("start", start.toISOString());
        url.searchParams.set("end", end.toISOString());
        const response = await fetch(url, {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(String(data.error || "Calendar events could not be loaded."));
        return Array.isArray(data.events) ? data.events : [];
      };

      const calendarEventNode = (event) => {
        const item = document.createElement("div");
        item.className = "member-calendar-event";
        const start = localCalendarDate(event.start);
        const time = event.allDay || !start
          ? "All day"
          : new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(start);
        item.append(createText("span", time, "member-calendar-event-time"));
        item.append(createText("span", String(event.title || "Untitled event"), "member-calendar-event-title"));
        if (event.reporter) item.append(createText("span", `Presenter: ${event.reporter}`, "member-calendar-event-reporter"));
        if (event.location) item.title = `${event.title} - ${event.location}`;
        return item;
      };

      const eventOccursOn = (event, day) => {
        const start = localCalendarDate(event.start);
        const end = localCalendarDate(event.end);
        if (!start) return false;
        const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate());
        const dayEnd = new Date(dayStart);
        dayEnd.setDate(dayEnd.getDate() + 1);
        const eventEnd = end && end > start ? end : new Date(start.getTime() + 60 * 60 * 1000);
        return start < dayEnd && eventEnd > dayStart;
      };

      const renderCalendarGrid = (surface, presentation, anchor, range, events) => {
        surface.replaceChildren();
        const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
        const grid = document.createElement("div");
        grid.className = `member-native-calendar-grid is-${presentation.mode.toLowerCase()}`;
        grid.setAttribute("role", "grid");
        weekdays.forEach((weekday) => grid.append(createText("div", weekday, "member-calendar-weekday")));
        const todayKey = calendarDateKey(new Date());
        for (let offset = 0; offset < range.cells; offset += 1) {
          const day = new Date(range.start);
          day.setDate(day.getDate() + offset);
          const cell = document.createElement("section");
          cell.className = "member-calendar-day";
          cell.setAttribute("role", "gridcell");
          if (presentation.mode === "MONTH" && day.getMonth() !== anchor.getMonth()) cell.classList.add("is-outside");
          if (calendarDateKey(day) === todayKey) cell.classList.add("is-today");
          const heading = document.createElement("div");
          heading.className = "member-calendar-day-heading";
          heading.append(createText("span", new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(day)));
          cell.append(heading);
          const dayEvents = events.filter((event) => eventOccursOn(event, day));
          const eventList = document.createElement("div");
          eventList.className = "member-calendar-day-events";
          dayEvents.forEach((event) => eventList.append(calendarEventNode(event)));
          if (!dayEvents.length) eventList.append(createText("span", "No events", "member-calendar-empty-day"));
          cell.append(eventList);
          grid.append(cell);
        }
        surface.append(grid);
      };

      const mountCalendarSurface = (card, kind, presentation) => {
        const calendar = document.createElement("div");
        calendar.className = "member-native-calendar";
        const toolbar = document.createElement("div");
        toolbar.className = "member-calendar-toolbar";
        const navigation = document.createElement("div");
        navigation.className = "member-calendar-navigation";
        const previous = createText("button", "Previous", "btn btn-secondary member-calendar-nav");
        const today = createText("button", "Today", "btn btn-secondary member-calendar-nav");
        const next = createText("button", "Next", "btn btn-secondary member-calendar-nav");
        [previous, today, next].forEach((button) => { button.type = "button"; });
        const period = createText("strong", "", "member-calendar-period");
        navigation.append(previous, today, next, period);
        const state = createText("p", "Loading events...", "member-calendar-state");
        state.setAttribute("aria-live", "polite");
        toolbar.append(navigation, state);
        const surface = document.createElement("div");
        surface.className = "member-calendar-surface";
        calendar.append(toolbar, surface);
        card.append(calendar);

        let anchor = new Date();
        const load = async () => {
          const range = calendarRange(anchor, presentation.mode);
          period.textContent = presentation.mode === "WEEK"
            ? `${new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(range.start)} - ${new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(range.end.getTime() - 86400000))}`
            : new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(anchor);
          state.textContent = "Loading events...";
          surface.replaceChildren(createText("p", "Loading calendar...", "member-calendar-loading"));
          try {
            const events = await fetchCalendarEvents(presentation.apiKind || kind, range.start, range.end);
            renderCalendarGrid(surface, presentation, anchor, range, events);
            state.textContent = `${events.length} event${events.length === 1 ? "" : "s"}`;
            state.dataset.tone = "success";
          } catch (error) {
            surface.replaceChildren(createText("p", String(error?.message || "Calendar events could not be loaded."), "member-calendar-error"));
            state.textContent = "Unable to load events";
            state.dataset.tone = "error";
          }
        };
        previous.addEventListener("click", () => {
          anchor = presentation.mode === "WEEK"
            ? new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate() - 7)
            : new Date(anchor.getFullYear(), anchor.getMonth() - 1, 1);
          load();
        });
        today.addEventListener("click", () => { anchor = new Date(); load(); });
        next.addEventListener("click", () => {
          anchor = presentation.mode === "WEEK"
            ? new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate() + 7)
            : new Date(anchor.getFullYear(), anchor.getMonth() + 1, 1);
          load();
        });
        return load();
      };

      let calendarsLoaded = false;
      const renderCalendars = async (force = false) => {
        const list = document.querySelector("[data-calendar-list]");
        if (!list) return;
        if (calendarsLoaded && !force) return;
        const snapshot = await dbSdk.getDocs(dbSdk.collection(db, "calendars"));
        const calendars = snapshot.docs
          .map((item) => ({ key: item.id, ...item.data() }))
          .filter((item) => item.active === true && calendarPresentation[item.key] && calendarIdPattern.test(String(item.calendarId || "")))
          .sort((a, b) => calendarPresentation[a.key].order - calendarPresentation[b.key].order);
        list.replaceChildren();
        if (!calendars.length) {
          list.append(createText("p", "No protected calendars are configured yet. An administrator can add them below.", "muted"));
          return;
        }
        const calendarLoads = [];
        calendars.forEach((calendar) => {
          const presentation = calendarPresentation[calendar.key];
          const calendarId = String(calendar.calendarId);
          const card = document.createElement("article");
          card.className = `member-calendar-card member-calendar-${calendar.key}`;
          const header = document.createElement("header");
          header.className = "member-calendar-card-head";
          const copy = document.createElement("div");
          copy.append(createText("h3", presentation.title));
          const actions = document.createElement("div");
          actions.className = "member-calendar-actions";
          const createLink = createText("a", presentation.action, "btn btn-primary");
          createLink.href = calendarUrl("https://calendar.google.com/calendar/render", {
            action: "TEMPLATE",
            text: presentation.eventTitle,
            details: presentation.eventDetails,
            add: calendarId,
            ctz: "Asia/Taipei",
            authuser: calendarAccount,
          });
          createLink.target = "_blank";
          createLink.rel = "noopener noreferrer";
          const openLink = createText("a", "Open in Google Calendar", "btn btn-secondary");
          openLink.href = calendarUrl("https://calendar.google.com/calendar/r", { cid: calendarId, authuser: calendarAccount });
          openLink.target = "_blank";
          openLink.rel = "noopener noreferrer";
          actions.append(createLink, openLink);
          header.append(copy, actions);
          card.append(header);
          list.append(card);
          calendarLoads.push(mountCalendarSurface(card, calendar.key, presentation));
        });
        await Promise.allSettled(calendarLoads);
        calendarsLoaded = true;
      };
      loadMemberCalendars = renderCalendars;

      const announcementTrack = document.querySelector("[data-announcement-list]");
      const announcementPosition = document.querySelector("[data-announcement-position]");
      const announcementControls = Array.from(document.querySelectorAll("[data-announcement-scroll]"));
      const announcementStep = () => {
        const card = announcementTrack?.querySelector(".member-card");
        if (!announcementTrack || !card) return 0;
        const gap = Number.parseFloat(getComputedStyle(announcementTrack).gap || "0");
        return card.getBoundingClientRect().width + gap;
      };
      const updateAnnouncementCarousel = () => {
        if (!announcementTrack) return;
        const cards = Array.from(announcementTrack.querySelectorAll(".member-card"));
        const step = announcementStep();
        const index = step ? Math.min(cards.length, Math.max(1, Math.round(announcementTrack.scrollLeft / step) + 1)) : 1;
        const maxScroll = Math.max(0, announcementTrack.scrollWidth - announcementTrack.clientWidth - 2);
        if (announcementPosition) announcementPosition.textContent = cards.length ? `${index} / ${cards.length}` : "";
        announcementControls.forEach((control) => {
          const direction = Number(control.dataset.announcementScroll || 1);
          control.disabled = !cards.length || (direction < 0 ? announcementTrack.scrollLeft <= 2 : announcementTrack.scrollLeft >= maxScroll);
        });
      };
      announcementControls.forEach((control) => control.addEventListener("click", () => {
        const step = announcementStep();
        if (announcementTrack && step) {
          announcementTrack.scrollBy({ left: Number(control.dataset.announcementScroll || 1) * step, behavior: "smooth" });
        }
      }));
      announcementTrack?.addEventListener("scroll", updateAnnouncementCarousel, { passive: true });
      announcementTrack?.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        const step = announcementStep();
        if (!step) return;
        event.preventDefault();
        announcementTrack.scrollBy({ left: (event.key === "ArrowLeft" ? -1 : 1) * step, behavior: "smooth" });
      });
      window.addEventListener("resize", updateAnnouncementCarousel);

      const renderAnnouncements = async () => {
        const list = document.querySelector("[data-announcement-list]");
        if (!list) return;
        const snapshot = await dbSdk.getDocs(dbSdk.query(dbSdk.collection(db, "announcements"), dbSdk.orderBy("createdAt", "desc"), dbSdk.limit(30)));
        list.replaceChildren();
        if (snapshot.empty) {
          list.append(createText("p", "No announcements have been posted yet.", "muted"));
          updateAnnouncementCarousel();
          return;
        }
        snapshot.forEach((item) => {
          const data = item.data();
          const card = document.createElement("article");
          card.className = "member-card";
          const body = createText("p", "");
          appendTextWithLinks(body, data.body);
          card.append(createText("p", formatDate(data.createdAt), "member-card-meta"), createText("h3", data.title || "Announcement"), body);
          if (currentIsAdmin) {
            const syncLabel = data.syncStatus === "synced" ? "Discord: Synced" : data.syncStatus === "failed" ? "Discord: Failed" : "Discord: Pending";
            card.append(createText("p", syncLabel, `member-sync-status is-${data.syncStatus || "pending"}`));
            const actions = document.createElement("div");
            actions.className = "member-resource-actions";
            const retry = createText("button", data.syncStatus === "synced" ? "Update Discord" : "Sync to Discord", "btn btn-secondary");
            retry.type = "button";
            retry.addEventListener("click", async () => {
              retry.disabled = true;
              try {
                await publishAnnouncementToDiscord(item, data);
                setStatus("Announcement synchronized with Discord.", "success");
              } catch (error) {
                setStatus(String(error?.message || "Discord synchronization failed."), "error");
              }
              await renderAnnouncements();
            });
            const remove = createText("button", "Delete", "member-delete");
            remove.type = "button";
            remove.addEventListener("click", async () => {
              if (!window.confirm("Delete this announcement?")) return;
              remove.disabled = true;
              try {
                await callSyncApi(item.id, "DELETE", { discordMessageId: String(data.discordMessageId || "") });
                await dbSdk.deleteDoc(item.ref);
                await renderAnnouncements();
                setStatus("Announcement removed from the portal and Discord.", "success");
              } catch (error) {
                remove.disabled = false;
                setStatus(String(error?.message || "The announcement could not be deleted from Discord."), "error");
              }
            });
            actions.append(retry, remove);
            card.append(actions);
          }
          list.append(card);
        });
        requestAnimationFrame(updateAnnouncementCarousel);
      };

      // Experiment records are read live from Notion through the sync API, so
      // the portal never holds a second copy that could drift.
      let experimentRecords = [];

      let resourceRecords = [];
      let resourceTreeLoaded = false;

      const fetchExperimentRecords = async () => {
        if (!syncApiUrl) throw new Error("The experiment record service is not configured.");
        const token = await auth.currentUser?.getIdToken();
        if (!token) throw new Error("Please sign in again to load experiment records.");
        const response = await fetch(`${syncApiUrl}/api/experiments`, {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(String(data.error || "Experiment records could not be loaded."));
        return Array.isArray(data.experiments) ? data.experiments : [];
      };

      const fetchResourceRecords = async () => {
        const snapshot = await dbSdk.getDocs(dbSdk.query(dbSdk.collection(db, "resources"), dbSdk.orderBy("createdAt", "desc"), dbSdk.limit(100)));
        return snapshot.docs
          .map((item) => ({ id: item.id, ref: item.ref, ...item.data() }))
          .filter((item) => item.category !== "presentation-schedule");
      };

      const experimentStudentName = (record) => {
        const raw = String(record.studentName || record.student || record.uploader || "Unknown student").trim();
        return raw
          .replace(/\s*[\(\uFF08][^\)\uFF09]{1,16}[\)\uFF09]\s*$/, "")
          .replace(/#\d{4,6}$/, "")
          .trim() || "Unknown student";
      };

      const isCoreLabUpload = (record, student) => {
        const value = `${student} ${String(record.uploader || "")}`.toLowerCase();
        return /(^|\s)(core\s*lab|corelab|yc|yu[- ]?chung\s+chang)(\s|$)/i.test(value)
          || value.includes("corelabfcu@gmail.com")
          || value.includes(".sathla");
      };

      const renderFolderFile = (label, meta = "", url = "") => {
        const item = document.createElement("article");
        item.className = "member-folder-file";
        const safeUrl = secureHttpsUrl(url);
        const content = safeUrl ? createText("a", label, "member-folder-file-link") : createText("strong", label, "member-folder-file-label");
        if (safeUrl) {
          content.href = safeUrl;
          content.target = "_blank";
          content.rel = "noopener noreferrer";
        }
        item.append(content);
        if (meta) item.append(createText("span", meta, "member-folder-file-meta"));
        return item;
      };

      const renderFolderView = (section, title, entries, emptyMessage) => {
        const view = document.createElement("section");
        view.className = "member-folder-section";
        view.dataset.resourceFolderSection = section;
        view.id = `member-resource-view-${section}`;
        view.setAttribute("aria-label", title);
        const grid = document.createElement("div");
        grid.className = "member-folder-grid";
        const contents = document.createElement("section");
        contents.className = "member-folder-contents";
        contents.hidden = true;
        const renderContents = (folderTitle, files) => {
          contents.replaceChildren(createText("h3", folderTitle));
          const fileList = document.createElement("div");
          fileList.className = "member-folder-file-list";
          if (!files.length) fileList.append(createText("p", emptyMessage, "muted"));
          files.forEach((file) => fileList.append(file));
          contents.append(fileList);
          contents.hidden = false;
        };
        entries.forEach((entry) => {
          const card = document.createElement("article");
          card.className = "member-folder-card";
          const button = createText("button", entry.label, "member-folder-button");
          button.type = "button";
          button.addEventListener("click", () => renderContents(entry.label, entry.files));
          card.append(button, createText("span", `${entry.files.length} item${entry.files.length === 1 ? "" : "s"}`, "member-folder-count"));
          grid.append(card);
        });
        if (!entries.length) grid.append(createText("p", emptyMessage, "muted"));
        view.append(grid, contents);
        return view;
      };

      const renderMemberResourceFolderViews = () => {
        const host = document.querySelector("[data-member-resource-tree]");
        if (!host) return;
        const experimentGroups = new Map();
        experimentRecords.forEach((record) => {
          const student = experimentStudentName(record);
          const folder = isCoreLabUpload(record, student) ? "CORE LAB" : student;
          if (!experimentGroups.has(folder)) experimentGroups.set(folder, []);
          const meta = [record.date, record.instrument, record.sample].filter(Boolean).join(" \u00b7 ");
          experimentGroups.get(folder).push(renderFolderFile(record.filename || "Untitled experiment", meta, record.driveUrl));
        });
        const experimentEntries = Array.from(experimentGroups.entries())
          .sort(([a], [b]) => a === "CORE LAB" ? -1 : b === "CORE LAB" ? 1 : a.localeCompare(b))
          .map(([label, files]) => ({ label, files }));

        const resourceGroups = new Map();
        resourceRecords.forEach((record) => {
          const category = String(record.category || "General").trim() || "General";
          if (!resourceGroups.has(category)) resourceGroups.set(category, []);
          resourceGroups.get(category).push(renderFolderFile(record.title || "Laboratory resource", record.description || "", record.url));
        });
        const resourceEntries = Array.from(resourceGroups.entries())
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([label, files]) => ({ label, files }));

        host.replaceChildren(
          renderFolderView("experiments", "Experiment Data", experimentEntries, "No experiment records have been uploaded yet."),
          renderFolderView("links", "Laboratory Resources", resourceEntries, "No laboratory resources have been added yet."),
          renderFolderView("roadmap", "Student Roadmap", [{
            label: "Student Roadmap",
            files: [renderFolderFile("Open protected roadmap", "Undergraduate research and graduate admission planning")],
          }], "The student roadmap is not available yet."),
        );
        activateResourceSubtab(activeResourceSubtab);
      };

      const renderMemberResourceTree = async () => {
        const host = document.querySelector("[data-member-resource-tree]");
        const state = document.querySelector("[data-member-resource-tree-state]");
        if (!host || host.dataset.loading === "true") return;
        host.dataset.loading = "true";
        if (state) state.textContent = "Loading member resources...";
        try {
          [experimentRecords, resourceRecords] = await Promise.all([fetchExperimentRecords(), fetchResourceRecords()]);
          renderMemberResourceFolderViews();
          resourceTreeLoaded = true;
          host.hidden = false;
          host.dataset.loaded = "true";
          if (state) state.hidden = true;
        } catch (error) {
          if (state) state.textContent = friendlyError(error);
        } finally {
          host.dataset.loading = "false";
        }
      };
      loadMemberResourceTree = renderMemberResourceTree;

      const renderExperiments = async () => {
        try {
          experimentRecords = await fetchExperimentRecords();
          if (resourceTreeLoaded) renderMemberResourceFolderViews();
        } catch (error) {
          console.error("[member-portal] experiment records", error);
        }
      };

      const renderResources = async () => {
        try {
          resourceRecords = await fetchResourceRecords();
          if (resourceTreeLoaded) renderMemberResourceFolderViews();
        } catch (error) {
          console.error("[member-portal] resources", error);
        }
      };

      const renderInvites = async () => {
        const list = document.querySelector("[data-member-invite-list]");
        if (!list || !currentIsAdmin) return;
        const snapshot = await dbSdk.getDocs(dbSdk.collection(db, "memberInvites"));
        const invites = snapshot.docs
          .map((item) => ({ id: item.id, ref: item.ref, ...item.data() }))
          .sort((a, b) => String(a.email || "").localeCompare(String(b.email || "")));
        list.replaceChildren();
        if (!invites.length) {
          list.append(createText("p", "No addresses are awaiting their first sign-in.", "muted"));
          return;
        }
        invites.forEach((invite) => {
          const row = document.createElement("article");
          row.className = "member-approval-row";
          const identity = document.createElement("div");
          identity.append(
            createText("strong", invite.displayName || invite.email || "Pre-approved member"),
            createText("span", `${invite.email || ""} - activates automatically on first sign-in`, "muted"),
          );
          const remove = createText("button", "Remove approval", "btn btn-secondary");
          remove.type = "button";
          remove.addEventListener("click", async () => {
            if (!window.confirm(`Remove pre-approval for ${invite.email || "this account"}?`)) return;
            remove.disabled = true;
            try {
              await dbSdk.deleteDoc(invite.ref);
              await renderInvites();
              setStatus("Pre-approved address removed.", "success");
            } catch (error) {
              setStatus(friendlyError(error), "error");
              remove.disabled = false;
            }
          });
          row.append(identity, remove);
          list.append(row);
        });
      };

      const renderMembers = async () => {
        const list = document.querySelector("[data-member-list]");
        if (!list || !currentIsAdmin) return;
        const snapshot = await dbSdk.getDocs(dbSdk.collection(db, "members"));
        const members = snapshot.docs.map((item) => ({ id: item.id, ref: item.ref, ...item.data() })).sort((a, b) => String(a.email || "").localeCompare(String(b.email || "")));
        list.replaceChildren();
        if (!members.length) {
          list.append(createText("p", "No member accounts have signed in yet.", "muted"));
          return;
        }
        members.forEach((member) => {
          const isCurrentAccount = member.id === auth.currentUser?.uid;
          const row = document.createElement("article");
          row.className = "member-approval-row";
          const identity = document.createElement("div");
          identity.append(createText("strong", member.displayName || member.email || "Member"), createText("span", `${member.email || ""}${isCurrentAccount ? " (current account)" : ""}`, "muted"));
          const controls = document.createElement("div");
          controls.className = "member-approval-controls";
          const role = document.createElement("select");
          role.setAttribute("aria-label", `Role for ${member.email || "member"}`);
          [{ value: "member", label: "Member" }, { value: "admin", label: "Administrator" }].forEach((choice) => {
            const option = document.createElement("option");
            option.value = choice.value;
            option.textContent = choice.label;
            option.selected = member.role === choice.value;
            role.append(option);
          });
          const toggle = createText("button", member.active ? "Deactivate" : "Approve", member.active ? "btn btn-secondary" : "btn btn-primary");
          toggle.type = "button";
          role.disabled = isCurrentAccount;
          toggle.disabled = isCurrentAccount;
          toggle.addEventListener("click", async () => {
            toggle.disabled = true;
            try {
              await dbSdk.updateDoc(member.ref, { active: !member.active, role: role.value, updatedAt: dbSdk.serverTimestamp() });
              if (member.active && member.email) {
                await dbSdk.deleteDoc(dbSdk.doc(db, "memberInvites", normalizeEmail(member.email)));
              }
              await Promise.all([renderMembers(), renderInvites()]);
            } catch (error) {
              setStatus(friendlyError(error), "error");
              toggle.disabled = false;
            }
          });
          role.addEventListener("change", async () => {
            role.disabled = true;
            await dbSdk.updateDoc(member.ref, { role: role.value, updatedAt: dbSdk.serverTimestamp() });
            await renderMembers();
          });
          controls.append(role, toggle);
          row.append(identity, controls);
          list.append(row);
        });
      };

      const bindAdminForms = (user) => {
        const inviteForm = document.querySelector("[data-member-invite-form]");
        inviteForm?.addEventListener("submit", async (event) => {
          event.preventDefault();
          const submit = inviteForm.querySelector('button[type="submit"]');
          submit.disabled = true;
          const values = new FormData(inviteForm);
          const email = normalizeEmail(values.get("email"));
          const displayName = String(values.get("displayName") || "").trim();
          try {
            if (!approvedAddressPattern.test(email)) throw new Error("invalid-address");
            const inviteRef = dbSdk.doc(db, "memberInvites", email);
            if ((await dbSdk.getDoc(inviteRef)).exists()) throw new Error("existing-invite");
            await dbSdk.setDoc(inviteRef, {
              email,
              displayName,
              active: true,
              role: "member",
              createdAt: dbSdk.serverTimestamp(),
              createdBy: user.uid,
            });
            inviteForm.reset();
            await renderInvites();
            setStatus(`${email} is pre-approved for member access.`, "success");
          } catch (error) {
            if (error?.message === "invalid-address") setStatus("Enter a valid @gmail.com or @nycu.edu.tw address.", "error");
            else if (error?.message === "existing-invite") setStatus("That address is already pre-approved.", "warning");
            else setStatus(friendlyError(error), "error");
          } finally {
            submit.disabled = false;
          }
        });

        const announcementForm = document.querySelector("[data-announcement-form]");
        announcementForm?.addEventListener("submit", async (event) => {
          event.preventDefault();
          const submit = announcementForm.querySelector('button[type="submit"]');
          submit.disabled = true;
          const values = new FormData(announcementForm);
          try {
            const title = String(values.get("title") || "").trim();
            const body = String(values.get("body") || "").trim();
            const itemRef = await dbSdk.addDoc(dbSdk.collection(db, "announcements"), {
              title,
              body,
              createdAt: dbSdk.serverTimestamp(),
              createdBy: user.uid,
              updatedAt: dbSdk.serverTimestamp(),
              syncStatus: "pending",
              syncError: "",
              discordMessageId: "",
              discordChannelId: "",
            });
            announcementForm.reset();
            try {
              await publishAnnouncementToDiscord({ id: itemRef.id, ref: itemRef }, { title, body });
              setStatus("Announcement published to the portal and Discord.", "success");
            } catch (syncError) {
              setStatus(`Announcement saved, but Discord sync needs attention: ${String(syncError?.message || "Unknown error")}`, "error");
            }
            await renderAnnouncements();
          } catch (error) {
            setStatus(friendlyError(error), "error");
          } finally {
            submit.disabled = false;
          }
        });

        const resourceForm = document.querySelector("[data-resource-form]");
        resourceForm?.addEventListener("submit", async (event) => {
          event.preventDefault();
          const submit = resourceForm.querySelector('button[type="submit"]');
          submit.disabled = true;
          const values = new FormData(resourceForm);
          const url = String(values.get("url") || "").trim();
          try {
            const parsedUrl = new URL(url);
            if (parsedUrl.protocol !== "https:") throw new Error("invalid-url");
            await dbSdk.addDoc(dbSdk.collection(db, "resources"), { title: String(values.get("title") || "").trim(), description: String(values.get("description") || "").trim(), category: String(values.get("category") || "Resource").trim() || "Resource", url, createdAt: dbSdk.serverTimestamp(), createdBy: user.uid });
            resourceForm.reset();
            await renderResources();
          } catch (error) {
            setStatus(error?.message === "invalid-url" ? "Resource links must use a secure HTTPS address." : friendlyError(error), "error");
          } finally {
            submit.disabled = false;
          }
        });

        const scheduleForm = document.querySelector("[data-presentation-schedule-form]");
        if (scheduleForm) {
          scheduleForm.addEventListener("submit", async (event) => {
            event.preventDefault();
            const submit = scheduleForm.querySelector('button[type="submit"]');
            const textarea = scheduleForm.querySelector('textarea[name="schedule"]');
            submit.disabled = true;
            try {
              if (!currentIsAdmin) throw new Error("Only an administrator can publish the schedule.");
              const parsed = JSON.parse(String(textarea?.value || ""));
              const expectedDates = fallPresentationDates;
              const rows = Array.isArray(parsed.rows) ? parsed.rows : [];
              if (rows.length !== expectedDates.length || rows.some((row, index) => row.date !== expectedDates[index]
                || !Array.isArray(row.graduate) || !Array.isArray(row.undergraduate))) {
                throw new Error("Enter all Fall 2026 dates in order, with graduate and undergraduate lists for each date.");
              }
              for (const row of rows) {
                for (const person of [...row.graduate, ...row.undergraduate]) {
                  if (!person || (!String(person.zh || "").trim() && !String(person.en || "").trim())) {
                    throw new Error("Every presenter needs a name.");
                  }
                  const papers = Array.isArray(person.presentations)
                    ? person.presentations
                    : (person.presentation ? [person.presentation] : []);
                  for (const paper of papers) {
                    if (paper.url && !secureHttpsUrl(paper.url)) throw new Error("Reading links must use secure HTTPS URLs.");
                  }
                }
              }
              const references = rows.flatMap((row) => ["graduate", "undergraduate"].flatMap((role) =>
                row[role].map((person, index) => ({
                  row,
                  role,
                  person,
                  order: index + 1,
                  ref: dbSdk.doc(db, "resources", `schedule-2026-${presentationRecordDate(row.date).replace("/", "-")}-${role}-${index + 1}`),
                }))));
              const existing = await Promise.all(references.map(({ ref }) => dbSdk.getDoc(ref)));
              if (existing.some((item) => item.exists() && item.data()?.category !== "presentation-schedule")) {
                throw new Error("A resource already uses one of the schedule records. Contact the portal administrator.");
              }
              const batch = dbSdk.writeBatch(db);
              references.forEach(({ row, role, person, order, ref }, index) => {
                const prior = existing[index].data() || {};
                const month = Number(row.date.split("/")[0]);
                const monthName = new Intl.DateTimeFormat("en", { month: "long" }).format(new Date(2026, month - 1, 1));
                const firstPaper = (Array.isArray(person.presentations) ? person.presentations : (person.presentation ? [person.presentation] : []))
                  .find((paper) => secureHttpsUrl(paper?.url));
                batch.set(ref, {
                  title: `${monthName} 2026 · ${row.date} · ${person.zh || person.en}`,
                  description: JSON.stringify({ date: row.date, role, order, person }),
                  category: "presentation-schedule",
                  url: firstPaper?.url || "https://sathla7832.github.io/core-lab-site/research-map.html",
                  createdAt: prior.createdAt || dbSdk.serverTimestamp(),
                  createdBy: prior.createdBy || user.uid,
                });
              });
              await batch.commit();
              textarea.value = "";
              const scheduleHost = document.querySelector("[data-member-report-schedule-table]");
              if (scheduleHost) scheduleHost.dataset.loaded = "false";
              await loadMemberReportSchedule();
              setStatus("Fall 2026 presentation schedule published to approved members.", "success");
            } catch (error) {
              setStatus(error instanceof SyntaxError ? "The schedule must be valid JSON." : friendlyError(error), "error");
            } finally {
              submit.disabled = false;
            }
          });
        }

        const calendarForm = document.querySelector("[data-calendar-form]");
        calendarForm?.addEventListener("submit", async (event) => {
          event.preventDefault();
          const submit = calendarForm.querySelector('button[type="submit"]');
          submit.disabled = true;
          const values = new FormData(calendarForm);
          const calendarKey = String(values.get("calendarKey") || "");
          const calendarId = String(values.get("calendarId") || "").trim();
          try {
            if (!calendarPresentation[calendarKey] || !calendarIdPattern.test(calendarId)) throw new Error("invalid-calendar");
            await dbSdk.setDoc(dbSdk.doc(db, "calendars", calendarKey), {
              calendarId,
              active: values.get("active") === "on",
              updatedAt: dbSdk.serverTimestamp(),
              updatedBy: user.uid,
            });
            calendarForm.reset();
            calendarForm.querySelector('[name="active"]').checked = true;
            await renderCalendars(true);
            setStatus("Protected calendar setting saved.", "success");
          } catch (error) {
            setStatus(error?.message === "invalid-calendar" ? "Enter a valid Google group calendar ID." : friendlyError(error), "error");
          } finally {
            submit.disabled = false;
          }
        });
      };

      authSdk.onAuthStateChanged(auth, async (user) => {
        if (!user) {
          if (portalPage) window.location.replace("member-login.html");
          else setStatus("Sign in to continue.");
          return;
        }
        if (loginPage) {
          window.location.replace("member-portal.html");
          return;
        }
        // Firestore is only needed for an authenticated portal session.  Keep
        // the sign-in screen responsive by fetching it after auth restores.
        try {
          await loadDatabase();
          document.querySelector("[data-member-account]")?.removeAttribute("hidden");
          const name = document.querySelector("[data-member-name]");
          if (name) name.textContent = user.displayName || user.email || "Signed-in member";
          const memberRef = dbSdk.doc(db, "members", user.uid);
          const email = normalizeEmail(user.email);
          const inviteRef = email ? dbSdk.doc(db, "memberInvites", email) : null;
          const [inviteSnapshot, initialMemberSnapshot] = await Promise.all([
            inviteRef ? dbSdk.getDoc(inviteRef) : Promise.resolve(null),
            dbSdk.getDoc(memberRef),
          ]);
          const hasInvite = Boolean(
            inviteSnapshot?.exists()
            && inviteSnapshot.data()?.active === true
            && normalizeEmail(inviteSnapshot.data()?.email) === email
            && inviteSnapshot.data()?.role === "member"
          );
          let memberSnapshot = initialMemberSnapshot;
          if (!memberSnapshot.exists()) {
            await dbSdk.setDoc(memberRef, { email: user.email || "", displayName: user.displayName || "", active: hasInvite, role: "member", createdAt: dbSdk.serverTimestamp() });
            // Account approval remains in Firestore; this protected backend call
            // only alerts the administrator that a new account is awaiting review.
            if (resourceApiUrl) {
              try {
                const token = await user.getIdToken();
                const response = await fetch(`${resourceApiUrl}/api/member-signups`, {
                  method: "POST",
                  headers: { Authorization: `Bearer ${token}` },
                });
                if (!response.ok) console.warn("Portal signup notification was not delivered.");
              } catch (error) {
                console.warn("Portal signup notification failed.", error);
              }
            }
            memberSnapshot = await dbSdk.getDoc(memberRef);
          } else if (memberSnapshot.data()?.active !== true && hasInvite) {
            await dbSdk.updateDoc(memberRef, { active: true, updatedAt: dbSdk.serverTimestamp() });
            memberSnapshot = await dbSdk.getDoc(memberRef);
          }
          if (hasInvite && inviteRef && memberSnapshot.data()?.active === true) {
            await dbSdk.deleteDoc(inviteRef);
          }
          const member = memberSnapshot.exists() ? memberSnapshot.data() : {};
          if (member.active !== true) {
            document.querySelector("[data-member-denied]")?.removeAttribute("hidden");
            setStatus("Signed in - administrator approval is required.", "warning");
            return;
          }
          currentIsAdmin = member.role === "admin";
          document.querySelector("[data-member-content]")?.removeAttribute("hidden");
          const adminTab = document.querySelector("[data-member-admin-tab]");
          if (adminTab) adminTab.hidden = !currentIsAdmin;
          const scheduleForm = document.querySelector("[data-presentation-schedule-form]");
          if (scheduleForm) scheduleForm.hidden = !currentIsAdmin;
          activatePortalTab("report-schedule");
          setStatus(currentIsAdmin ? "Administrator access verified." : "Member access verified.", "success");
          if (currentIsAdmin) bindAdminForms(user);
          await Promise.all([
            renderAnnouncements(),
            currentIsAdmin ? renderMembers() : Promise.resolve(),
            currentIsAdmin ? renderInvites() : Promise.resolve(),
          ]);
        } catch (error) {
          setStatus(friendlyError(error), "error");
        }
      });
    })().catch((error) => {
      console.error("[member-portal] Initialization failed", error);
      setStatus("Sign-in is unavailable. Check your connection and reload this page.", "error");
      const retry = document.createElement("button");
      retry.className = "btn btn-secondary";
      retry.textContent = "Reload page";
      retry.addEventListener("click", () => location.reload());
      const signIn = document.querySelector("[data-member-sign-in]");
      if (signIn) signIn.replaceWith(retry);
      else statusElement.after(retry);
    });
  }
}
