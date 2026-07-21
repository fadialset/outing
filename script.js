(() => {
  const config = window.DATE_CONFIG || {};

  const state = {
    day: null,
    time: null,
    activity: null,
    note: "",
  };

  const panels = {
    ask: document.getElementById("step-ask"),
    approved: document.getElementById("step-approved"),
    day: document.getElementById("step-day"),
    activity: document.getElementById("step-activity"),
    confirm: document.getElementById("step-confirm"),
    done: document.getElementById("step-done"),
  };

  const btnYes = document.getElementById("btn-yes");
  const btnNo = document.getElementById("btn-no");
  const noHint = document.getElementById("no-hint");
  const approvedNext = document.getElementById("approved-next");
  const dayGrid = document.getElementById("day-grid");
  const dayNext = document.getElementById("day-next");
  const timeSection = document.getElementById("time-section");
  const timeLabel = document.getElementById("time-label");
  const timeNote = document.getElementById("time-note");
  const timeGrid = document.getElementById("time-grid");
  const activityNext = document.getElementById("activity-next");
  const summary = document.getElementById("summary");
  const note = document.getElementById("note");
  const confirmBack = document.getElementById("confirm-back");
  const btnSend = document.getElementById("btn-send");
  const formStatus = document.getElementById("form-status");
  const finalRecap = document.getElementById("final-recap");

  /* ---------- days from this Friday onward ---------- */
  function startOfWeek(d) {
    const x = new Date(d);
    const day = (x.getDay() + 6) % 7;
    x.setHours(0, 0, 0, 0);
    x.setDate(x.getDate() - day);
    return x;
  }

  function addDays(d, n) {
    const x = new Date(d);
    x.setDate(x.getDate() + n);
    return x;
  }

  function fmtKey(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function thisFriday(from = new Date()) {
    const today = new Date(from);
    today.setHours(0, 0, 0, 0);
    const monday = startOfWeek(today);
    let friday = addDays(monday, 4);
    // If we're past this week's Friday, roll to next Friday
    if (today > friday) {
      friday = addDays(friday, 7);
    }
    return friday;
  }

  /** Sunday (0) or Mon–Thu after the weekend → evening only */
  function isEveningOnly(dateKey) {
    const d = new Date(dateKey + "T12:00:00");
    const friday = thisFriday();
    const saturday = addDays(friday, 1);
    const keyFri = fmtKey(friday);
    const keySat = fmtKey(saturday);
    return dateKey !== keyFri && dateKey !== keySat;
  }

  function timesForDay(dateKey) {
    if (isEveningOnly(dateKey)) {
      return ["17:00", "18:00", "19:00", "20:00", "21:00", "Surprise me"];
    }
    return [
      "Afternoon",
      "17:00",
      "18:00",
      "19:00",
      "20:00",
      "21:00",
      "Surprise me",
    ];
  }

  function updateDayNext() {
    dayNext.disabled = !(state.day && state.time);
  }

  function buildDays() {
    const friday = thisFriday();
    // Friday + next 13 days (two weeks of options)
    const show = Array.from({ length: 14 }, (_, i) => addDays(friday, i));

    dayGrid.innerHTML = "";
    show.forEach((d) => {
      const key = fmtKey(d);
      const eveningOnly = isEveningOnly(key);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "day";
      btn.dataset.date = key;
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", "false");
      btn.innerHTML = `
        <span class="day-name">${d.toLocaleDateString("en-GB", { weekday: "short" })}</span>
        <span class="day-date">${d.getDate()}</span>
        <span class="day-tag">${eveningOnly ? "after 17:00" : "flexible"}</span>
      `;
      btn.addEventListener("click", () => selectDay(key, btn));
      dayGrid.appendChild(btn);
    });
  }

  function renderTimes(dateKey) {
    timeSection.hidden = false;
    const eveningOnly = isEveningOnly(dateKey);
    timeLabel.textContent = "Preferred time";
    timeNote.textContent = eveningOnly
      ? "Sunday and later: after 17:00 only — management policy."
      : "Friday & Saturday: pick whatever suits you.";

    const options = timesForDay(dateKey);
    timeGrid.innerHTML = "";
    state.time = null;

    options.forEach((t) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "time-chip";
      btn.textContent = t;
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", "false");
      btn.addEventListener("click", () => {
        state.time = t;
        timeGrid.querySelectorAll(".time-chip").forEach((el) => {
          el.classList.toggle("is-selected", el === btn);
          el.setAttribute("aria-selected", el === btn ? "true" : "false");
        });
        updateDayNext();
      });
      timeGrid.appendChild(btn);
    });

    updateDayNext();
  }

  function selectDay(key, btn) {
    state.day = key;
    state.time = null;
    dayGrid.querySelectorAll(".day").forEach((el) => {
      el.classList.toggle("is-selected", el === btn);
      el.setAttribute("aria-selected", el === btn ? "true" : "false");
    });
    renderTimes(key);
  }

  /* ---------- escaping Deny — lives on <body> while fleeing ---------- */
  let fleeCount = 0;
  let lastFleeAt = 0;
  const noHome = btnNo.parentElement;
  const fleeLines = [
    "Nice try, Boss — denial isn’t in the budget.",
    "Policy update: Deny has been relocated.",
    "That button reports to Approve now.",
    "HR politely disagrees with this decision.",
    "Stubborn noted. Still requesting approval. 🤭",
    "Even management can’t catch this one.",
    "Request status: Deny is on leave.",
    "Your employee deserves this outing.",
    "Please go easy on her — and on Approve.",
    "Form REQ-047 does not accept rejection.",
  ];

  function viewportBox() {
    const vv = window.visualViewport;
    if (vv) {
      return {
        left: vv.offsetLeft,
        top: vv.offsetTop,
        width: vv.width,
        height: vv.height,
      };
    }
    return {
      left: 0,
      top: 0,
      width: window.innerWidth,
      height: window.innerHeight,
    };
  }

  function restoreDenyButton() {
    btnNo.classList.remove("is-fleeing");
    btnNo.style.left = "";
    btnNo.style.top = "";
    if (noHome && btnNo.parentElement !== noHome) {
      noHome.appendChild(btnNo);
    }
  }

  function fleeNo(point) {
    const now = Date.now();
    if (now - lastFleeAt < 260) return;
    lastFleeAt = now;

    fleeCount += 1;
    noHint.hidden = false;
    noHint.textContent = fleeLines[(fleeCount - 1) % fleeLines.length];
    noHint.classList.remove("pop-again");
    void noHint.offsetWidth;
    noHint.classList.add("pop-again");

    if (btnNo.parentElement !== document.body) {
      document.body.appendChild(btnNo);
    }

    const pad = 12;
    const w = btnNo.offsetWidth || 130;
    const h = btnNo.offsetHeight || 44;
    const vp = viewportBox();
    const minX = vp.left + pad;
    const minY = vp.top + pad;
    const maxX = Math.max(minX, vp.left + vp.width - w - pad);
    const maxY = Math.max(minY, vp.top + vp.height - h - pad);

    const px = point?.clientX ?? (minX + maxX) / 2;
    const py = point?.clientY ?? (minY + maxY) / 2;

    let x = minX;
    let y = minY;
    for (let i = 0; i < 14; i += 1) {
      x = minX + Math.random() * Math.max(1, maxX - minX);
      y = minY + Math.random() * Math.max(1, maxY - minY);
      if (Math.hypot(x + w / 2 - px, y + h / 2 - py) > 90) break;
    }

    btnNo.classList.add("is-fleeing");
    btnNo.style.left = `${Math.round(x)}px`;
    btnNo.style.top = `${Math.round(y)}px`;
  }

  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    btnNo.addEventListener("mouseenter", (e) => fleeNo(e));
  }

  btnNo.addEventListener(
    "touchstart",
    (e) => {
      e.preventDefault();
      fleeNo(e.touches[0] || e);
    },
    { passive: false }
  );

  btnNo.addEventListener("click", (e) => {
    e.preventDefault();
    fleeNo(e);
  });

  /* ---------- navigation ---------- */
  function showStep(name) {
    Object.entries(panels).forEach(([key, el]) => {
      const on = key === name;
      el.hidden = !on;
      el.classList.toggle("is-active", on);
      el.classList.toggle(
        "is-scrollable",
        on && (name === "activity" || name === "confirm" || name === "day")
      );
    });
  }

  btnYes.addEventListener("click", () => {
    restoreDenyButton();
    showStep("approved");
  });

  approvedNext.addEventListener("click", () => showStep("day"));

  document.querySelectorAll("[data-back]").forEach((btn) => {
    btn.addEventListener("click", () => showStep(btn.dataset.back));
  });

  dayNext.addEventListener("click", () => {
    if (!state.day || !state.time) return;
    showStep("activity");
  });

  document.querySelectorAll(".choice").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activity = btn.dataset.activity;
      document.querySelectorAll(".choice").forEach((el) => {
        el.setAttribute("aria-pressed", el === btn ? "true" : "false");
      });
      activityNext.disabled = false;
    });
  });

  activityNext.addEventListener("click", () => {
    if (!state.activity) return;
    renderSummary();
    showStep("confirm");
  });

  confirmBack.addEventListener("click", () => showStep("activity"));

  function dayPretty() {
    if (!state.day) return "";
    const d = new Date(state.day + "T12:00:00");
    return d.toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
  }

  function activityLabel(withEmoji = true) {
    const map = {
      billiards: withEmoji ? "Billiards 🎱" : "Billiards",
      golf: withEmoji ? "Chi Chi Golf ⛳" : "Chi Chi Golf",
      bowling: withEmoji ? "Bowling 🎳" : "Bowling",
      surprise: withEmoji ? "Surprise me ✨" : "Surprise me",
    };
    return map[state.activity] || state.activity || "";
  }

  function renderSummary() {
    summary.innerHTML = `
      <strong>Request:</strong> Take employee out again<br/>
      <strong>Date:</strong> ${escapeHtml(dayPretty())}<br/>
      <strong>Time:</strong> ${escapeHtml(state.time || "")}<br/>
      <strong>Activity:</strong> ${escapeHtml(activityLabel(true))}<br/>
      <strong>Status:</strong> Pending final submit
    `;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function buildMessage() {
    const lines = [
      "📋 Permission Request — FILED",
      "",
      "✅ Boss approved the outing",
      `📅 Date: ${dayPretty()}`,
      `⏰ Time: ${state.time || "?"}`,
      `🎯 Activity: ${activityLabel(false)}`,
    ];
    if (state.day && isEveningOnly(state.day)) {
      lines.push("📌 Note: evening slot (after 17:00)");
    }
    const n = (note.value || "").trim();
    if (n) lines.push(`📝 Notes: ${n}`);
    lines.push("", `Form REQ-047 · ${new Date().toLocaleString()}`);
    return lines.join("\n");
  }

  async function sendToTelegram(text) {
    const token = (config.telegramBotToken || "").trim();
    const chatId = (config.telegramChatId || "").trim();

    if (!token || !chatId) {
      console.log("Telegram not configured yet. Message would be:\n", text);
      return { ok: true, preview: true };
    }

    const url = `https://api.telegram.org/bot${token}/sendMessage`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      throw new Error(data.description || "Telegram request failed");
    }
    return data;
  }

  btnSend.addEventListener("click", async () => {
    formStatus.textContent = "";
    formStatus.className = "form-status";
    btnSend.disabled = true;
    btnSend.textContent = "Filing…";

    try {
      await sendToTelegram(buildMessage());
      finalRecap.textContent = [
        dayPretty(),
        state.time,
        activityLabel(true),
      ]
        .filter(Boolean)
        .join(" · ");
      showStep("done");
    } catch (err) {
      formStatus.textContent =
        "Couldn’t file just now — please try again, Boss.";
      formStatus.classList.add("is-error");
      console.error(err);
      btnSend.disabled = false;
      btnSend.textContent = "Submit Request ❤️";
    }
  });

  buildDays();
})();
