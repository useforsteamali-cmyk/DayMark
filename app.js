const DAYS = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];
const STORE = "weekmark-data-v1";
const THEME = "weekmark-theme-v1";
let state = loadState();
let clickTimers = new Map();

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE));
    if (saved && Array.isArray(saved.rows)) return saved;
  } catch (_) {}
  return { rows: ["ردیف ۱", "ردیف ۲", "ردیف ۳"], marks: {} };
}
function save() { localStorage.setItem(STORE, JSON.stringify(state)); }
function applyTheme() {
  const light = localStorage.getItem(THEME) === "light";
  document.documentElement.classList.toggle("light", light);
  document.querySelector('meta[name="theme-color"]').content = light ? "#f7f7f7" : "#101010";
  document.getElementById("themeBtn").textContent = light ? "🌙 تم مشکی" : "☀️ تم سفید";
}
function render() {
  const head = document.getElementById("headRow");
  head.innerHTML = '<th class="task-head">عنوان</th>' + DAYS.map(d => `<th>${d}</th>`).join("");
  const body = document.getElementById("tableBody");
  body.innerHTML = "";
  state.rows.forEach((name, r) => {
    const tr = document.createElement("tr");
    const nameCell = document.createElement("td");
    const input = document.createElement("input");
    input.className = "task-name";
    input.value = name;
    input.setAttribute("aria-label", `نام ردیف ${r+1}`);
    input.addEventListener("change", () => { state.rows[r] = input.value.trim() || `ردیف ${r+1}`; save(); });
    nameCell.append(input);
    tr.append(nameCell);
    DAYS.forEach((_, c) => {
      const td = document.createElement("td");
      const key = `${r}:${c}`;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mark-cell";
      btn.setAttribute("aria-label", `${state.rows[r]}، ${DAYS[c]}`);
      updateMarkButton(btn, state.marks[key] || 0);
      // A short delay distinguishes single tap from double tap on touch screens.
      btn.addEventListener("click", () => {
        if (clickTimers.has(key)) {
          clearTimeout(clickTimers.get(key));
          clickTimers.delete(key);
          state.marks[key] = 2;
          save(); updateMarkButton(btn, 2);
        } else {
          const timer = setTimeout(() => {
            clickTimers.delete(key);
            const next = state.marks[key] === 1 ? 0 : 1;
            state.marks[key] = next;
            save(); updateMarkButton(btn, next);
          }, 260);
          clickTimers.set(key, timer);
        }
      });
      td.append(btn); tr.append(td);
    });
    body.append(tr);
  });
}
function updateMarkButton(btn, value) {
  btn.textContent = value === 1 ? "✓" : value === 2 ? "✕" : "";
  btn.classList.toggle("checked", value === 1);
  btn.classList.toggle("crossed", value === 2);
}
document.getElementById("themeBtn").addEventListener("click", () => {
  localStorage.setItem(THEME, localStorage.getItem(THEME) === "light" ? "dark" : "light");
  applyTheme();
});
document.getElementById("addRow").addEventListener("click", () => {
  state.rows.push(`ردیف ${state.rows.length + 1}`); save(); render();
});
document.getElementById("removeRow").addEventListener("click", () => {
  if (!state.rows.length) return;
  if (!confirm("آخرین ردیف حذف شود؟")) return;
  const last = state.rows.length - 1;
  state.rows.pop();
  Object.keys(state.marks).forEach(k => { if (Number(k.split(":")[0]) >= last) delete state.marks[k]; });
  save(); render();
});
const dialog = document.getElementById("confirmDialog");
document.getElementById("clearAll").addEventListener("click", () => dialog.showModal());
document.getElementById("confirmClear").addEventListener("click", () => {
  state.marks = {}; save(); render();
});
applyTheme(); render();
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
