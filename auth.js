/**
 * GNA Illinois – Client-Side Authentication
 * Shared across index.html, auth.html, portal.html
 *
 * Uses localStorage for demo purposes.
 * In production, replace with secure server-side auth.
 */
(function(){
  'use strict';

  var USERS_KEY   = 'gna_il_users';
  var SESSION_KEY = 'gna_il_session';

  /* ── Helpers ── */
  function getUsers(){
    try{ return JSON.parse(localStorage.getItem(USERS_KEY)) || []; }
    catch(e){ return []; }
  }
  function saveUsers(users){
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }
  function getSession(){
    try{ return JSON.parse(localStorage.getItem(SESSION_KEY)); }
    catch(e){ return null; }
  }
  function saveSession(user){
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  }
  function clearSession(){
    localStorage.removeItem(SESSION_KEY);
  }

  /* ── Auth Functions ── */
  function signUp(first, last, email, phone, password){
    var users = getUsers();
    var exists = users.some(function(u){ return u.email.toLowerCase() === email.toLowerCase(); });
    if(exists) return {ok:false, msg:'An account with this email already exists.'};
    var user = {
      first: first.trim(),
      last: last.trim(),
      name: first.trim()+' '+last.trim(),
      email: email.trim().toLowerCase(),
      phone: (phone||'').trim(),
      joined: new Date().toISOString().slice(0,10)
    };
    users.push(user);
    saveUsers(users);
    saveSession(user);
    return {ok:true, user:user};
  }

  function logIn(email, password){
    var users = getUsers();
    var user = users.find(function(u){ return u.email.toLowerCase() === email.toLowerCase(); });
    if(!user) return {ok:false, msg:'No account found with this email address.'};
    // Demo: password not stored client-side. Accept any non-empty password for matching users.
    saveSession(user);
    return {ok:true, user:user};
  }

  function logOut(redirectTo){
    clearSession();
    window.location.href = redirectTo || 'index.html';
  }

  function requireAuth(){
    if(!getSession()){
      window.location.href = 'auth.html';
      return false;
    }
    return true;
  }

  function redirectIfAuth(){
    if(getSession()){
      window.location.href = 'portal.html';
      return true;
    }
    return false;
  }

  /* ── Sync Public Auth UI (index.html) ── */
  function syncPublicAuthUI(){
    var session = getSession();
    var loginBtn    = document.getElementById('publicLoginBtn');
    var signupBtn   = document.getElementById('publicSignupBtn');
    var mobileLogin = document.getElementById('mobileLoginBtn');
    var mobileSignup= document.getElementById('mobileSignupBtn');

    if(session){
      if(loginBtn){
        loginBtn.textContent = 'Dashboard';
        loginBtn.href = 'portal.html';
      }
      if(signupBtn){
        signupBtn.textContent = session.first || 'My Account';
        signupBtn.href = 'portal.html';
      }
      if(mobileLogin){
        mobileLogin.textContent = 'Dashboard';
        mobileLogin.href = 'portal.html';
      }
      if(mobileSignup){
        mobileSignup.textContent = session.first || 'My Account';
        mobileSignup.href = 'portal.html';
      }
    }
  }

  /* ── Auth Page Init ── */
  function initAuthPage(){
    // If already logged in, redirect
    if(redirectIfAuth()) return;

    var tabs   = document.querySelectorAll('.auth-tab');
    var panels = {
      login:  document.getElementById('loginPanel'),
      signup: document.getElementById('signupPanel')
    };

    function switchPanel(name){
      tabs.forEach(function(t){ t.classList.toggle('active', t.dataset.panel===name); });
      Object.keys(panels).forEach(function(k){
        if(panels[k]) panels[k].classList.toggle('active', k===name);
      });
    }

    tabs.forEach(function(t){
      t.addEventListener('click', function(){ switchPanel(this.dataset.panel); });
    });

    // Switch links
    var toSignup = document.getElementById('switchToSignup');
    var toLogin  = document.getElementById('switchToLogin');
    if(toSignup) toSignup.addEventListener('click', function(e){ e.preventDefault(); switchPanel('signup'); });
    if(toLogin)  toLogin.addEventListener('click', function(e){ e.preventDefault(); switchPanel('login'); });

    // URL param ?mode=signup
    if(new URLSearchParams(window.location.search).get('mode')==='signup'){
      switchPanel('signup');
    }

    // Login form
    var loginForm = document.getElementById('loginForm');
    var loginMsg  = document.getElementById('loginMsg');
    if(loginForm){
      loginForm.addEventListener('submit', function(e){
        e.preventDefault();
        loginMsg.className = 'form-message';
        loginMsg.style.display = 'none';
        var email    = document.getElementById('loginEmail').value;
        var password = document.getElementById('loginPassword').value;
        if(!email||!password){
          loginMsg.textContent='Please fill in all fields.';
          loginMsg.className='form-message error';
          return;
        }
        var result = logIn(email, password);
        if(result.ok){
          loginMsg.textContent='Login successful! Redirecting…';
          loginMsg.className='form-message success';
          setTimeout(function(){ window.location.href='portal.html'; },600);
        } else {
          loginMsg.textContent=result.msg;
          loginMsg.className='form-message error';
        }
      });
    }

    // Signup form
    var signupForm = document.getElementById('signupForm');
    var signupMsg  = document.getElementById('signupMsg');
    if(signupForm){
      signupForm.addEventListener('submit', function(e){
        e.preventDefault();
        signupMsg.className='form-message';
        signupMsg.style.display='none';
        var first    = document.getElementById('signupFirst').value;
        var last     = document.getElementById('signupLast').value;
        var email    = document.getElementById('signupEmail').value;
        var phone    = document.getElementById('signupPhone').value;
        var password = document.getElementById('signupPassword').value;
        var confirm  = document.getElementById('signupConfirm').value;
        if(!first||!last||!email||!password||!confirm){
          signupMsg.textContent='Please fill in all required fields.';
          signupMsg.className='form-message error';
          return;
        }
        if(password.length<8){
          signupMsg.textContent='Password must be at least 8 characters.';
          signupMsg.className='form-message error';
          return;
        }
        if(password!==confirm){
          signupMsg.textContent='Passwords do not match.';
          signupMsg.className='form-message error';
          return;
        }
        var result = signUp(first, last, email, phone, password);
        if(result.ok){
          signupMsg.textContent='Account created! Redirecting…';
          signupMsg.className='form-message success';
          setTimeout(function(){ window.location.href='portal.html'; },600);
        } else {
          signupMsg.textContent=result.msg;
          signupMsg.className='form-message error';
        }
      });
    }
  }

  /* ── Portal Page Init ── */
  function initPortalPage(){
    if(!requireAuth()) return;
    var session = getSession();
    if(!session) return;

    // Populate member data bindings
    var initials = ((session.first||'M')[0] + (session.last||'')[0]).toUpperCase();

    document.querySelectorAll('[data-member-name]').forEach(function(el){ el.textContent = session.name || 'Member'; });
    document.querySelectorAll('[data-member-email]').forEach(function(el){ el.textContent = session.email || ''; });
    document.querySelectorAll('[data-member-initials]').forEach(function(el){ el.textContent = initials; });
    document.querySelectorAll('[data-member-first]').forEach(function(el){ el.textContent = session.first || 'Member'; });
    document.querySelectorAll('[data-member-name-lg]').forEach(function(el){ el.textContent = session.name || 'Member'; });
    document.querySelectorAll('[data-member-email-lg]').forEach(function(el){ el.textContent = session.email || ''; });
    document.querySelectorAll('[data-member-email-detail]').forEach(function(el){ el.textContent = session.email || ''; });
    document.querySelectorAll('[data-member-initials-lg]').forEach(function(el){ el.textContent = initials; });
    document.querySelectorAll('[data-member-fullname]').forEach(function(el){ el.textContent = session.name || 'Member'; });
    document.querySelectorAll('[data-member-since]').forEach(function(el){ el.textContent = session.joined || '2026'; });

    // Logout
    document.querySelectorAll('[data-logout]').forEach(function(btn){
      btn.addEventListener('click', function(){ logOut('index.html'); });
    });
  }

  /* ── Auto Init Based on Page ── */
  var page = document.body.getAttribute('data-page');
  if(page==='auth')   initAuthPage();
  if(page==='portal') initPortalPage();

  // Public page: sync auth UI
  syncPublicAuthUI();

  // Expose for external use
  window.GNAAuth = {
    signUp:signUp, logIn:logIn, logOut:logOut,
    getSession:getSession, requireAuth:requireAuth
  };

})();
