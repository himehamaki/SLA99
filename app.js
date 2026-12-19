const members = [
  { id: "brighton", name: "ブライトン太田", portrait: 0, level: 5, fatigue: 18, day: 6, meeting: 2, night: 2, skills: "リード / 教育可" },
  { id: "comet", name: "コメット高田", portrait: 1, level: 3, fatigue: 42, day: 4.5, meeting: 1, night: 1.5, skills: "月次 / 定型リリース" },
  { id: "biscuit", name: "ビスケット村井", portrait: 2, level: 2, fatigue: 68, day: 3, meeting: 2, night: 0, skills: "一次対応補助" },
  { id: "neon", name: "ネオン山吹", portrait: 3, level: 4, fatigue: 26, day: 5, meeting: 2, night: 2.5, skills: "恒久対応 / 教育可" }
];

const recruitNames = [
  "ポラリス桐谷", "ミント小野", "ロケット三浦", "マーブル森下",
  "シナモン新田", "バンジョー星野", "ペンギン松原", "スパーク小島"
];

const tasks = [
  { id: "inc-01", title: "決済API 応答遅延の一次対応", category: "障害一次対応", slot: "day", effort: 4, level: 2, urgent: true, icon: "incident" },
  { id: "rel-01", title: "v2.1 本番適用", category: "リリース", slot: "night", effort: 8, level: 3, urgent: false, icon: "release", release: true, meetingReady: true },
  { id: "perm-01", title: "バッチ監視の恒久対応", category: "障害恒久対応", slot: "day", effort: 12, level: 4, urgent: false, icon: "repair" },
  { id: "daily-01", title: "サーバー死活監視レビュー", category: "日次作業", slot: "day", effort: 2, level: 1, urgent: false, icon: "monitor" },
  { id: "mtg-01", title: "開発チーム リリース調整", category: "打ち合わせ", slot: "meeting", effort: 2, level: 3, urgent: false, icon: "meeting" },
  { id: "monthly-01", title: "利用料金集計の検証", category: "月次作業", slot: "day", effort: 6, level: 3, urgent: false, icon: "calendar" },
  { id: "annual-01", title: "監査ログ 年次アーカイブ", category: "年次作業", slot: "day", effort: 24, level: 4, urgent: false, icon: "archive" },
  { id: "inc-02", title: "夜間ジョブ失敗ログ調査", category: "障害一次対応", slot: "day", effort: 3, level: 2, urgent: true, icon: "incident" }
];

const state = {
  day: 1,
  selectedMember: null,
  sla: 99.2,
  overtimeCost: 84000,
  education: 42,
  completed: new Set(),
  vacancies: 0,
  recruits: 0,
  finished: false,
  daysCompleted: 0,
  tasksCompletedTotal: 0,
  workToday: 0,
  tasksFinishedToday: 0,
  slaChangeToday: 0,
  workHistory: []
};

tasks.forEach(task => {
  task.progress = 0;
  task.assignees = [];
  task.workToday = 0;
  task.missedDays = 0;
});

