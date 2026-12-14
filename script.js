// CWA Tracker
// CWA = (score x credits) added up / total credits

// each student gets their own saved data, using their email in the key
const PROFILES_KEY = "cwaProfiles";
const CURRENT_KEY = "cwaCurrentUser";
let currentUser = localStorage.getItem(CURRENT_KEY); // the email of who is signed in
let semesters = [];

function dataKey() { return "cwaTrackerData:" + currentUser; }

// calculations
function weightedAverage(courses) {
  let total = 0, credits = 0;
  for (const c of courses) {
    total += c.score * c.credits;
    credits += c.credits;
  }
  return credits === 0 ? null : total / credits;
}

function totals(courses) {
  let points = 0, credits = 0;
  for (const c of courses) { points += c.score * c.credits; credits += c.credits; }
  return { points, credits };
}

function allCourses(upTo = semesters.length) {
  return semesters.slice(0, upTo).flatMap(s => s.courses);
}

function classify(cwa) {
  if (cwa === null) return "--";
  if (cwa >= 70) return "First Class";
  if (cwa >= 60) return "Second Class Upper";
  if (cwa >= 50) return "Second Class Lower";
  if (cwa >= 40) return "Pass";
  return "Fail";
}

// short name for each class, used to pick its colour in style.css
function classKey(cwa) {
  if (cwa === null) return "";
  if (cwa >= 70) return "first";
  if (cwa >= 60) return "upper";
  if (cwa >= 50) return "lower";
  if (cwa >= 40) return "pass";
  return "fail";
}

function letterGrade(score) {
  if (score >= 70) return "A";
  if (score >= 60) return "B";
  if (score >= 50) return "C";
  if (score >= 40) return "D";
  return "F";
}

// grade points for GPA (A=4, B=3, C=2, D=1, F=0)
function gradePoint(score) {
  return { A: 4, B: 3, C: 2, D: 1, F: 0 }[letterGrade(score)];
}

// GPA works like CWA but uses grade points instead of scores
function gpa(courses) {
  return weightedAverage(courses.map(c => ({ score: gradePoint(c.score), credits: c.credits })));
}

// average score needed next semester to hit the target
function requiredAverage(target, futureCredits) {
  const { points, credits } = totals(allCourses());
  return (target * (credits + futureCredits) - points) / futureCredits;
}

const fmt = n => (n === null ? "--" : n.toFixed(2));

// saving to localStorage
function load() {
  try { return JSON.parse(localStorage.getItem(dataKey())) || []; }
  catch { return []; }
}
function save() {
  if (currentUser) localStorage.setItem(dataKey(), JSON.stringify(semesters));
}

function getProfiles() {
  try { return JSON.parse(localStorage.getItem(PROFILES_KEY)) || {}; }
  catch { return {}; }
}

// showing things on the page
function render() {
  save();
  renderSummary();
  renderSemesters();
  renderDashboard();
  renderTips();
  drawChart();
}

