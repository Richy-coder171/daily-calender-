// note.js
// Loads and saves the diary/notes for the date chosen on the calendar.

// Get the date from the URL, e.g. note.html?date=2026-12-05
const params = new URLSearchParams(window.location.search);
const date = params.get('date');

let activeTab = 'diary'; // which textarea is currently showing

// ---- Check login, then set up the page ----
async function init() {
  const authRes = await fetch('/api/check-auth');
  const authData = await authRes.json();
  if (!authData.loggedIn) {
    window.location.href = 'index.html';
    return;
  }

  if (!date) {
    document.getElementById('message').textContent = 'No date selected.';
    return;
  }

  document.getElementById('dateHeading').textContent = `Notebook - ${date}`;

  // Load any previously saved diary/notes for this date
  const res = await fetch(`/api/entry/${date}`);
  const entry = await res.json();
  document.getElementById('diaryBox').value = entry.diary || '';
  document.getElementById('notesBox').value = entry.notes || '';
}

// ---- Switch between "Diary" and "Notes" tabs ----
function showTab(tab) {
  activeTab = tab;
  const diaryBox = document.getElementById('diaryBox');
  const notesBox = document.getElementById('notesBox');
  const diaryTabBtn = document.getElementById('diaryTabBtn');
  const notesTabBtn = document.getElementById('notesTabBtn');

  if (tab === 'diary') {
    diaryBox.style.display = 'block';
    notesBox.style.display = 'none';
    diaryTabBtn.classList.add('active');
    notesTabBtn.classList.remove('active');
  } else {
    diaryBox.style.display = 'none';
    notesBox.style.display = 'block';
    diaryTabBtn.classList.remove('active');
    notesTabBtn.classList.add('active');
  }
}

// ---- Save button ----
document.getElementById('saveBtn').addEventListener('click', async () => {
  const content = activeTab === 'diary'
    ? document.getElementById('diaryBox').value
    : document.getElementById('notesBox').value;

  const res = await fetch(`/api/entry/${date}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: activeTab, content })
  });
  const data = await res.json();

  const msg = document.getElementById('message');
  msg.style.color = 'green';
  msg.textContent = data.message;
  setTimeout(() => { msg.textContent = ''; }, 2000);
});

init();
