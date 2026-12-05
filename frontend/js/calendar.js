// This date is used to decide which month to draw.
let currentDate = new Date();

const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

// Ask the backend if the browser has a valid login session.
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

// Build the month grid using the number of days in the selected month.
function renderCalendar() {
  const grid = document.getElementById('calGrid');
  grid.innerHTML = '';

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  document.getElementById('monthLabel').textContent = `${monthNames[month]} ${year}`;

  // Add the weekday headings across the top of the calendar.
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  dayNames.forEach((dayName) => {
    const heading = document.createElement('div');
    heading.className = 'cal-day-name';
    heading.textContent = dayName;
    grid.appendChild(heading);
  });

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Empty cells line up the first date with the correct weekday.
  for (let i = 0; i < firstDayOfMonth; i += 1) {
    const emptyCell = document.createElement('div');
    emptyCell.className = 'cal-day empty';
    grid.appendChild(emptyCell);
  }

  // Add each date and open its diary page when it is clicked.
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

// Move the calendar back one month.
document.getElementById('prevBtn').addEventListener('click', () => {
  currentDate.setMonth(currentDate.getMonth() - 1);
  renderCalendar();
});

// Move the calendar forward one month.
document.getElementById('nextBtn').addEventListener('click', () => {
  currentDate.setMonth(currentDate.getMonth() + 1);
  renderCalendar();
});

// Ask the backend to end the session before returning to the login page.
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
