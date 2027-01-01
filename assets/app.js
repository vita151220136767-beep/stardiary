const bgContainer = document.getElementById('bgStars');
const star5SVG = `<svg viewBox="0 0 24 24" fill="#ff5ca8"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`;
const star4SVG = `<svg viewBox="0 0 24 24" fill="#9d4edd"><path d="M12 1L15 9L23 12L15 15L12 23L9 15L1 12L9 9L12 1Z"/></svg>`;

for (let i = 0; i < 22; i++) {
  const div = document.createElement('div');
  div.className = 'bg-star';
  const size = Math.floor(Math.random() * 24) + 16;
  div.style.width = size + 'px';
  div.style.height = size + 'px';
  div.style.left = Math.random() * 96 + '%';
  div.style.top = Math.random() * 96 + '%';
  div.style.animationDelay = (Math.random() * 4) + 's';
  div.innerHTML = i % 2 === 0 ? star5SVG : star4SVG;
  bgContainer.appendChild(div);
}

let data = JSON.parse(localStorage.getItem('starDiaryData')) || {
  schedule: [], bells: [], hw: [], grades: []
};

function saveData() {
  localStorage.setItem('starDiaryData', JSON.stringify(data));
}

function switchTab(tabId, btn) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(tabId).classList.add('active');
  btn.classList.add('active');
}

// --- Уроки ---
function addSchedule() {
  const day = document.getElementById('schDay').value;
  const num = parseInt(document.getElementById('schNum').value);
  const subj = document.getElementById('schSubj').value.trim();
  const room = document.getElementById('schRoom').value.trim();
  if (!num || !subj) return;
  data.schedule.push({ id: Date.now(), day, num, subj, room });
  saveData();
  document.getElementById('schNum').value = '';
  document.getElementById('schSubj').value = '';
  document.getElementById('schRoom').value = '';
  renderSchedule();
}

function renderSchedule() {
  const container = document.getElementById('scheduleList');
  container.innerHTML = '';
  const days = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
  days.forEach(day => {
    const items = data.schedule.filter(i => i.day === day).sort((a, b) => a.num - b.num);
    if (items.length) {
      container.innerHTML += `<div class="day-title">✦ ${day}</div>`;
      items.forEach(item => {
        container.innerHTML += `<div class="item-card">
          <div style="display:flex;align-items:center;gap:10px;">
            <div class="star-badge">${item.num}</div>
            <div><strong>${item.subj}</strong> ${item.room ? `(каб. ${item.room})` : ''}</div>
          </div>
          <button class="del-btn" onclick="deleteItem('schedule', ${item.id})">✖</button>
        </div>`;
      });
    }
  });
}

// --- Звонки ---
function addBell() {
  const num = parseInt(document.getElementById('bellNum').value);
  const start = document.getElementById('bellStart').value;
  const end = document.getElementById('bellEnd').value;
  const brk = document.getElementById('bellBreak').value.trim();
  if (!num || !start || !end) return;
  data.bells.push({ id: Date.now(), num, start, end, brk });
  saveData();
  document.getElementById('bellNum').value = '';
  document.getElementById('bellBreak').value = '';
  renderBells();
}

function renderBells() {
  const container = document.getElementById('bellsList');
  container.innerHTML = '';
  data.bells.sort((a, b) => a.num - b.num).forEach(b => {
    container.innerHTML += `<div class="item-card">
      <div style="display:flex;align-items:center;gap:10px;">
        <div class="four-star-badge">${b.num}</div>
        <div><strong>${b.start} — ${b.end}</strong> ${b.brk ? `✦ Перемена: ${b.brk}` : ''}</div>
      </div>
      <button class="del-btn" onclick="deleteItem('bells', ${b.id})">✖</button>
    </div>`;
  });
}

// --- Домашка с датами ---
function setDefaultHwDates() {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const gInput = document.getElementById('hwDateGiven');
  const dInput = document.getElementById('hwDateDue');
  if (gInput && !gInput.value) gInput.value = today.toISOString().split('T')[0];
  if (dInput && !dInput.value) dInput.value = tomorrow.toISOString().split('T')[0];
}

