// ════════════════════════════════════════
//  guard.js
//  Har dashboard page par ye file load hoti hai
//  Login nahi? → index.html par wapas
// ════════════════════════════════════════

auth.onAuthStateChanged(user => {
  if (!user) {
    window.location.href = 'index.html';
    return;
  }

  // Set user info in sidebar + topbar
  const email  = user.email || '';
  const name   = user.displayName || email;
  const letter = email.charAt(0).toUpperCase();

  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

  set('sidebar-email', email);
  set('topbar-email',  email);
  set('sidebar-avatar', letter);
  set('topbar-avatar',  letter);
});

// ─── SIDEBAR TOGGLE (mobile) ──────────
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

document.addEventListener('click', e => {
  const sidebar = document.getElementById('sidebar');
  const menuBtn = document.querySelector('.menu-btn');
  if (window.innerWidth <= 768 &&
      sidebar && sidebar.classList.contains('open') &&
      !sidebar.contains(e.target) &&
      menuBtn && e.target !== menuBtn) {
    sidebar.classList.remove('open');
  }
});

// ─── LOGOUT ───────────────────────────
async function handleLogout() {
  await auth.signOut();
  window.location.href = 'index.html';
}

// ─── TOAST ────────────────────────────
let _toastTimer;
function showToast(msg, isError = false) {
  const toast = document.getElementById('toast');
  const icon  = document.getElementById('toast-icon');
  const text  = document.getElementById('toast-msg');
  if (!toast) return;

  text.textContent = msg;
  toast.classList.remove('hidden', 'error');
  icon.className = 'fa-solid ' + (isError ? 'fa-circle-exclamation' : 'fa-circle-check');
  if (isError) toast.classList.add('error');

  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => toast.classList.add('hidden'), 3200);
}