const portraits = [
  ["..hhhh..", ".hhhhhh.", ".hssssh.", ".sdsdss.", ".ssssss.", "..sdds..", ".bbbbbb.", "bbbbbbbb"],
  ["..hhhh..", ".hhhhhh.", "hhsssshh", "hsdsdssh", ".ssssss.", "..sdds..", ".bbbbbb.", "bbbbbbbb"],
  [".hhhhhh.", "hhhhhhhh", ".hssssh.", ".sdsdss.", ".ssssss.", "..sdds..", ".bbbbbb.", "bbbbbbbb"],
  ["..hhhh..", ".hhhhhh.", ".hssssh.", ".sdsdss.", ".ssssss.", "..sdds..", ".bbbbbb.", "bbbbbbbb"]
];
const portraitColors = [
  { h: "#394c40", s: "#efc69a", d: "#423a31", b: "#528363" },
  { h: "#604750", s: "#f1c8a9", d: "#423a31", b: "#7a739a" },
  { h: "#72503c", s: "#dba97f", d: "#423a31", b: "#c48d50" },
  { h: "#35545a", s: "#e5b994", d: "#423a31", b: "#5c8f9a" }
];
const taskArt = {
  incident: ["...rr...", "..rrrr..", "..ryyr..", ".rryyrr.", ".rryyrr.", "rrryyrrr", "rrryyrrr", "rrrrrrrr"],
  release: ["...gg...", "..gggg..", "..gwwg..", "..gggg..", ".gggggg.", ".gg..gg.", "..yyyy..", "..y..y.."],
  repair: ["bb....bb", ".bb..bb.", "..bbbb..", "...bb...", "..bbbb..", ".bb..bb.", "bb....bb", "........"],
  monitor: ["gggggggg", "gwwwwwwg", "gwggwgwg", "gwwggwwg", "gggggggg", "...gg...", "..gggg..", "........"],
  meeting: [".bb..bb.", "bbbbbbbb", "bwbbbbwb", "bbbbbbbb", "..bbbb..", "..bbbb..", ".b....b.", "........"],
  calendar: [".gg..gg.", "gggggggg", "gwwwwwwg", "gwggwgwg", "gwwwwwwg", "gwggwgwg", "gggggggg", "........"],
  archive: ["gggggggg", "gwwwwwwg", "gggggggg", ".gggggg.", ".gwwwwg.", ".gggggg.", ".gggggg.", "........"]
};
const taskColors = { r: "#b85149", y: "#f4d184", g: "#47765c", w: "#edf4dc", b: "#627e94" };

function pixelArt(rows, colors) {
  const pixels = rows.flatMap((row, y) => [...row].map((pixel, x) =>
    colors[pixel] ? `<rect x="${x}" y="${y}" width="1" height="1" fill="${colors[pixel]}"/>` : ""
  )).join("");
  return `<svg viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${pixels}</svg>`;
}

const introScreen = document.getElementById("introScreen");
const titleScreen = document.getElementById("titleScreen");
const storyScreen = document.getElementById("storyScreen");
const gameScreen = document.getElementById("gameScreen");
const tutorial = document.getElementById("tutorial");
let tutorialPage = -1;

const tutorialPages = [
  { title: "① メンバーを選ぼう", text: "左のメンバーをクリック。Lvと、日中・会議・夜間の残り時間を確認しましょう。", target: () => document.querySelector(".member-card") },
  { title: "② 担当を割り当てよう", text: "中央の障害タスクの「担当に追加」を押しましょう。これは作業計画です。まだ完了ではありません。", target: () => document.querySelector(".task-card.urgent:not(.completed) .assign-button") || document.querySelector(".task-card:not(.completed) .assign-button") },
  { title: "③ 教育も仕事も、時間を使う", text: "右側の教育はすぐに効果が出ますが、選んだメンバーの時間を使います。タスク担当に加え、時間の使い道を考えましょう。", target: () => document.querySelector(".education-card") },
  { title: "④ 日を進めて仕事を動かす", text: "「1日進める」と担当者が作業し、タスクの進捗・作業時間・SLAが更新されます。長い仕事は複数日に分けて進みます。SLA95%以上・タスク8件完了を目指そう。", target: () => document.getElementById("advanceButton") }
];

