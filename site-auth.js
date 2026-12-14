// The top right corner of the home page (job 213): "Sign in" when nobody is signed in, an avatar menu (Dashboard) when someone is.
// Job 22052: the email code is the only sign-in. This file reads no token and no account: it looks only at the small flag the app sets when a person signs in ("crank.signedIn" in local storage),
// and nothing else. Signing out is in the app's own account menu (the Dashboard).
(function () {
  'use strict';
  var slot = document.getElementById('account');
  if (!slot) return;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }

  /** Whether the app has set its signed-in flag in this browser (no name, no address, no token). */
  function readAccount() {
    try { return localStorage.getItem('crank.signedIn') === '1' ? { name: '', username: '' } : null; } catch (e) { return null; } // (storage blocked or unreadable: treated as signed out)
  }

  function initial(a) {
    var s = (a.name || a.username || '').trim();
    var m = s.match(/[A-Za-z0-9À-￿]/);
    return m ? m[0].toUpperCase() : '';
  }

  function drawSignedOut() {
    slot.textContent = '';
    var a = el('a', 'btn', 'Sign in');
    a.href = '/dashboard/';
    slot.appendChild(a);
  }

  var SILHOUETTE = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><circle cx="12" cy="8.5" r="4" fill="currentColor"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" fill="currentColor"/></svg>';

  function drawSignedIn(acct) {
    slot.textContent = '';
    var wrap = el('div', 'acct');
    var btn = el('button', 'avatar');
    btn.type = 'button';
    btn.id = 'acct-btn';
    btn.setAttribute('aria-haspopup', 'menu');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'acct-menu');
    btn.setAttribute('aria-label', 'Your account' + (acct.username ? ' (' + acct.username + ')' : ''));
    var ini = initial(acct);
    if (ini) btn.textContent = ini; else btn.innerHTML = SILHOUETTE;

    var menu = el('div', 'acct-menu');
    menu.id = 'acct-menu';
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-labelledby', 'acct-btn');
    menu.hidden = true;
    var dash = el('a', '', 'Dashboard');
    dash.href = '/dashboard/'; dash.setAttribute('role', 'menuitem');
    menu.appendChild(dash);
    wrap.appendChild(btn); wrap.appendChild(menu);
    slot.appendChild(wrap);

    var list = [dash];
    function open() { menu.hidden = false; btn.setAttribute('aria-expanded', 'true'); }
    function close(focusBtn) { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); if (focusBtn) btn.focus(); }
    btn.addEventListener('click', function () { if (menu.hidden) { open(); dash.focus(); } else close(false); });
    btn.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown') { e.preventDefault(); open(); dash.focus(); } });
    menu.addEventListener('keydown', function (e) {
      var i = list.indexOf(document.activeElement);
      if (e.key === 'Escape') { e.preventDefault(); close(true); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); list[(i + 1) % list.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); list[(i + list.length - 1) % list.length].focus(); }
      else if (e.key === 'Tab') close(false);
    });
    document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) close(false); });
  }

  function draw() { var a = readAccount(); if (a) drawSignedIn(a); else drawSignedOut(); }
  draw();
  // A page the Back button brings back from the browser's memory is looked at again (a person who signed out must not see the avatar).
  window.addEventListener('pageshow', function (e) { if (e && e.persisted) draw(); });
})();