function formatDateRu(dateStr) {
  if (!dateStr) return 'Без даты';
  const [y, m, d] = dateStr.split('-');
  return `${d}.${m}.${y}`;
}

function addHw() {
  const subj = document.getElementById('hwSubj').value.trim();
  const task = document.getElementById('hwTask').value.trim();
  const dateGiven = document.getElementById('hwDateGiven').value;
  const dateDue = document.getElementById('hwDateDue').value;
  if (!subj || !task) return;
  data.hw.unshift({ id: Date.now(), subj, task, dateGiven, dateDue, done: false });
  saveData();
  document.getElementById('hwSubj').value = '';
  document.getElementById('hwTask').value = '';
  renderHw();
}

function toggleHw(id) {
  const item = data.hw.find(i => i.id === id);
  if (item) item.done = !item.done;
  saveData();
  renderHw();
}

function renderHw() {
  setDefaultHwDates();
  const container = document.getElementById('hwList');
  container.innerHTML = '';

  const groups = {};
  data.hw.forEach(h => {
    const key = h.dateDue || 'Без срока';
    if (!groups[key]) groups[key] = [];
    groups[key].push(h);
  });

  Object.keys(groups).sort().forEach(dateKey => {
    const title = dateKey === 'Без срока' ? 'Без даты сдачи' : `На ${formatDateRu(dateKey)}`;
    container.innerHTML += `<div class="day-title">★ ${title}</div>`;

    groups[dateKey].sort((a, b) => a.done - b.done).forEach(h => {
      const givenBadge = h.dateGiven
        ? `<small class="hw-given">✦ задали: ${formatDateRu(h.dateGiven)}</small>`
        : '';
      container.innerHTML += `<div class="item-card">
        <div style="display:flex;align-items:center;gap:12px;">
          <div class="hw-check ${h.done ? 'done' : ''}" onclick="toggleHw(${h.id})" title="Отметить"></div>
          <div class="hw-text ${h.done ? 'done' : ''}">
            <strong>${h.subj}:</strong> ${h.task}
            ${givenBadge}
          </div>
        </div>
        <button class="del-btn" onclick="deleteItem('hw', ${h.id})">✖</button>
      </div>`;
    });
  });
}

// --- Оценки ---
function addGrade() {
  const subj = document.getElementById('grSubj').value.trim();
  const val = parseFloat(document.getElementById('grVal').value);
  const note = document.getElementById('grNote').value.trim();
  if (!subj || isNaN(val)) return;
  data.grades.unshift({ id: Date.now(), subj, val, note });
  saveData();
  document.getElementById('grSubj').value = '';
  document.getElementById('grVal').value = '';
  document.getElementById('grNote').value = '';
  renderGrades();
}

function renderGrades() {
  const container = document.getElementById('gradesList');
  const banner = document.getElementById('avgBanner');
  container.innerHTML = '';
  if (data.grades.length) {
    const avg = data.grades.reduce((s, g) => s + g.val, 0) / data.grades.length;
    banner.innerHTML = `★ Общий средний балл: ${avg.toFixed(2)}`;
  } else {
    banner.innerHTML = `✦ Общий средний балл: пока нет оценок`;
  }
  data.grades.forEach(g => {
    container.innerHTML += `<div class="item-card">
      <div style="display:flex;align-items:center;gap:10px;">
        <div class="star-badge">${g.val}</div>
        <div><strong>${g.subj}</strong> ${g.note ? `(${g.note})` : ''}</div>
      </div>
      <button class="del-btn" onclick="deleteItem('grades', ${g.id})">✖</button>
    </div>`;
  });
}

function deleteItem(section, id) {
  data[section] = data[section].filter(i => i.id !== id);
  saveData();
  renderAll();
}

function renderAll() {
  renderSchedule();
  renderBells();
  renderHw();
  renderGrades();
}

renderAll();