function renderSummary() {
  const cum = weightedAverage(allCourses());
  document.getElementById("cumCwa").textContent = fmt(cum);
  document.getElementById("cumGpa").textContent = fmt(gpa(allCourses()));
  const classBox = document.getElementById("cumClass");
  classBox.textContent = classify(cum);
  classBox.dataset.class = classKey(cum); // gives the class its own colour
  document.getElementById("cumCredits").textContent = totals(allCourses()).credits;
  document.getElementById("semCount").textContent = semesters.length;
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

function renderSemesters() {
  const box = document.getElementById("semesters");
  if (semesters.length === 0) {
    box.innerHTML = '<p class="hint">No semesters yet. Add one above to get started.</p>';
    return;
  }
  box.innerHTML = semesters.map((sem, i) => {
    const semCwa = weightedAverage(sem.courses);
    const cumCwa = weightedAverage(allCourses(i + 1));
    const rows = sem.courses.map((c, j) => `
      <tr>
        <td>${escapeHtml(c.code)}</td><td>${escapeHtml(c.name)}</td><td>${c.credits}</td>
        <td>${c.score}</td><td>${letterGrade(c.score)}</td><td>${gradePoint(c.score).toFixed(1)}</td>
        <td><button class="icon-btn" title="Remove course" aria-label="Remove ${escapeHtml(c.name)}" data-action="delCourse" data-s="${i}" data-c="${j}">✕</button></td>
      </tr>`).join("");
    return `
      <div class="semester">
        <div class="semester-head">
          <h3>${escapeHtml(sem.name)}</h3>
          <div class="row">
            <span class="badge">Semester CWA: ${fmt(semCwa)}</span>
            <span class="badge">Cumulative: ${fmt(cumCwa)}</span>
            <span class="badge">Semester GPA: ${fmt(gpa(sem.courses))}</span>
            <span class="badge">Cumulative GPA: ${fmt(gpa(allCourses(i + 1)))}</span>
            <button class="icon-btn" title="Delete semester" aria-label="Delete ${escapeHtml(sem.name)}" data-action="delSem" data-s="${i}">🗑</button>
          </div>
        </div>
        ${sem.courses.length ? `<div class="table-wrap"><table>
          <thead><tr><th>Code</th><th>Course</th><th>Credits</th><th>Score</th><th>Grade</th><th>Points</th><th></th></tr></thead>
          <tbody>${rows}</tbody></table></div>` : '<p class="hint">No courses yet.</p>'}
        <form class="course-form" data-s="${i}">
          <label class="sr-only" for="cname-${i}">Course name</label>
          <input id="cname-${i}" name="name" type="text" placeholder="Course name" required>
          <label class="sr-only" for="ccode-${i}">Course code</label>
          <input id="ccode-${i}" name="code" type="text" placeholder="Code">
          <label class="sr-only" for="ccredits-${i}">Credit hours</label>
          <input id="ccredits-${i}" name="credits" type="number" min="1" max="10" placeholder="Credits" required>
          <label class="sr-only" for="cscore-${i}">Score out of 100</label>
          <input id="cscore-${i}" name="score" type="number" min="0" max="100" step="0.01" placeholder="Score (0-100)" required>
          <button type="submit">Add</button>
        </form>
      </div>`;
  }).join("");
}

// chart
function drawChart() {
  const canvas = document.getElementById("chart");
  const ctx = canvas.getContext("2d");
  // make the canvas match the screen width (so it is not blurry on phones)
  const dpr = window.devicePixelRatio || 1;
  const W = canvas.clientWidth || 800, H = W < 500 ? 260 : 320, pad = 40;
  canvas.width = W * dpr; canvas.height = H * dpr; canvas.style.height = H + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.font = "13px Segoe UI, Arial";
  const css = getComputedStyle(document.body);
  const color = name => css.getPropertyValue(name).trim();
  const C = { grid: color("--border"), muted: color("--muted"), text: color("--text"),
              good: color("--good"), bar: color("--bar"), primary: color("--primary") };

  const data = semesters
    .map((s, i) => ({ name: s.name, sem: weightedAverage(s.courses), cum: weightedAverage(allCourses(i + 1)) }))
    .filter(d => d.sem !== null);

  // grid lines 0 to 100
  ctx.strokeStyle = C.grid; ctx.fillStyle = C.muted;
  for (let v = 0; v <= 100; v += 20) {
    const y = H - pad - (v / 100) * (H - 2 * pad);
    ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(W - 10, y); ctx.stroke();
    ctx.fillText(v, 8, y + 4);
  }
  // dashed line at 70 for first class
  const y70 = H - pad - 0.7 * (H - 2 * pad);
  ctx.strokeStyle = C.good; ctx.setLineDash([6, 4]);
  ctx.beginPath(); ctx.moveTo(pad, y70); ctx.lineTo(W - 10, y70); ctx.stroke();
  ctx.setLineDash([]); ctx.fillStyle = C.good; ctx.fillText("First Class (70)", W - 120, y70 - 6);

  if (data.length === 0) {
    ctx.fillStyle = C.muted;
    ctx.textAlign = "center";
    ctx.fillText("Add courses to see your progress.", W / 2, H / 2);
    ctx.textAlign = "start";
    return;
  }

  const slot = (W - pad - 10) / data.length;
  const yOf = v => H - pad - (v / 100) * (H - 2 * pad);

  data.forEach((d, i) => {
    const x = pad + i * slot + slot * 0.25;
    ctx.fillStyle = C.bar;
    ctx.fillRect(x, yOf(d.sem), slot * 0.5, H - pad - yOf(d.sem));
    ctx.fillStyle = C.text;
    ctx.fillText(d.sem.toFixed(1), x + slot * 0.25 - 12, yOf(d.sem) - 5);
    const maxChars = Math.max(3, Math.floor(slot / 8)); // fit label to the space available
    const label = d.name.length > maxChars ? d.name.slice(0, maxChars - 1) + "…" : d.name;
    ctx.fillStyle = C.muted;
    ctx.fillText(label, pad + i * slot + 4, H - pad + 18);
  });

  // cumulative CWA line
  ctx.strokeStyle = C.primary; ctx.lineWidth = 3; ctx.beginPath();
  data.forEach((d, i) => {
    const x = pad + i * slot + slot / 2, y = yOf(d.cum);
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.stroke(); ctx.lineWidth = 1;
  ctx.fillStyle = C.primary;
  data.forEach((d, i) => {
    ctx.beginPath(); ctx.arc(pad + i * slot + slot / 2, yOf(d.cum), 5, 0, Math.PI * 2); ctx.fill();
  });
}

// dashboard and remarks
function renderDashboard() {
  const profile = getProfiles()[currentUser];
  if (!profile) return;
  const firstName = profile.name.split(" ")[0];
  document.getElementById("greeting").textContent = `Hi, ${firstName} 👋`;
  document.getElementById("userEmail").textContent = profile.email;
  const remarksBox = document.getElementById("remarks");
  remarksBox.innerHTML = getRemarks().map(r => `<p>${r}</p>`).join("");
  remarksBox.dataset.class = classKey(weightedAverage(allCourses())); // side line matches the class colour
}

// remarks change depending on the student's CWA
function getRemarks() {
  const courses = allCourses();
  if (courses.length === 0) {
    return ["Add your first semester and courses below, and your remarks will show up here."];
  }
  const cwa = weightedAverage(courses);
  const remarks = [];

  if (cwa >= 70) {
    remarks.push(`<b>Excellent!</b> Your CWA of ${fmt(cwa)} is <span class="class-name">First Class</span>. Keep up the consistency.`);
  } else if (cwa >= 60) {
    remarks.push(`<b>Very good.</b> Your CWA of ${fmt(cwa)} is <span class="class-name">Second Class Upper</span>. You are ${(70 - cwa).toFixed(2)} marks from First Class.`);
  } else if (cwa >= 50) {
    remarks.push(`<b>Good, but you can do more.</b> Your CWA of ${fmt(cwa)} is <span class="class-name">Second Class Lower</span>. Aim for 60 to move up to Second Upper.`);
  } else if (cwa >= 40) {
    remarks.push(`<b>You are passing, but it's time to push.</b> Your CWA of ${fmt(cwa)} is <span class="class-name">a Pass</span>. Focus on your high-credit courses first.`);
  } else {
    remarks.push(`<b>Your CWA of ${fmt(cwa)} is <span class="class-name">below a pass</span>.</b> Talk to your academic advisor soon and make a study plan for next semester.`);
  }

  // best and worst course
  const sorted = [...courses].sort((a, b) => b.score - a.score);
  const best = sorted[0], worst = sorted[sorted.length - 1];
  if (courses.length > 1 && best.score !== worst.score) {
    remarks.push(`Your best course is ${escapeHtml(best.name)} (${best.score}) and your weakest is ${escapeHtml(worst.name)} (${worst.score}).`);
  }

  // is the CWA going up or down?
  const done = semesters.filter(s => s.courses.length);
  if (done.length >= 2) {
    const before = weightedAverage(done.slice(0, -1).flatMap(s => s.courses));
    remarks.push(cwa >= before
      ? `Your CWA went up from ${fmt(before)} to ${fmt(cwa)} after your last semester. 📈`
      : `Your CWA went down from ${fmt(before)} to ${fmt(cwa)} after your last semester. Check the tips below. 📉`);
  }

  remarks.push("Use the planner to see the score you need next semester.");
  return remarks;
}

// sign in and sign out
function showView() {
  document.body.classList.toggle("signed-in", !!currentUser);
  document.body.classList.toggle("signed-out", !currentUser);
  if (currentUser) {
    semesters = load();
    render();
  } else {
    renderSavedProfiles();
  }
}

function renderSavedProfiles() {
  const profiles = Object.values(getProfiles());
  const box = document.getElementById("savedProfiles");
  if (profiles.length === 0) { box.innerHTML = ""; return; }
  box.innerHTML = '<p class="hint" style="margin-top:1rem">Or continue as:</p><div class="profile-list">' +
    profiles.map(p => `<button type="button" class="secondary" data-email="${escapeHtml(p.email)}">${escapeHtml(p.name)}</button>`).join("") +
    "</div>";
}

function signIn(name, email) {
  email = email.trim().toLowerCase();
  const profiles = getProfiles();
  const isFirstEver = Object.keys(profiles).length === 0;
  profiles[email] = { name: name.trim() || (profiles[email] && profiles[email].name) || email, email };
  localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));

  // move results saved before sign-in existed into the first profile
  const oldData = localStorage.getItem("cwaTrackerData");
  if (isFirstEver && oldData && !localStorage.getItem("cwaTrackerData:" + email)) {
    localStorage.setItem("cwaTrackerData:" + email, oldData);
    localStorage.removeItem("cwaTrackerData");
  }

  currentUser = email;
  localStorage.setItem(CURRENT_KEY, email);
  showView();
}

// personal tips based on your results
function renderTips() {
  const list = document.getElementById("personalTips");
  const courses = allCourses();
  const tips = [];

  if (courses.length === 0) {
    list.innerHTML = "<li>Add your courses and results to get tips based on your own scores.</li>";
    return;
  }

  const { credits } = totals(courses);
  const cwa = weightedAverage(courses);

  // how far to the next class
  const nextMark = [40, 50, 60, 70].find(m => cwa < m);
  if (nextMark) {
    tips.push(`You are ${(nextMark - cwa).toFixed(2)} marks away from ${classify(nextMark)} (${nextMark}). Use the planner to see what you need next semester.`);
  } else {
    tips.push(`You are in First Class territory. Keep scoring 70 or more to stay there.`);
  }

  // the 2 courses that hurt the CWA the most (low score + many credits)
  const weak = [...courses].filter(c => c.score < 60)
    .sort((a, b) => (100 - b.score) * b.credits - (100 - a.score) * a.credits).slice(0, 2);
  weak.forEach(c => {
    tips.push(`${escapeHtml(c.name)} (${c.score}, ${c.credits} credits) pulled your CWA down. Give similar courses extra study time next semester.`);
  });

  // what +10 marks in a 3 credit course does
  const gain = (10 * 3) / (credits + 3);
  tips.push(`Every extra 10 marks you score in a 3-credit course next semester adds about ${gain.toFixed(2)} to your cumulative CWA.`);

  // compare the last 2 semesters
  const done = semesters.filter(s => s.courses.length);
  if (done.length >= 2) {
    const last = weightedAverage(done[done.length - 1].courses);
    const prev = weightedAverage(done[done.length - 2].courses);
    tips.push(last >= prev
      ? `Your latest semester (${last.toFixed(2)}) was better than the one before (${prev.toFixed(2)}). Keep doing what worked.`
      : `Your latest semester (${last.toFixed(2)}) dropped from ${prev.toFixed(2)}. Think about what changed and adjust your study plan.`);
  }

  list.innerHTML = tips.map(t => `<li>${t}</li>`).join("");
}

// planner
function runPlanner(e) {
  e.preventDefault();
  const target = parseFloat(document.getElementById("targetCwa").value);
  const future = parseFloat(document.getElementById("futureCredits").value);
  const out = document.getElementById("plannerResult");
  const current = weightedAverage(allCourses());
  const need = requiredAverage(target, future);

  let cls, msg;
  if (current === null) {
    cls = "good";
    msg = `You have no results yet, so you need an average of <b>${target.toFixed(2)}</b> in your courses to start at a CWA of ${target}.`;
  } else if (need <= current && need <= 100) {
    cls = "good";
    msg = `Your CWA is ${fmt(current)}. Average <b>${Math.max(0, need).toFixed(2)}</b> or more across the next ${future} credits to reach ${target}.` +
          (need <= 0 ? " You are already well above this target." : " You can do it even with a slight dip.");
  } else if (need <= 100) {
    cls = need > 85 ? "warn" : "good";
    msg = `Your CWA is ${fmt(current)}. You need an average of <b>${need.toFixed(2)}</b> across the next ${future} credits to reach ${target}.` +
          (need > 85 ? " That is tough. Try spreading the goal over more semesters." : " Aim for that score or higher in every course.");
  } else {
    cls = "bad";
    // how many credits would it take if you average 80
    const { points, credits } = totals(allCourses());
    const at80 = target < 80 ? Math.ceil((target * credits - points) / (80 - target)) : null;
    msg = `Reaching ${target} in the next ${future} credits would need ${need.toFixed(2)}, which is above 100. ` +
          (at80 ? `If you average 80, you would reach it after about <b>${at80}</b> more credits.` : "Try a lower target.");
  }
  out.className = `result show ${cls}`;
  out.innerHTML = msg;
}

// redraw the chart when dark mode is switched (the theme code is in common.js)
document.addEventListener("themechange", drawChart);

// buttons and forms
document.getElementById("semesterForm").addEventListener("submit", e => {
  e.preventDefault();
  const input = document.getElementById("semesterName");
  const name = input.value.trim();
  if (!name) return; // don't add a semester with only spaces as its name
  semesters.push({ name, courses: [] });
  input.value = "";
  render();
});

document.getElementById("semesters").addEventListener("submit", e => {
  if (!e.target.matches(".course-form")) return;
  e.preventDefault();
  const s = Number(e.target.dataset.s);
  const f = e.target.elements;
  semesters[s].courses.push({
    name: f.namedItem("name").value.trim(),
    code: f.namedItem("code").value.trim(),
    credits: Number(f.namedItem("credits").value),
    score: Number(f.namedItem("score").value)
  });
  render();
  document.querySelector(`.course-form[data-s="${s}"] input[name="name"]`).focus();
});

document.getElementById("semesters").addEventListener("click", e => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const s = Number(btn.dataset.s);
  if (btn.dataset.action === "delCourse") semesters[s].courses.splice(Number(btn.dataset.c), 1);
  if (btn.dataset.action === "delSem" && confirm(`Delete "${semesters[s].name}"?`)) semesters.splice(s, 1);
  render();
});

