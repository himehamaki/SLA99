const members = [
  { id: "brighton", name: "ブライトン太田", initials: "ブ", level: 5, fatigue: 18, day: 6, meeting: 2, night: 2, skills: "リード / 教育可" },
  { id: "comet", name: "コメット高田", initials: "コ", level: 3, fatigue: 42, day: 4.5, meeting: 1, night: 1.5, skills: "月次 / 定型リリース" },
  { id: "biscuit", name: "ビスケット村井", initials: "ビ", level: 2, fatigue: 68, day: 3, meeting: 2, night: 0, skills: "一次対応補助" },
  { id: "neon", name: "ネオン山吹", initials: "ネ", level: 4, fatigue: 26, day: 5, meeting: 2, night: 2.5, skills: "恒久対応 / 教育可" }
];

const recruitNames = [
  "ポラリス桐谷", "ミント小野", "ロケット三浦", "マーブル森下",
  "シナモン新田", "バンジョー星野", "ペンギン松原", "スパーク小島"
];

const storyPages = [
  {
    label: "OPENING / 01",
    heading: "運用チームへ、ようこそ。",
    body: "<p>あなたはシステム運用チームの新しいリーダー。</p><p>障害対応、定常作業、リリース、そしてメンバーの育成。<br>限られた時間をやりくりして、今日もサービスを支えよう。</p>"
  },
  {
    label: "TUTORIAL / 01",
    heading: "まずは、メンバーを選ぼう。",
    body: "<p>左側のメンバーカードをクリックすると、担当者を選べます。</p><p><strong>Lv</strong>は対応できる作業の目安。日中・会議・夜間のゲージは、それぞれ残りの時間枠です。</p>"
  },
  {
    label: "TUTORIAL / 02",
    heading: "次に、仕事を割り当てよう。",
    body: "<p>担当者を選んだら、中央のタスクにある<strong>「選択メンバーへ割当」</strong>を押します。</p><p>タスクに必要なLvと時間枠を確認しましょう。赤い障害タスクは優先して対応！</p>"
  },
  {
    label: "TUTORIAL / 03",
    heading: "チームを育て、翌日へ。",
    body: "<p>右側ではイベントの履歴を確認したり、指導者と受講者を選んで教育したりできます。疲労や夜間枠にも注意しましょう。</p><p>割り当てが終わったら、右上の<strong>「1日進める」</strong>で次の日へ。まずは障害への対応から始めてみましょう。</p>"
  }
];

const tasks = [
  { id: "inc-01", title: "決済API 応答遅延の一次対応", category: "障害一次対応", slot: "day", effort: 4, level: 2, urgent: true, icon: "!" },
  { id: "rel-01", title: "v2.1 本番適用", category: "リリース", slot: "night", effort: 8, level: 3, urgent: false, icon: "RE", release: true, meetingReady: true, ttl: 4, rework: 35 },
  { id: "perm-01", title: "バッチ監視の恒久対応", category: "障害恒久対応", slot: "day", effort: 12, level: 4, urgent: false, icon: "修" },
  { id: "daily-01", title: "サーバー死活監視レビュー", category: "日次作業", slot: "day", effort: 2, level: 1, urgent: false, icon: "D" },
  { id: "mtg-01", title: "開発チーム リリース調整", category: "打ち合わせ", slot: "meeting", effort: 2, level: 3, urgent: false, icon: "MT" },
  { id: "monthly-01", title: "利用料金集計の検証", category: "月次作業", slot: "day", effort: 6, level: 3, urgent: false, icon: "M" },
  { id: "annual-01", title: "監査ログ 年次アーカイブ", category: "年次作業", slot: "day", effort: 24, level: 4, urgent: false, icon: "Y" },
  { id: "inc-02", title: "夜間ジョブ失敗ログ調査", category: "障害一次対応", slot: "day", effort: 3, level: 2, urgent: true, icon: "!" }
];

const state = {
  day: 1,
  selectedTask: null,
  selectedMember: null,
  sla: 99.2,
  unresolved: 2,
  overtimeCost: 84000,
  education: 42,
  completed: new Set(),
  departures: 0,
  recruits: 0
};

const introScreen = document.getElementById("introScreen");
const titleScreen = document.getElementById("titleScreen");
const storyScreen = document.getElementById("storyScreen");
const gameScreen = document.getElementById("gameScreen");
let storyPage = 0;