function showTutorial() {
  document.querySelectorAll(".guide-target").forEach(element => element.classList.remove("guide-target"));
  if (tutorialPage < 0) {
    tutorial.hidden = true;
    return;
  }
  const page = tutorialPages[tutorialPage];
  tutorial.hidden = false;
  tutorial.dataset.page = tutorialPage;
  document.getElementById("tutorialStep").textContent = `操作ガイド ${tutorialPage + 1} / ${tutorialPages.length}`;
  document.getElementById("tutorialTitle").textContent = page.title;
  document.getElementById("tutorialText").textContent = page.text;
  document.getElementById("tutorialBack").disabled = tutorialPage === 0;
  document.getElementById("tutorialNext").textContent = tutorialPage === tutorialPages.length - 1 ? "ガイドを終了" : "次へ ▶";
  const target = page.target();
  if (target) {
    target.classList.add("guide-target");
    target.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
}

function startTutorial() {
  tutorialPage = 0;
  document.querySelector('[data-filter="all"]').click();
  showTutorial();
  document.getElementById("tutorialTitle").focus();
}

function endTutorial() {
  tutorialPage = -1;
  showTutorial();
  document.getElementById("helpButton").focus();
}

document.getElementById("startButton").addEventListener("click", () => {
  titleScreen.hidden = true;
  storyScreen.hidden = false;
  document.getElementById("storyHeading").focus();
});
document.getElementById("storyBack").addEventListener("click", () => {
  storyScreen.hidden = true;
  titleScreen.hidden = false;
  document.getElementById("startButton").focus();
});
function openGame(withTutorial) {
  introScreen.hidden = true;
  gameScreen.hidden = false;
  if (withTutorial) startTutorial();
  else document.getElementById("helpButton").focus();
}
document.getElementById("storyNext").addEventListener("click", () => openGame(true));
document.getElementById("storySkip").addEventListener("click", () => openGame(false));
document.getElementById("helpButton").addEventListener("click", startTutorial);
document.getElementById("tutorialSkip").addEventListener("click", endTutorial);
document.getElementById("tutorialBack").addEventListener("click", () => {
  if (tutorialPage > 0) tutorialPage -= 1;
  showTutorial();
});
document.getElementById("tutorialNext").addEventListener("click", () => {
  if (tutorialPage === tutorialPages.length - 1) endTutorial();
  else {
    tutorialPage += 1;
    showTutorial();
  }
});

function slotLabel(slot) {
  return slot === "day" ? "日中" : slot === "meeting" ? "会議" : "夜間";
}

function memberSlots(member) {
  const max = { day: 6, meeting: 2, night: 3 };
  return `<span class="slot-bars">${Object.entries({ day: "日", meeting: "会", night: "夜" }).map(([key, label]) =>
    `<span class="slot-row" title="${slotLabel(key)} 残り${member[key]}h"><span>${label}</span><span class="slot-track"><span class="slot-fill ${key}" style="width:${Math.min(100, member[key] / max[key] * 100)}%"></span></span><b>${member[key]}</b></span>`
  ).join("")}</span>`;
}

function renderMembers() {
  const list = document.getElementById("memberList");
  list.innerHTML = members.map(member => `
    <button class="member-card ${state.selectedMember === member.id ? "selected" : ""} ${member.fatigue >= 85 ? "departure-warning" : ""}" data-id="${member.id}" data-level="${member.level}" aria-pressed="${state.selectedMember === member.id}">
      <span class="fatigue">疲労 ${member.fatigue}%</span>
      <span class="avatar">${pixelArt(portraits[member.portrait % portraits.length], portraitColors[member.portrait % portraitColors.length])}</span>
      <span class="member-info"><strong>${member.name}</strong><small>${member.skills}</small><span class="level-chip">Lv.${member.level}</span>${memberTaskLabel(member)}</span>
      ${memberSlots(member)}
    </button>
  `).join("");
  if (state.vacancies > 0) list.insertAdjacentHTML("beforeend", `<div class="vacancy-card">欠員 ${state.vacancies}人 — 新人投入待ち</div>`);
  document.getElementById("memberCount").textContent = `${members.length}人`;
  list.querySelectorAll(".member-card").forEach(card => {
    card.addEventListener("click", () => {
      state.selectedMember = state.selectedMember === card.dataset.id ? null : card.dataset.id;
      renderMembers();
      updateAssignmentButtons();
      if (tutorialPage === 0 && state.selectedMember) tutorialPage = 1;
      showTutorial();
    });
  });
  const mentorSelect = document.getElementById("mentorSelect");
  const traineeSelect = document.getElementById("traineeSelect");
  const mentor = mentorSelect.value;
  const trainee = traineeSelect.value;
  mentorSelect.innerHTML = members.filter(m => m.level >= 4).map(m => `<option value="${m.id}">${m.name}（Lv.${m.level}）</option>`).join("");
  traineeSelect.innerHTML = members.filter(m => m.level < 5).map(m => `<option value="${m.id}">${m.name}（Lv.${m.level}）</option>`).join("");
  if ([...mentorSelect.options].some(option => option.value === mentor)) mentorSelect.value = mentor;
  if ([...traineeSelect.options].some(option => option.value === trainee)) traineeSelect.value = trainee;
}

function memberTaskLabel(member) {
  const task = tasks.find(item => !state.completed.has(item.id)
    && item.assignees.includes(member.id));
  return task ? `<span class="member-duty">▶ ${task.title} / ${slotLabel(task.slot)}</span>` : "";
}

function renderTasks(filter = "all") {
  const list = document.getElementById("taskList");
  const visible = tasks.filter(task => filter === "all" || (filter === "urgent" ? task.urgent : !task.urgent));
  list.innerHTML = visible.map(task => {
    const completed = state.completed.has(task.id);
    const assignedNames = task.assignees
      .map(id => members.find(member => member.id === id)?.name)
      .filter(Boolean);
    const progressPercent = Math.min(100, task.progress / task.effort * 100);
    const canAssign = state.selectedMember && !completed;
    const selectedAssigned = task.assignees.includes(state.selectedMember);
    return `
      <article class="task-card ${task.urgent ? "urgent" : ""} ${task.release ? "release" : ""} ${task.assignees.length ? "assigned" : ""} ${completed ? "completed" : ""}" data-id="${task.id}">
        <div class="task-icon">${pixelArt(taskArt[task.icon], taskColors)}</div>
        <div class="task-content">
          <div class="task-top"><span class="category">${task.category}</span><span class="task-state">${taskStateLabel(task, completed)}</span></div>
          <h3>${task.title}</h3>
          <div class="task-meta"><span>工数 ${task.effort}h</span><span>${slotLabel(task.slot)}枠</span><span>Lv.${task.level}以上</span></div>
        </div>
        ${task.release ? `<div class="lock-badge ${task.meetingReady ? "" : "locked"}">${task.meetingReady ? "✓ 会議済み" : "会議未実施"}</div>` : ""}
        <div class="task-progress" role="progressbar" aria-label="${task.title}の進捗" aria-valuemin="0" aria-valuemax="${task.effort}" aria-valuenow="${task.progress}">
          <span class="progress-label">${task.progress.toFixed(1)} / ${task.effort}h</span>
          <span class="task-progress-track"><span class="task-progress-fill" style="width:${progressPercent}%"></span></span>
          <span class="progress-gain" aria-hidden="true"></span>
        </div>
        <div class="assignee-row">${assignedNames.length
          ? `<span>担当: ${assignedNames.join("・")}</span><span class="work-mode">${task.progress ? "作業中" : "着手待ち"}</span>`
          : `<span class="unassigned-hint">担当者なし</span>`}</div>
        ${completed
          ? `<button class="assign-button" disabled>✓ 完了</button>`
          : `<button class="assign-button" data-assign="${task.id}" ${canAssign ? "" : "disabled"}>${!state.selectedMember ? "メンバーを選択" : selectedAssigned ? "担当から外す" : "担当に追加 ＋"}</button>`}
      </article>`;
  }).join("");
  list.querySelectorAll(".assign-button[data-assign]").forEach(button => button.addEventListener("click", () => assignTask(button.dataset.assign)));
}

function taskStateLabel(task, completed) {
  if (completed) return "完了";
  if (task.urgent && task.missedDays > 0) return `遅延 ${task.missedDays}日`;
  if (task.progress > 0) return "作業中";
  if (task.assignees.length) return "着手待ち";
  return task.urgent ? "要対応" : "待機中";
}

function updateAssignmentButtons() {
  document.querySelectorAll(".assign-button[data-assign]").forEach(button => {
    const task = tasks.find(item => item.id === button.dataset.assign);
    const selectedAssigned = task.assignees.includes(state.selectedMember);
    button.disabled = !state.selectedMember;
    button.textContent = !state.selectedMember ? "メンバーを選択" : selectedAssigned ? "担当から外す" : "担当に追加 ＋";
  });
}

function signal(element, message, kind = "success") {
  if (element) {
    element.classList.remove("effect-success", "effect-danger");
    void element.offsetWidth;
    element.classList.add(`effect-${kind}`);
  }
  showToast(message);
}

function assignTask(taskId) {
  const task = tasks.find(item => item.id === taskId);
  const member = members.find(item => item.id === state.selectedMember);
  if (!member) return showToast("先にメンバーを選択してください");
  if (state.completed.has(taskId)) return;
  if (task.assignees.includes(member.id)) {
    task.assignees = task.assignees.filter(id => id !== member.id);
    renderMembers();
    renderTasks(document.querySelector(".filter.active").dataset.filter);
    showToast(`${member.name}を担当から外しました`);
    return;
  }
  if (member.level < task.level) return showToast(`${member.name}にはLv.${task.level}が必要です`);
  if (task.release && !task.meetingReady) return showToast("リリース前提の打ち合わせが必要です");
  const conflict = tasks.find(item => item.id !== taskId
    && !state.completed.has(item.id)
    && item.slot === task.slot
    && item.assignees.includes(member.id));
  if (conflict) return showToast(`${member.name}は「${conflict.title}」を担当中です`);

  task.assignees.push(member.id);
  renderMembers();
  renderTasks(document.querySelector(".filter.active").dataset.filter);
  signal(document.querySelector(`.task-card[data-id="${taskId}"]`), `${member.name}を担当に追加。日を進めると作業します`);
  if (tutorialPage === 1) tutorialPage = 2;
  showTutorial();
}

function workOnTasks() {
  const results = [];
  for (const task of tasks) {
    task.workToday = 0;
    if (state.completed.has(task.id) || !task.assignees.length) continue;

    let remaining = task.effort - task.progress;
    let worked = 0;
    for (const memberId of task.assignees) {
      const member = members.find(item => item.id === memberId);
      if (!member || remaining <= 0) continue;
      const availableHours = member[task.slot];
      if (availableHours <= 0) continue;

      const efficiency = 1 + Math.max(0, member.level - task.level) * 0.1;
      const contribution = Math.min(remaining, availableHours * efficiency);
      const hoursUsed = contribution / efficiency;
      member[task.slot] = Math.max(0, availableHours - hoursUsed);
      remaining -= contribution;
      worked += contribution;
      if (task.slot === "night") member.fatigue = Math.min(100, member.fatigue + 8);
    }

    if (worked > 0) {
      task.progress = Math.min(task.effort, task.progress + worked);
      task.workToday = worked;
      state.workToday += worked;
      results.push({ task, worked });
    }
    if (task.progress >= task.effort) {
      state.completed.add(task.id);
      task.assignees = [];
      state.tasksFinishedToday += 1;
      state.tasksCompletedTotal += 1;
      if (task.release) state.overtimeCost += 32000;
    }
  }

  const missedUrgent = tasks.filter(task => task.urgent && !state.completed.has(task.id));
  for (const task of missedUrgent) {
    task.missedDays += 1;
    state.slaChangeToday -= 0.8;
  }
  const previousSla = state.sla;
  state.sla = Math.max(0, Math.min(100, state.sla + state.slaChangeToday));
  state.slaChangeToday = state.sla - previousSla;
  return { results, missedUrgent };
}

function renderDailyReport() {
  document.getElementById("todayWork").textContent = `${state.workToday.toFixed(1)}h`;
  document.getElementById("todayFinished").textContent = `${state.tasksFinishedToday}件`;
  const delta = state.slaChangeToday;
  const deltaText = `${delta > 0 ? "+" : ""}${delta.toFixed(1)}`;
  document.getElementById("todaySla").textContent = deltaText;
  document.getElementById("todaySla").className = delta < 0 ? "negative-stat" : delta > 0 ? "positive-stat" : "";

  const recent = state.workHistory.length ? state.workHistory.slice(-10) : [0];
  const maxWork = Math.max(6, ...recent);
  document.getElementById("workChart").innerHTML = recent.map((hours, index) =>
    `<span class="chart-day ${index === recent.length - 1 ? "current" : ""}" style="--bar:${Math.max(4, hours / maxWork * 100)}%" title="${hours.toFixed(1)}h"></span>`
  ).join("");

  const message = state.tasksFinishedToday
    ? `${state.tasksFinishedToday}件完了！ ${state.workToday.toFixed(1)}hぶんの仕事が進みました。`
    : state.workToday
      ? `${state.workToday.toFixed(1)}h進行。担当を続けると、仕事は翌日も進みます。`
      : "作業担当なし。タスクにメンバーを割り当ててから日を進めよう。";
  document.getElementById("dailyMessage").textContent = message;
  document.getElementById("dailyMessage").className = `daily-message ${state.tasksFinishedToday ? "message-success" : state.slaChangeToday < 0 ? "message-warning" : ""}`;
  document.querySelector(".daily-report").classList.remove("report-flash");
  void document.querySelector(".daily-report").offsetWidth;
  document.querySelector(".daily-report").classList.add("report-flash");
}

function animateWork(results) {
  for (const { task, worked } of results) {
    const card = document.querySelector(`.task-card[data-id="${task.id}"]`);
    if (!card) continue;
    const progress = card.querySelector(".task-progress");
    const gain = progress.querySelector(".progress-gain");
    gain.textContent = `+${worked.toFixed(1)}h`;
    gain.classList.remove("gain-pop");
    void gain.offsetWidth;
    gain.classList.add("gain-pop");
    card.classList.remove("work-pulse", "effect-success");
    void card.offsetWidth;
    card.classList.add(state.completed.has(task.id) ? "effect-success" : "work-pulse");
  }
}

function updateStatus() {
  const completedDays = Math.min(state.daysCompleted, 30);
  document.getElementById("slaLabel").textContent = `${state.sla.toFixed(1)}%`;
  document.getElementById("costLabel").textContent = `¥${state.overtimeCost.toLocaleString("ja-JP")}`;
  document.getElementById("educationProgress").textContent = `${state.education}%`;
  document.getElementById("educationBar").style.width = `${state.education}%`;
  document.getElementById("dateLabel").textContent = `${state.day}日目`;
  document.getElementById("goalLabel").textContent = `あと${30 - completedDays}日`;
  document.getElementById("goalProgressText").textContent = `${completedDays} / 30日 完了`;
  document.getElementById("goalBar").style.width = `${completedDays / 30 * 100}%`;
  document.getElementById("goalProgress").setAttribute("aria-valuenow", completedDays);
  const slaGoalMet = state.sla >= 95;
  const taskGoalMet = state.tasksCompletedTotal >= 8;
  document.getElementById("slaGoalCheck").textContent = `${slaGoalMet ? "✓" : "○"} SLA 95%以上（${state.sla.toFixed(1)}%）`;
  document.getElementById("slaGoalCheck").classList.toggle("goal-met", slaGoalMet);
  document.getElementById("tasksGoalCheck").textContent = `${taskGoalMet ? "✓" : "○"} 8件完了（${state.tasksCompletedTotal}/8件）`;
  document.getElementById("tasksGoalCheck").classList.toggle("goal-met", taskGoalMet);
  const urgent = tasks.some(task => task.urgent && !state.completed.has(task.id));
  document.getElementById("warningText").textContent = urgent ? "赤く点滅する障害タスクを確認しましょう" : "メンバーを選び、次のタスクを割り当てましょう";
  renderDailyReport();
}

function showToast(text) {
  const toast = document.getElementById("toast");
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 3000);
}

