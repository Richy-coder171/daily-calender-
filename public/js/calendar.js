// calendar.js
// Builds a simple month calendar and sends the user to note.html when
// they click on a date.

let currentDate = new Date(); // today, used to know which month to show

const monthNames = ["January","February","March","April","May","June",
  "July","August","September","October","November","December"];

// ---- Check if the user is logged in; if not, send them to login page ----
async function checkAuth() {
  const res = await fetch('/api/check-auth');
  const data = await res.json();
  if (!data.loggedIn) {
    window.location.href = 'index.html';
  }
}

// ---- Draw the calendar grid for the current month ----
function renderCalendar() {
  const grid = document.getElementById('calGrid');
  grid.innerHTML = '';

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  document.getElementById('monthLabel').textContent = `${monthNames[month]} ${year}`;

  // Day name headers
  const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  dayNames.forEach(d => {
    const el = document.createElement('div');
    el.className = 'cal-day-name';
    el.textContent = d;
    grid.appendChild(el);
  });

  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 = Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Empty boxes before day 1 (to line up the grid correctly)
  for (let i = 0; i < firstDayOfMonth; i++) {
    const empty = document.createElement('div');
    empty.className = 'cal-day empty';
    grid.appendChild(empty);
  }

  // One box per day of the month
  for (let day = 1; day <= daysInMonth; day++) {
    const cell = document.createElement('div');
    cell.className = 'cal-day';
    cell.textContent = day;

    // Build a date string like 2026-12-05
    const mm = String(month + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    const dateStr = `${year}-${mm}-${dd}`;

    cell.addEventListener('click', () => {
      window.location.href = `note.html?date=${dateStr}`;
    });

    grid.appendChild(cell);
  }
}

document.getElementById('prevBtn').addEventListener('click', () => {
  currentDate.setMonth(currentDate.getMonth() - 1);
  renderCalendar();
});

document.getElementById('nextBtn').addEventListener('click', () => {
  currentDate.setMonth(currentDate.getMonth() + 1);
  renderCalendar();
});

document.getElementById('logoutBtn').addEventListener('click', async () => {
  await fetch('/api/logout', { method: 'POST' });
  window.location.href = 'index.html';
});

// ---- Start ----
checkAuth();
renderCalendar();