function showStoryPage() {
  const page = storyPages[storyPage];
  document.getElementById("storyLabel").textContent = page.label;
  document.getElementById("storyHeading").textContent = page.heading;
  document.getElementById("storyBody").innerHTML = page.body;
  document.getElementById("storyNext").textContent = storyPage === storyPages.length - 1 ? "運用を始める ▶" : "次へ ▶";
  document.getElementById("storyHeading").focus();
}

function openStory(startPage) {
  gameScreen.hidden = true;
  introScreen.hidden = false;
  titleScreen.hidden = true;
  storyScreen.hidden = false;
  storyPage = startPage;
  showStoryPage();
}

function openGame() {
  introScreen.hidden = true;
  gameScreen.hidden = false;
  document.getElementById("helpButton").focus();
}

document.getElementById("startButton").addEventListener("click", () => openStory(0));
document.getElementById("helpButton").addEventListener("click", () => openStory(1));
document.getElementById("storySkip").addEventListener("click", openGame);
document.getElementById("storyNext").addEventListener("click", () => {
  if (storyPage === storyPages.length - 1) {
    openGame();
  } else {
    storyPage += 1;
    showStoryPage();
  }
});
document.getElementById("storyBack").addEventListener("click", () => {
  if (storyPage === 0) {
    storyScreen.hidden = true;
    titleScreen.hidden = false;
    document.getElementById("startButton").focus();
  } else {
    storyPage -= 1;
    showStoryPage();
  }
});

function slotLabel(slot) {
  return slot === "day" ? "日中" : slot === "meeting" ? "会議" : "夜間";
}

function memberSlots(member) {
  const max = { day: 6, meeting: 2, night: 3 };
  return `
    <div class="slot-bars">
      ${Object.entries({ day: "日", meeting: "会", night: "夜" }).map(([key, label]) => {
        const value = member[key];
        return `<div class="slot-row"><span>${label}</span><div class="slot-track"><div class="slot-fill ${key === "meeting" ? "meeting" : key === "night" ? "night" : ""}" style="width:${Math.min(100, value / max[key] * 100)}%"></div></div></div>`;
      }).join("")}
    </div>`;
}

function renderMembers() {
  const list = document.getElementById("memberList");
  list.innerHTML = members.map(member => `
    <article class="member-card ${state.selectedMember === member.id ? "selected" : ""} ${member.fatigue >= 85 ? "departure-warning" : ""}" data-id="${member.id}" data-level="${member.level}">
      <span class="fatigue">疲労 ${member.fatigue}%</span>
      <div class="avatar">${member.initials}</div>
      <div class="member-info">
        <strong>${member.name}</strong>
        <small>${member.skills}</small>
        <span class="level-chip">Lv.${member.level}</span>
      </div>
      ${memberSlots(member)}
    </article>
  `).join("");

  if (state.departures > state.recruits) {
    list.insertAdjacentHTML("beforeend", '<div class="vacancy-card">欠員枠 — 新人投入待ち</div>');
  }

  document.getElementById("memberCount").textContent = `${members.length}人`;

  list.querySelectorAll(".member-card").forEach(card => {
    card.addEventListener("click", () => {
      state.selectedMember = state.selectedMember === card.dataset.id ? null : card.dataset.id;
      renderMembers();
      updateAssignmentButtons();
    });
  });

  const mentorSelect = document.getElementById("mentorSelect");
  const traineeSelect = document.getElementById("traineeSelect");
  mentorSelect.innerHTML = members.filter(m => m.level >= 4).map(m => `<option value="${m.id}">${m.name}（Lv.${m.level}）</option>`).join("");
  traineeSelect.innerHTML = members.filter(m => m.level < 5).map(m => `<option value="${m.id}">${m.name}（Lv.${m.level}）</option>`).join("");
}

function taskPriority(task) {
  if (task.urgent) return "high";
  if (task.category === "年次作業") return "medium";
  return "";
}