document.querySelectorAll(".filter").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll(".filter").forEach(item => item.classList.remove("active"));
  button.classList.add("active");
  renderTasks(button.dataset.filter);
  showTutorial();
}));

document.getElementById("educationButton").addEventListener("click", () => {
  const mentor = members.find(member => member.id === document.getElementById("mentorSelect").value);
  const trainee = members.find(member => member.id === document.getElementById("traineeSelect").value);
  if (!mentor || !trainee) return showToast("指導者と受講者を選択してください");
  if (mentor.id === trainee.id) return showToast("指導者と受講者を別にしてください");
  if (mentor.day < 1 || trainee.day < 2) return showToast("教育に必要な日中枠が不足しています");
  mentor.day -= 1;
  trainee.day -= 2;
  state.education = Math.min(100, state.education + 8);
  if (state.education >= 100 && trainee.level < 5) {
    trainee.level += 1;
    trainee.skills = trainee.level >= 4 ? "定型リリース / 教育可" : "通常業務対応可能";
    state.education = 0;
  }
  updateStatus();
  renderMembers();
  signal(document.querySelector(`.member-card[data-id="${trainee.id}"]`), `${mentor.name}が${trainee.name}を指導しました`);
  if (tutorialPage === 2) tutorialPage = 3;
  showTutorial();
});

