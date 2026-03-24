
auth.onAuthStateChanged(user => {
  if (user) {
    window.location.href = 'dashboard.html';
  }
});


function switchTab(tab) {
  const loginForm  = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');
  const tabLogin   = document.getElementById('tab-login');
  const tabSignup  = document.getElementById('tab-signup');
  const indicator  = document.getElementById('tab-indicator');

  clearAllErrors();

  if (tab === 'login') {
    loginForm.classList.add('active');
    signupForm.classList.remove('active');
    tabLogin.classList.add('active');
    tabSignup.classList.remove('active');
    indicator.classList.remove('right');
  } else {
    signupForm.classList.add('active');
    loginForm.classList.remove('active');
    tabSignup.classList.add('active');
    tabLogin.classList.remove('active');
    indicator.classList.add('right');
  }
}


async function handleLogin(e) {
  e.preventDefault();
  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  clearAllErrors();
  setLoading('login-btn', true);

  try {
    await auth.signInWithEmailAndPassword(email, password);
    // onAuthStateChanged will redirect automatically
  } catch (err) {
    setLoading('login-btn', false);   // ← stop spinner on error
    showError('login-error', getAuthError(err.code));
  }
}


async function handleSignup(e) {
  e.preventDefault();
  const name     = document.getElementById('signup-name').value.trim();
  const email    = document.getElementById('signup-email').value.trim();
  const password = document.getElementById('signup-password').value;

  clearAllErrors();
  setLoading('signup-btn', true);

  try {
    const cred = await auth.createUserWithEmailAndPassword(email, password);
    await cred.user.updateProfile({ displayName: name });

 
    await db.ref('users/' + cred.user.uid).set({
      name, email, createdAt: Date.now()
    });

    // onAuthStateChanged will redirect automatically
  } catch (err) {
    setLoading('signup-btn', false);  // ← stop spinner on error
    showError('signup-error', getAuthError(err.code));
  }
}


function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  const icon  = btn.querySelector('i');
  if (input.type === 'password') {
    input.type = 'text';
    icon.className = 'fa-regular fa-eye-slash';
  } else {
    input.type = 'password';
    icon.className = 'fa-regular fa-eye';
  }
}


function setLoading(btnId, loading) {
  const btn     = document.getElementById(btnId);
  if (!btn) return;
  btn.disabled  = loading;
  btn.querySelector('.btn-text').classList.toggle('hidden', loading);
  btn.querySelector('.btn-spinner').classList.toggle('hidden', !loading);
}

function showError(elId, msg) {
  const el = document.getElementById(elId);
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
}

function clearAllErrors() {
  ['login-error','signup-error','signup-success'].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.textContent = ''; el.classList.add('hidden'); }
  });
}

function getAuthError(code) {
  const map = {
    'auth/user-not-found':        'No account found with this email.',
    'auth/wrong-password':        'Incorrect password. Please try again.',
    'auth/invalid-email':         'Please enter a valid email address.',
    'auth/email-already-in-use':  'An account with this email already exists.',
    'auth/weak-password':         'Password must be at least 6 characters.',
    'auth/too-many-requests':     'Too many attempts. Please try again later.',
    'auth/network-request-failed':'Network error. Check your connection.',
    'auth/invalid-credential':    'Invalid email or password.',
    'auth/operation-not-allowed': 'Email/password sign-in is not enabled.',
    'auth/user-disabled':         'This account has been disabled.',
  };
  return map[code] || 'Something went wrong. Please try again.';
}