document.getElementById("plannerForm").addEventListener("submit", runPlanner);

// redraw chart if the screen size changes
let resizeTimer;
window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(drawChart, 150); });

document.getElementById("exportBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(semesters, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "cwa-data.json";
  a.click();
});

document.getElementById("importFile").addEventListener("change", e => {
  const file = e.target.files[0];
  if (!file) return;
  file.text().then(text => {
    try {
      const data = JSON.parse(text);
      // every semester needs a name and a list of courses with numbers for credits and score
      const ok = Array.isArray(data) && data.every(s =>
        typeof s.name === "string" && Array.isArray(s.courses) &&
        s.courses.every(c => typeof c.name === "string" && typeof c.credits === "number" && typeof c.score === "number"));
      if (!ok) throw new Error();
      data.forEach(s => s.courses.forEach(c => { c.code = c.code || ""; })); // older files had no code
      semesters = data;
      render();
    } catch { alert("That file is not valid CWA Tracker data."); }
    e.target.value = ""; // so the same file can be picked again
  });
});

// the Import button is really a label, so let Enter and Space open the file picker too
document.querySelector('label[for="importFile"]').addEventListener("keydown", e => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    document.getElementById("importFile").click();
  }
});

document.getElementById("clearBtn").addEventListener("click", () => {
  if (confirm("Delete all semesters and courses?")) { semesters = []; render(); }
});

document.getElementById("loginForm").addEventListener("submit", e => {
  e.preventDefault();
  signIn(document.getElementById("loginName").value, document.getElementById("loginEmail").value);
  e.target.reset();
});

document.getElementById("savedProfiles").addEventListener("click", e => {
  const btn = e.target.closest("button[data-email]");
  if (btn) signIn("", btn.dataset.email);
});

document.getElementById("signOutBtn").addEventListener("click", () => {
  currentUser = null;
  localStorage.removeItem(CURRENT_KEY);
  semesters = [];
  showView();
});

showView();