document.getElementById("recruitButton").addEventListener("click", () => {
  if (members.length >= 6) return showToast("チームが上限です");
  const recruitNumber = state.recruits + 1;
  const recruitName = recruitNames[state.recruits % recruitNames.length]
    + (state.recruits >= recruitNames.length ? ` ${Math.floor(state.recruits / recruitNames.length) + 1}号` : "");
  const recruit = { id: `rookie-${recruitNumber}`, name: recruitName, portrait: recruitNumber % portraits.length, level: 1, fatigue: 0, day: 6, meeting: 2, night: 0, skills: "教育対象" };
  members.push(recruit);
  state.recruits += 1;
  state.vacancies = Math.max(0, state.vacancies - 1);
  state.overtimeCost += 50000;
  updateStatus();
  renderMembers();
  signal(document.querySelector(`.member-card[data-id="${recruit.id}"]`), `${recruitName}がチームに参加しました`);
  showTutorial();
});

function finishGame() {
  state.finished = true;
  tutorialPage = -1;
  showTutorial();
  document.getElementById("resultSla").textContent = `${state.sla.toFixed(1)}%`;
  document.getElementById("resultCost").textContent = `¥${state.overtimeCost.toLocaleString("ja-JP")}`;
  document.getElementById("resultMembers").textContent = `${members.length}人`;
  const rank = state.sla >= 95 && state.tasksCompletedTotal >= 8 && members.length >= 3
    ? "S — SLA・業務量・チーム、すべて目標達成！"
    : state.sla >= 90 && state.tasksCompletedTotal >= 5
      ? "A — 安定した運用を達成！"
      : state.sla >= 80
        ? "B — 運用を継続。次は障害対応と計画的な作業を！"
        : "C — 障害対応が追いつきませんでした。タスクの優先順位を見直そう。";
  document.getElementById("resultRank").textContent = rank;
  gameScreen.hidden = true;
  document.getElementById("resultScreen").hidden = false;
  document.getElementById("resultHeading").focus();
}