function renderTasks(filter = "all") {
  const list = document.getElementById("taskList");
  const visible = tasks.filter(task => {
    if (filter === "urgent") return task.urgent;
    if (filter === "planned") return !task.urgent;
    return true;
  });

  list.innerHTML = visible.map(task => {
    const completed = state.completed.has(task.id);
    return `
      <article class="task-card ${task.urgent ? "urgent" : ""} ${task.release ? "release" : ""} ${state.selectedTask === task.id ? "selected" : ""} ${completed ? "completed" : ""}" data-id="${task.id}">
        <div class="task-icon">${task.icon}</div>
        <div class="task-content">
          <div class="task-top">
            <span class="category">${task.category}</span>
            <span class="priority ${taskPriority(task)}"></span>
          </div>
          <h3>${task.title}</h3>
          <div class="task-meta">
            <span>${task.effort}人h</span>
            <span>${slotLabel(task.slot)}枠</span>
            <span>Lv.${task.level}以上</span>
          </div>
        </div>
        ${task.release ? `<div class="lock-badge ${task.meetingReady ? "" : "locked"}"><span>${task.meetingReady ? "会議済・残4営業日" : "会議未実施"}</span><span>${task.meetingReady ? "✓" : "鎖"}</span></div>` : ""}
        ${completed ? `<button class="assign-button" disabled>完了済み</button>` : `<button class="assign-button" data-assign="${task.id}">${state.selectedMember ? "選択メンバーへ割当" : "メンバーを選択"}</button>`}
      </article>
    `;
  }).join("");

  list.querySelectorAll(".task-card").forEach(card => {
    card.addEventListener("click", event => {
      if (event.target.matches(".assign-button")) return;
      state.selectedTask = state.selectedTask === card.dataset.id ? null : card.dataset.id;
      renderTasks(document.querySelector(".filter.active").dataset.filter);
    });
  });
  list.querySelectorAll(".assign-button[data-assign]").forEach(button => {
    button.addEventListener("click", () => assignTask(button.dataset.assign));
  });
}

function updateAssignmentButtons() {
  document.querySelectorAll(".assign-button[data-assign]").forEach(button => {
    button.textContent = state.selectedMember ? "選択メンバーへ割当" : "メンバーを選択";
  });
}

function assignTask(taskId) {
  const task = tasks.find(item => item.id === taskId);
  if (!state.selectedMember) {
    showToast("割り当てるメンバーを選択してください");
    return;
  }
  if (state.completed.has(taskId)) return;

  const member = members.find(item => item.id === state.selectedMember);
  if (member.level < task.level) {
    showToast(`${member.name}はLv.${task.level}が必要です`);
    return;
  }
  if (task.release && !task.meetingReady) {
    showToast("リリース前提の打ち合わせが必要です");
    return;
  }

  const slotRemaining = member[task.slot];
  if (slotRemaining < task.effort / 2) {
    showToast(`${slotLabel(task.slot)}枠が不足しています`);
    return;
  }

  member[task.slot] = Math.max(0, slotRemaining - task.effort / 2);
  if (task.slot === "night") {
    member.fatigue = Math.min(100, member.fatigue + 8);
  }

  if (task.urgent) state.unresolved = Math.max(0, state.unresolved - 1);
  state.completed.add(taskId);
  if (task.release) state.overtimeCost += 32000;
  if (task.category.includes("障害")) state.sla = Math.min(100, state.sla + 0.1);

  addEvent(task.release ? "release" : "success", task.release ? "リリース作業を割り当て" : "タスクを割り当て", `${member.name}が「${task.title}」を担当しました。`);
  updateStatus();
  renderMembers();
  renderTasks(document.querySelector(".filter.active").dataset.filter);
  showToast(`${member.name}に割り当てました`);
}

function addEvent(type, title, text) {
  const eventList = document.getElementById("eventList");
  const item = document.createElement("div");
  item.className = "event-item";
  item.innerHTML = `
    <span class="event-time">${String(state.day).padStart(2, "0")}日目</span>
    <div class="event-copy"><strong><span class="event-dot ${type}"></span>${title}</strong><p>${text}</p></div>
  `;
  eventList.prepend(item);
}

function updateStatus() {
  document.getElementById("slaLabel").textContent = `${state.sla.toFixed(1)}%`;
  document.getElementById("incidentLabel").textContent = `${state.unresolved}件`;
  document.getElementById("costLabel").textContent = `¥${state.overtimeCost.toLocaleString("ja-JP")}`;
  document.getElementById("educationProgress").textContent = `${state.education}%`;
  document.getElementById("educationBar").style.width = `${state.education}%`;
  document.getElementById("dateLabel").textContent = `12月 ${state.day}日`;
}

function showToast(text) {
  const toast = document.getElementById("toast");
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 1800);
}

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    renderTasks(button.dataset.filter);
  });
});

