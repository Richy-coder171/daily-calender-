// Show one form and hide the other when the user changes tabs.
function showTab(tab) {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const loginTabBtn = document.getElementById('loginTabBtn');
  const registerTabBtn = document.getElementById('registerTabBtn');

  if (tab === 'login') {
    loginForm.style.display = 'block';
    registerForm.style.display = 'none';
    loginTabBtn.classList.add('active');
    registerTabBtn.classList.remove('active');
  } else {
    loginForm.style.display = 'none';
    registerForm.style.display = 'block';
    loginTabBtn.classList.remove('active');
    registerTabBtn.classList.add('active');
  }

  document.getElementById('message').textContent = '';
}

// Send the login form to the backend. Credentials allow the session cookie.
document.getElementById('loginForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const message = document.getElementById('message');

  try {
    const response = await fetch(`${API_BASE_URL}/api/login`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await response.json();

    if (response.ok) {
      window.location.href = 'calendar.html';
    } else {
      message.textContent = data.error;
    }
  } catch (error) {
    message.textContent = 'Could not reach the backend. Make sure it is running.';
  }
});

// Create an account, then show the login form.
document.getElementById('registerForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = document.getElementById('registerEmail').value;
  const password = document.getElementById('registerPassword').value;
  const message = document.getElementById('message');

  try {
    const response = await fetch(`${API_BASE_URL}/api/register`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await response.json();

    if (response.ok) {
      showTab('login');
      message.style.color = 'green';
      message.textContent = `${data.message} Please log in now.`;
    } else {
      message.style.color = '#d33';
      message.textContent = data.error;
    }
  } catch (error) {
    message.textContent = 'Could not reach the backend. Make sure it is running.';
  }
});
