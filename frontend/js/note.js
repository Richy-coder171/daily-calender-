// Read the selected date from a URL such as note.html?date=2026-12-05.
const query = new URLSearchParams(window.location.search);
const now = new Date();
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
// If this page is opened directly, use today's date so Save still has a date.
const selectedDate = query.get('date') || today;
let activeTab = 'diary';

// Check the session and load saved text for the selected date.
async function loadEntry() {
  const message = document.getElementById('message');
  try {
    const authResponse = await fetch(`${API_BASE_URL}/api/check-auth`, {
      credentials: 'include'
    });
    const authData = await authResponse.json();
    if (!authData.loggedIn) {
      window.location.href = 'index.html';
      return;
    }

    document.getElementById('dateHeading').textContent = `Notebook - ${selectedDate}`;
    const response = await fetch(
      `${API_BASE_URL}/api/entry/${encodeURIComponent(selectedDate)}`,
      { credentials: 'include' }
    );
    const entry = await response.json();

    if (!response.ok) {
      message.textContent = entry.error || 'Could not load this entry.';
      return;
    }

    document.getElementById('diaryBox').value = entry.diary || '';
    document.getElementById('notesBox').value = entry.notes || '';
  } catch (error) {
    message.textContent = 'Could not reach the backend. Make sure it is running.';
  }
}

// Switch between the diary and notes text boxes.
function showTab(tab) {
  activeTab = tab;
  const diaryBox = document.getElementById('diaryBox');
  const notesBox = document.getElementById('notesBox');
  const diaryButton = document.getElementById('diaryTabBtn');
  const notesButton = document.getElementById('notesTabBtn');

  if (tab === 'diary') {
    diaryBox.style.display = 'block';
    notesBox.style.display = 'none';
    diaryButton.classList.add('active');
    notesButton.classList.remove('active');
  } else {
    diaryBox.style.display = 'none';
    notesBox.style.display = 'block';
    diaryButton.classList.remove('active');
    notesButton.classList.add('active');
  }
}

// Send the active text box to the backend for this date.
document.getElementById('saveBtn').addEventListener('click', async () => {
  const message = document.getElementById('message');
  const content = activeTab === 'diary'
    ? document.getElementById('diaryBox').value
    : document.getElementById('notesBox').value;

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/entry/${encodeURIComponent(selectedDate)}`,
      {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: activeTab, content })
      }
    );
    const data = await response.json();
    message.style.color = response.ok ? 'green' : '#d33';
    message.textContent = data.message || data.error;
  } catch (error) {
    message.textContent = 'Could not reach the backend. Make sure it is running.';
  }
});

loadEntry();