document.getElementById("educationButton").addEventListener("click", () => {
  const mentorId = document.getElementById("mentorSelect").value;
  const traineeId = document.getElementById("traineeSelect").value;
  if (!mentorId || !traineeId) return;
  if (mentorId === traineeId) {
    showToast("指導者と受講者を別にしてください");
    return;
  }
  const mentor = members.find(member => member.id === mentorId);
  const trainee = members.find(member => member.id === traineeId);
  if (mentor.day < 1 || trainee.day < 2) {
    showToast("教育に必要な時間枠が不足しています");
    return;
  }
  mentor.day -= 1;
  trainee.day -= 2;
  state.education = Math.min(100, state.education + 8);
  if (state.education >= 100 && trainee.level < 5) {
    trainee.level += 1;
    trainee.skills = trainee.level >= 4 ? "定型リリース / 教育可" : "通常業務対応可能";
  }
  addEvent("success", "教育セッション開始", `${mentor.name}が${trainee.name}を指導しました。受講者の日中枠を2h消費。`);
  updateStatus();
  renderMembers();
  showToast("教育セッションを開始しました");
});

document.getElementById("recruitButton").addEventListener("click", () => {
  if (members.length >= 6) {
    showToast("チームが上限です");
    return;
  }
  if (state.overtimeCost < 50000) {
    showToast("投入予算が不足しています");
    return;
  }

  const recruitNumber = state.recruits + 1;
  const recruitName = recruitNames[state.recruits % recruitNames.length]
    + (state.recruits >= recruitNames.length ? ` ${Math.floor(state.recruits / recruitNames.length) + 1}号` : "");
  members.push({
    id: `rookie-${recruitNumber}`,
    name: recruitName,
    initials: recruitName[0],
    level: 1,
    fatigue: 0,
    day: 6,
    meeting: 2,
    night: 0,
    skills: "教育対象"
  });
  state.recruits += 1;
  state.overtimeCost += 50000;
  addEvent("success", "新人を投入", `${recruitName}がチームに参加しました。Lv.1のため教育で育成が必要です。`);
  updateStatus();
  renderMembers();
  showToast(`${recruitName}を投入しました`);
});

document.getElementById("advanceButton").addEventListener("click", () => {
  state.day += 1;
  for (const member of [...members]) {
    if (member.fatigue >= 100) {
      const index = members.findIndex(item => item.id === member.id);
      if (index >= 0) members.splice(index, 1);
      state.departures += 1;
      addEvent("danger", "メンバー離脱", `${member.name}が疲労限界で離脱しました。新人を投入できます。`);
      showToast(`${member.name}が離脱しました`);
      continue;
    }
    member.day = member.fatigue >= 60 ? 4 : 6;
    member.meeting = 2;
    member.night = member.fatigue >= 70 ? 1 : 3;
    member.fatigue = Math.max(0, member.fatigue - 4);
  }

  if (state.day % 3 === 0) {
    const incidentIndex = tasks.findIndex(task => task.id === "inc-02");
    if (incidentIndex >= 0 && state.completed.has("inc-02")) {
      state.unresolved = Math.min(5, state.unresolved + 1);
      addEvent("danger", "突発障害発生", "夜間ジョブで再発アラートを検知。一次対応が必要です。");
    } else {
      addEvent("warning", "監視精度低下", "日次レビュー未完了によりアラート遅延リスクが上昇しました。");
    }
  } else {
    addEvent("success", "日次運用完了", "システム監視と朝会の集計を完了しました。");
  }

  updateStatus();
  renderMembers();
  showToast(`${state.day}日目を開始しました`);
});

function initEvents() {
  const eventList = document.getElementById("eventList");
  eventList.innerHTML = `
    <div class="event-item"><span class="event-time">現在</span><div class="event-copy"><strong><span class="event-dot danger"></span>重大障害アラート</strong><p>決済API 応答遅延。一次対応を優先してください。</p></div></div>
    <div class="event-item"><span class="event-time">09:30</span><div class="event-copy"><strong><span class="event-dot success"></span>リリース判定</strong><p>v2.1は会議済み。残り4営業日で実施可能です。</p></div></div>
    <div class="event-item"><span class="event-time">08:45</span><div class="event-copy"><strong><span class="event-dot"></span>夜間明けペナルティ</strong><p>ビスケット村井の日中枠が減少しています。</p></div></div>
  `;
}

renderMembers();
renderTasks();
initEvents();
updateStatus();
