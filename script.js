// CWA Tracker
// CWA = (score x credits) added up / total credits

const STORAGE_KEY = "cwaTrackerData";
let semesters = load();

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
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}
function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(semesters)); }

// showing things on the page
function render() {
  save();
  renderSummary();
  renderSemesters();
  drawChart();
}

function renderSummary() {
  const cum = weightedAverage(allCourses());
  document.getElementById("cumCwa").textContent = fmt(cum);
  document.getElementById("cumGpa").textContent = fmt(gpa(allCourses()));
  document.getElementById("cumClass").textContent = classify(cum);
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
        <td><button class="icon-btn" title="Remove course" data-action="delCourse" data-s="${i}" data-c="${j}">✕</button></td>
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
            <button class="icon-btn" title="Delete semester" data-action="delSem" data-s="${i}">🗑</button>
          </div>
        </div>
        ${sem.courses.length ? `<div class="table-wrap"><table>
          <thead><tr><th>Code</th><th>Course</th><th>Credits</th><th>Score</th><th>Grade</th><th>Points</th><th></th></tr></thead>
          <tbody>${rows}</tbody></table></div>` : '<p class="hint">No courses yet.</p>'}
        <form class="course-form" data-s="${i}">
          <input name="name" type="text" placeholder="Course name" required>
          <input name="code" type="text" placeholder="Code">
          <input name="credits" type="number" min="1" max="10" placeholder="Credits" required>
          <input name="score" type="number" min="0" max="100" step="0.01" placeholder="Score (0-100)" required>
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

// dark mode
const THEME_KEY = "cwaTrackerTheme";
function applyTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
  document.getElementById("themeToggle").textContent = theme === "dark" ? "☀️ Light" : "🌙 Dark";
  drawChart(); // redraw chart with the new colours
}
const savedTheme = localStorage.getItem(THEME_KEY) ||
  (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
applyTheme(savedTheme);
document.getElementById("themeToggle").addEventListener("click", () => {
  const next = document.body.classList.contains("dark") ? "light" : "dark";
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
});

// buttons and forms
document.getElementById("semesterForm").addEventListener("submit", e => {
  e.preventDefault();
  const input = document.getElementById("semesterName");
  semesters.push({ name: input.value.trim(), courses: [] });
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
      if (!Array.isArray(data)) throw new Error();
      semesters = data;
      render();
    } catch { alert("That file is not valid CWA Tracker data."); }
  });
});

document.getElementById("clearBtn").addEventListener("click", () => {
  if (confirm("Delete all semesters and courses?")) { semesters = []; render(); }
});

render();
