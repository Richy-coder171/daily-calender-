let currentDate = new Date();

const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

async function checkAuth() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/check-auth`, {
      credentials: 'include'
    });
    const data = await response.json();
    if (!data.loggedIn) {
      window.location.href = 'index.html';
    }
  } catch (error) {
    document.getElementById('message').textContent = 'Could not reach the backend.';
  }
}

function renderCalendar() {
  const grid = document.getElementById('calGrid');
  grid.innerHTML = '';

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  document.getElementById('monthLabel').textContent = `${monthNames[month]} ${year}`;

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  dayNames.forEach((dayName) => {
    const heading = document.createElement('div');
    heading.className = 'cal-day-name';
    heading.textContent = dayName;
    grid.appendChild(heading);
  });

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  for (let i = 0; i < firstDayOfMonth; i += 1) {
    const emptyCell = document.createElement('div');
    emptyCell.className = 'cal-day empty';
    grid.appendChild(emptyCell);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const cell = document.createElement('div');
    cell.className = 'cal-day';
    cell.textContent = day;

    const monthText = String(month + 1).padStart(2, '0');
    const dayText = String(day).padStart(2, '0');
    const dateText = `${year}-${monthText}-${dayText}`;

    cell.addEventListener('click', () => {
      window.location.href = `note.html?date=${dateText}`;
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
  try {
    await fetch(`${API_BASE_URL}/api/logout`, {
      method: 'POST',
      credentials: 'include'
    });
  } finally {
    window.location.href = 'index.html';
  }
});

checkAuth();
renderCalendar();