document.getElementById("advanceButton").addEventListener("click", () => {
  if (state.finished) return;
  state.workToday = 0;
  state.tasksFinishedToday = 0;
  state.slaChangeToday = 0;
  const { results, missedUrgent } = workOnTasks();
  state.daysCompleted += 1;
  state.workHistory.push(state.workToday);
  if (state.workHistory.length > 10) state.workHistory.shift();
  const recurringTask = tasks.find(task => task.id === "inc-02");
  const nextDay = state.daysCompleted < 30 ? state.day + 1 : state.day;
  let recurring = false;
  if (state.daysCompleted < 30 && nextDay % 3 === 0 && state.completed.has("inc-02")) {
    state.completed.delete("inc-02");
    recurringTask.progress = 0;
    recurringTask.assignees = [];
    recurringTask.missedDays = 0;
    recurring = true;
  }

  state.day = nextDay;
  const departed = [];
  for (const member of [...members]) {
    if (member.fatigue >= 100) {
      members.splice(members.indexOf(member), 1);
      for (const task of tasks) task.assignees = task.assignees.filter(id => id !== member.id);
      if (state.selectedMember === member.id) state.selectedMember = null;
      state.vacancies += 1;
      departed.push(member.name);
      continue;
    }
    member.day = member.fatigue >= 60 ? 4 : 6;
    member.meeting = 2;
    member.night = member.fatigue >= 70 ? 1 : 3;
    member.fatigue = Math.max(0, member.fatigue - 4);
  }
  updateStatus();
  renderMembers();
  renderTasks(document.querySelector(".filter.active").dataset.filter);
  animateWork(results);
  if (departed.length) signal(document.getElementById("recruitButton"), `${departed.join("、")}が離脱しました。新人を投入できます`, "danger");
  if (missedUrgent.length) {
    for (const task of missedUrgent) {
      document.querySelector(`.task-card[data-id="${task.id}"]`)?.classList.add("effect-danger");
    }
    if (!results.length) showToast(`障害対応が遅れ、SLAが${state.slaChangeToday.toFixed(1)}低下しました`);
  } else if (results.length) {
    showToast(`${state.workToday.toFixed(1)}h作業、${state.tasksFinishedToday}件完了`);
  } else {
    showToast("本日の作業はありません。担当を割り当ててから日を進めましょう");
  }
  if (recurring) {
    document.querySelector('.task-card[data-id="inc-02"]')?.classList.add("effect-danger");
    showToast("障害が再発！決済・ジョブの対応を確認してください");
  }
  if (tutorialPage === 3) endTutorial();
  else showTutorial();
  if (state.daysCompleted === 30) finishGame();
});
document.getElementById("restartButton").addEventListener("click", () => window.location.reload());

renderMembers();
renderTasks();
updateStatus();
