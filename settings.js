
auth.onAuthStateChanged(user => {
  if (!user) return;

  const set = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  set('s-name',  user.displayName || 'Not set');
  set('s-email', user.email);
  set('s-uid',   user.uid);

  const verifiedEl = document.getElementById('s-verified');
  if (verifiedEl) {
    if (user.emailVerified) {
      verifiedEl.textContent = '✓ Verified';
      verifiedEl.className   = 'badge-active';
    } else {
      verifiedEl.textContent = '✗ Not Verified';
      verifiedEl.className   = 'badge-warn';
    }
  }
});

// ─── PASSWORD RESET ───────────────────
async function sendPasswordReset() {
  const user = auth.currentUser;
  if (!user) return;

  const btn = document.getElementById('reset-btn');
  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';

  const msgEl = document.getElementById('reset-msg');
  const errEl = document.getElementById('reset-error');
  msgEl.classList.add('hidden');
  errEl.classList.add('hidden');

  try {
    await auth.sendPasswordResetEmail(user.email);
    msgEl.textContent = '✓ Reset email sent to ' + user.email;
    msgEl.classList.remove('hidden');
  } catch (err) {
    errEl.textContent = 'Failed to send reset email. Try again.';
    errEl.classList.remove('hidden');
    console.error(err);
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="fa-solid fa-envelope"></i> Send Reset Email';
  }
}