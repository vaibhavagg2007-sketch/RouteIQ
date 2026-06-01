/* ============================================================
   AUTH CHECK — only redirect on protected pages if needed
   ============================================================ */
(function() {
  try {
    var page = location.pathname.split("/").pop() || "index.html";
    if (!page || page === "") page = "index.html";
    // Only login.html is public; but for the sub-pages we allow access
    // so the multi-file version works without forced redirects
    var publicPages = ["login.html", "quiz.html", "shop.html", "todo.html", "index.html", ""];
    // No redirect — let each page render; login handled by index.html SPA
  } catch(e) { /* silently fail */ }
})();


/* ============================================================
   SmartPortal — script.js
   ============================================================ */

/* ── PAGE TRANSITION ANIMATION ── */
(function() {
  // Animate cards in with stagger on page load
  document.addEventListener('DOMContentLoaded', () => {
    const cards = document.querySelectorAll('.card, .stat-card, .project-card, .skill-card, .product-card, .task-item');
    cards.forEach((el, i) => {
      el.style.animationDelay = `${0.05 + i * 0.06}s`;
    });
  });
})();

/* ── SIDEBAR ── */
function toggleSidebar() {
  const sidebar = document.querySelector('.sidebar');
  const overlay = document.querySelector('.sidebar-overlay');
  const isOpen = sidebar.classList.toggle('open');
  overlay.classList.toggle('show', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
}

/* ── NOTIFICATIONS ── */
const NOTIFICATIONS = [
  { icon: '🎉', title: 'Quiz Completed!', msg: 'You scored 8/10 on the Web Dev Quiz', time: '2m ago', unread: true },
  { icon: '🛒', title: 'Cart Updated', msg: 'Clean Code was added to your cart', time: '15m ago', unread: true },
  { icon: '✅', title: 'Task Done', msg: '"Build portfolio homepage" marked complete', time: '1h ago', unread: false },
  { icon: '📬', title: 'New Message', msg: 'Someone reached out via your contact form', time: '3h ago', unread: false },
];

function toggleNotifications() {
  const panel = document.getElementById('notif-panel');
  if (!panel) return;
  const isOpen = panel.classList.toggle('open');
  if (isOpen) renderNotifications();
  // Close when clicking outside
  if (isOpen) {
    setTimeout(() => {
      document.addEventListener('click', closeNotifOutside, { once: true });
    }, 10);
  }
}

function closeNotifOutside(e) {
  const panel = document.getElementById('notif-panel');
  const btn = document.getElementById('notif-btn');
  if (panel && !panel.contains(e.target) && (!btn || !btn.contains(e.target))) {
    panel.classList.remove('open');
  }
}

function renderNotifications() {
  const list = document.getElementById('notif-list');
  if (!list) return;
  list.innerHTML = NOTIFICATIONS.map((n, i) => `
    <div class="notif-item ${n.unread ? 'unread' : ''}" onclick="markRead(${i})">
      <div class="notif-icon-wrap">${n.icon}</div>
      <div class="notif-content">
        <div class="notif-title">${n.title}</div>
        <div class="notif-msg">${n.msg}</div>
        <div class="notif-time">${n.time}</div>
      </div>
      ${n.unread ? '<div class="notif-dot-badge"></div>' : ''}
    </div>
  `).join('');
}

function markRead(i) {
  NOTIFICATIONS[i].unread = false;
  renderNotifications();
  updateNotifBadge();
}

function markAllRead() {
  NOTIFICATIONS.forEach(n => n.unread = false);
  renderNotifications();
  updateNotifBadge();
}

function updateNotifBadge() {
  const count = NOTIFICATIONS.filter(n => n.unread).length;
  const dot = document.querySelector('.notif-dot');
  const badge = document.getElementById('notif-count');
  if (dot) dot.style.display = count > 0 ? 'block' : 'none';
  if (badge) badge.textContent = count;
}

/* ── PROFILE / AUTH STATE ── */

// Default profile data
const DEFAULT_PROFILE = {
  name: 'Vaibhav Aggarwal',
  role: 'CSE · Sem 2 · 2025',
  email: 'vaibhav@amrita.edu',
  mobile: '7982213089',
  address: 'Haridwar, Uttarakhand',
  location: 'Haridwar, Uttarakhand',
  photo: 'vaibhav.jpeg'
};

function getProfile() {
  const stored = JSON.parse(localStorage.getItem('sp_profile') || 'null');
  return stored ? { ...DEFAULT_PROFILE, ...stored } : { ...DEFAULT_PROFILE };
}

function saveProfile(data) {
  localStorage.setItem('sp_profile', JSON.stringify(data));
}

function checkAuthState() {
  const user = JSON.parse(localStorage.getItem('sp_user') || 'null');
  const profile = getProfile();
  const signInBtns = document.querySelectorAll('.sign-in-btn');
  const profileBtns = document.querySelectorAll('.profile-btn-wrap');

  if (user && user.loggedIn) {
    signInBtns.forEach(el => el.style.display = 'none');
    profileBtns.forEach(el => el.style.display = 'flex');
    // Set profile photo in topbar
    document.querySelectorAll('.topbar-avatar').forEach(img => {
      img.src = profile.photo || 'vaibhav.jpeg';
    });
    // Update profile dropdown name/role
    document.querySelectorAll('.profile-dd-name').forEach(el => el.textContent = profile.name);
    document.querySelectorAll('.profile-dd-role').forEach(el => el.textContent = profile.role);
    document.querySelectorAll('.profile-dd-img').forEach(img => img.src = profile.photo || 'vaibhav.jpeg');
  } else {
    signInBtns.forEach(el => el.style.display = 'flex');
    profileBtns.forEach(el => el.style.display = 'none');
  }

  // Always update sidebar user card
  updateSidebarUserCard(profile);
}

function updateSidebarUserCard(profile) {
  if (!profile) profile = getProfile();
  const avatarEl = document.querySelector('.user-avatar');
  const nameEl   = document.querySelector('.user-name');
  const roleEl   = document.querySelector('.user-role');
  const card     = document.querySelector('.user-card');

  if (nameEl) nameEl.textContent = profile.name;
  if (roleEl) roleEl.textContent = profile.location || profile.role;

  if (avatarEl) {
    avatarEl.innerHTML = '';
    avatarEl.style.padding = '0';
    avatarEl.style.overflow = 'hidden';
    const img = document.createElement('img');
    img.src = profile.photo || 'vaibhav.jpeg';
    img.alt = profile.name;
    img.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:50%';
    img.onerror = () => { avatarEl.innerHTML = profile.name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase(); img.remove(); };
    avatarEl.appendChild(img);
  }

  // Make card clickable to open profile editor
  if (card && !card.dataset.profileBound) {
    card.dataset.profileBound = '1';
    card.style.cursor = 'pointer';
    card.title = 'Edit Profile';
    card.addEventListener('click', openProfileEditor);
    // Add small edit hint
    const hint = document.createElement('span');
    hint.style.cssText = 'margin-left:auto;font-size:.7rem;color:var(--blue-primary);opacity:.7;';
    hint.textContent = '✏️';
    card.appendChild(hint);
  }
}

/* ════════════════════════════════════════════════════════════
   PROFILE EDITOR MODAL
   ════════════════════════════════════════════════════════════ */
function injectProfileModal() {
  if (document.getElementById('profile-editor-modal')) return;
  const modal = document.createElement('div');
  modal.id = 'profile-editor-modal';
  modal.style.cssText = `
    position:fixed;inset:0;z-index:9999;
    display:none;align-items:center;justify-content:center;
    background:rgba(15,23,42,.55);backdrop-filter:blur(6px);
    padding:1rem;
  `;
  modal.innerHTML = `
    <div id="pe-box" style="
      background:#fff;border-radius:20px;width:100%;max-width:480px;
      box-shadow:0 24px 60px rgba(37,99,235,.18);
      overflow:hidden;animation:scaleIn .3s cubic-bezier(.4,0,.2,1);
      max-height:90vh;overflow-y:auto;
    ">
      <!-- Header -->
      <div style="background:linear-gradient(135deg,#2563eb,#60a5fa);padding:1.4rem 1.5rem;display:flex;align-items:center;justify-content:space-between;">
        <div>
          <div style="font-family:'Outfit',sans-serif;font-size:1.15rem;font-weight:800;color:#fff;">Edit Profile</div>
          <div style="font-size:.75rem;color:rgba(255,255,255,.75);margin-top:.15rem;">Update your personal information</div>
        </div>
        <button onclick="closeProfileEditor()" style="
          background:rgba(255,255,255,.2);border:none;cursor:pointer;
          width:32px;height:32px;border-radius:50%;color:#fff;font-size:1rem;
          display:flex;align-items:center;justify-content:center;
          transition:background .2s;
        " onmouseover="this.style.background='rgba(255,255,255,.35)'" onmouseout="this.style.background='rgba(255,255,255,.2)'">✕</button>
      </div>

      <!-- Photo section -->
      <div style="padding:1.5rem 1.5rem .5rem;display:flex;flex-direction:column;align-items:center;gap:.75rem;">
        <div style="position:relative;display:inline-block;">
          <img id="pe-photo-preview" src="vaibhav.jpeg" alt="Profile"
            style="width:88px;height:88px;border-radius:50%;object-fit:cover;border:3px solid #2563eb;box-shadow:0 4px 16px rgba(37,99,235,.2);" />
          <label for="pe-photo-input" style="
            position:absolute;bottom:0;right:0;
            width:26px;height:26px;border-radius:50%;
            background:#2563eb;color:#fff;cursor:pointer;
            display:flex;align-items:center;justify-content:center;
            font-size:.75rem;border:2px solid #fff;
            box-shadow:0 2px 6px rgba(37,99,235,.3);
            transition:transform .2s;
          " title="Change photo" onmouseover="this.style.transform='scale(1.1)'" onmouseout="this.style.transform='scale(1)'">📷</label>
          <input type="file" id="pe-photo-input" accept="image/*" style="display:none;" onchange="previewPhoto(event)" />
        </div>
        <div style="font-size:.75rem;color:#64748b;">Click camera to change photo</div>
      </div>

      <!-- Fields -->
      <div style="padding:.5rem 1.5rem 1.5rem;display:flex;flex-direction:column;gap:.9rem;">

        <div class="pe-field">
          <label class="pe-label">👤 Full Name</label>
          <input class="pe-input" id="pe-name" type="text" placeholder="Your full name" />
        </div>

        <div class="pe-field">
          <label class="pe-label">📧 Email Address</label>
          <input class="pe-input" id="pe-email" type="email" placeholder="you@example.com" />
        </div>

        <div class="pe-field">
          <label class="pe-label">📱 Mobile Number</label>
          <input class="pe-input" id="pe-mobile" type="tel" placeholder="e.g. 9876543210" />
        </div>

        <div class="pe-field">
          <label class="pe-label">🏠 Home Address</label>
          <input class="pe-input" id="pe-address" type="text" placeholder="Your home address" />
        </div>

        <div class="pe-field">
          <label class="pe-label">📍 Location / City</label>
          <input class="pe-input" id="pe-location" type="text" placeholder="City, State" />
        </div>

        <div class="pe-field">
          <label class="pe-label">🎓 Role / Designation</label>
          <input class="pe-input" id="pe-role" type="text" placeholder="e.g. CSE · Sem 2 · 2025" />
        </div>

        <!-- Save / Cancel -->
        <div style="display:flex;gap:.75rem;margin-top:.5rem;">
          <button onclick="saveProfileEditor()" style="
            flex:1;background:linear-gradient(135deg,#2563eb,#3b82f6);
            color:#fff;border:none;border-radius:10px;padding:.8rem 1rem;
            font-size:.9rem;font-weight:700;cursor:pointer;
            transition:opacity .2s,transform .2s;font-family:'DM Sans',sans-serif;
          " onmouseover="this.style.opacity='.88'" onmouseout="this.style.opacity='1'">
            💾 Save Changes
          </button>
          <button onclick="closeProfileEditor()" style="
            flex:0 0 auto;background:#f0f7ff;color:#2563eb;
            border:1.5px solid #dbeafe;border-radius:10px;padding:.8rem 1.2rem;
            font-size:.9rem;font-weight:600;cursor:pointer;
            transition:background .2s;font-family:'DM Sans',sans-serif;
          " onmouseover="this.style.background='#dbeafe'" onmouseout="this.style.background='#f0f7ff'">
            Cancel
          </button>
        </div>

        <!-- Save confirmation -->
        <div id="pe-saved-msg" style="
          display:none;text-align:center;color:#16a34a;font-size:.82rem;
          font-weight:600;padding:.5rem;background:#f0fdf4;
          border-radius:8px;border:1px solid #bbf7d0;
        ">✅ Profile saved successfully!</div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  // Close on overlay click
  modal.addEventListener('click', e => { if (e.target === modal) closeProfileEditor(); });

  // Inject PE styles
  if (!document.getElementById('pe-styles')) {
    const s = document.createElement('style');
    s.id = 'pe-styles';
    s.textContent = `
      #profile-editor-modal .pe-field { display:flex;flex-direction:column;gap:.35rem; }
      #profile-editor-modal .pe-label { font-size:.78rem;font-weight:600;color:#0f172a; }
      #profile-editor-modal .pe-input {
        background:#f8faff;border:1.5px solid #e2eaf5;border-radius:10px;
        padding:.7rem 1rem;font-size:.88rem;color:#0f172a;outline:none;
        transition:border-color .2s,box-shadow .2s;font-family:'DM Sans',sans-serif;
      }
      #profile-editor-modal .pe-input:focus {
        border-color:#2563eb;box-shadow:0 0 0 3px rgba(37,99,235,.12);background:#fff;
      }
      #pe-box::-webkit-scrollbar { width:4px; }
      #pe-box::-webkit-scrollbar-thumb { background:#dbeafe;border-radius:4px; }
    `;
    document.head.appendChild(s);
  }
}

function openProfileEditor() {
  injectProfileModal();
  const profile = getProfile();
  const modal = document.getElementById('profile-editor-modal');

  document.getElementById('pe-name').value     = profile.name     || '';
  document.getElementById('pe-email').value    = profile.email    || '';
  document.getElementById('pe-mobile').value   = profile.mobile   || '';
  document.getElementById('pe-address').value  = profile.address  || '';
  document.getElementById('pe-location').value = profile.location || '';
  document.getElementById('pe-role').value     = profile.role     || '';
  document.getElementById('pe-photo-preview').src = profile.photo || 'vaibhav.jpeg';
  document.getElementById('pe-saved-msg').style.display = 'none';

  // Store temp photo in case user changes it
  window._pePhotoData = null;

  modal.style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeProfileEditor() {
  const modal = document.getElementById('profile-editor-modal');
  if (modal) { modal.style.display = 'none'; document.body.style.overflow = ''; }
}

function previewPhoto(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    window._pePhotoData = e.target.result;
    document.getElementById('pe-photo-preview').src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function saveProfileEditor() {
  const profile = {
    name:     document.getElementById('pe-name').value.trim()     || DEFAULT_PROFILE.name,
    email:    document.getElementById('pe-email').value.trim()    || DEFAULT_PROFILE.email,
    mobile:   document.getElementById('pe-mobile').value.trim()   || DEFAULT_PROFILE.mobile,
    address:  document.getElementById('pe-address').value.trim()  || DEFAULT_PROFILE.address,
    location: document.getElementById('pe-location').value.trim() || DEFAULT_PROFILE.location,
    role:     document.getElementById('pe-role').value.trim()     || DEFAULT_PROFILE.role,
    photo:    window._pePhotoData || getProfile().photo || DEFAULT_PROFILE.photo,
  };

  saveProfile(profile);

  // Update user session name/email
  const user = JSON.parse(localStorage.getItem('sp_user') || '{}');
  if (user.loggedIn) {
    user.name  = profile.name;
    user.email = profile.email;
    localStorage.setItem('sp_user', JSON.stringify(user));
  }

  // Update UI everywhere
  updateSidebarUserCard(profile);
  document.querySelectorAll('.topbar-avatar').forEach(img => img.src = profile.photo);
  document.querySelectorAll('.profile-dd-name').forEach(el => el.textContent = profile.name);
  document.querySelectorAll('.profile-dd-role').forEach(el => el.textContent = profile.role);
  document.querySelectorAll('.profile-dd-img').forEach(img => img.src = profile.photo);

  // Show success
  const msg = document.getElementById('pe-saved-msg');
  msg.style.display = 'block';
  setTimeout(() => {
    msg.style.display = 'none';
    closeProfileEditor();
  }, 1800);
}

function toggleProfileMenu() {
  const menu = document.getElementById('profile-menu');
  if (!menu) return;
  const isOpen = menu.classList.toggle('open');
  if (isOpen) {
    setTimeout(() => {
      document.addEventListener('click', closeProfileOutside, { once: true });
    }, 10);
  }
}

function closeProfileOutside(e) {
  const menu = document.getElementById('profile-menu');
  const btn = document.querySelector('.profile-btn-wrap');
  if (menu && !menu.contains(e.target) && (!btn || !btn.contains(e.target))) {
    menu.classList.remove('open');
  }
}

function signOut() {
  localStorage.removeItem('sp_user');
  window.location.reload();
}

/* ── CONTACT FORM ── */
function submitForm(e) {
  e.preventDefault();
  const name    = document.getElementById('cf-name');
  const email   = document.getElementById('cf-email');
  const msg     = document.getElementById('cf-message');
  const errName = document.getElementById('err-name');
  const errMail = document.getElementById('err-email');
  const errMsg  = document.getElementById('err-msg');
  const success = document.getElementById('form-success');
  let valid = true;
  errName.textContent = errMail.textContent = errMsg.textContent = '';
  if (!name.value.trim())  { errName.textContent = 'Please enter your name.'; valid = false; }
  if (!email.value.trim()) { errMail.textContent = 'Please enter a valid email.'; valid = false; }
  if (!msg.value.trim())   { errMsg.textContent  = 'Message cannot be empty.'; valid = false; }
  if (valid) {
    success.style.display = 'block';
    e.target.reset();
    setTimeout(() => success.style.display = 'none', 4000);
  }
}

/* ── PROJECT MODAL ── */
const PROJECTS = [
  {
    title: 'Smart Student Web Portal',
    img: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&q=80&fit=crop',
    tags: ['HTML5', 'CSS3', 'JavaScript'],
    desc: 'A complete multi-page student web app with Portfolio, Task Manager, Quiz System, and E-Commerce Store. Built entirely with Vanilla JS and modern CSS — no frameworks.',
    features: ['Responsive sidebar navigation', 'Dark/light theme toggle', 'LocalStorage persistence', 'Interactive quiz with scoring', 'Cart system with checkout flow'],
    tech: ['HTML5', 'CSS3', 'JavaScript', 'LocalStorage'],
    link: 'index.html'
  },
  {
    title: 'Scientific Calculator',
    img: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=800&q=80&fit=crop',
    tags: ['HTML', 'CSS', 'JS'],
    desc: 'A fully functional scientific calculator with keyboard support, history log and a clean responsive layout.',
    features: ['Standard & scientific modes', 'Full keyboard support', 'History log with recall', 'Responsive layout'],
    tech: ['HTML', 'CSS', 'JavaScript'],
    link: '#'
  },
  {
    title: 'Weather Dashboard',
    img: 'https://images.unsplash.com/photo-1504608524841-42584120d693?w=800&q=80&fit=crop',
    tags: ['API', 'JavaScript', 'CSS'],
    desc: 'Real-time weather dashboard with 7-day forecast, UV index, wind status, and condition map using public APIs.',
    features: ['Live weather data', '7-day forecast', 'UV & wind indicators', 'City search'],
    tech: ['JavaScript', 'OpenWeather API', 'CSS3'],
    link: '#'
  },
  {
    title: 'Task Manager App',
    img: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=800&q=80&fit=crop',
    tags: ['JavaScript', 'LocalStorage'],
    desc: 'Priority-based task manager with add, delete, complete, filter and progress tracking — all saved to localStorage.',
    features: ['Priority levels', 'Date scheduling', 'Filter by status', 'Progress tracking', 'LocalStorage persistence'],
    tech: ['JavaScript', 'HTML5', 'CSS3', 'LocalStorage'],
    link: 'todo.html'
  }
];

function openProject(i) {
  const p = PROJECTS[i];
  const modal = document.getElementById('proj-modal');
  if (!modal) return;
  document.getElementById('pm-img').src = p.img;
  document.getElementById('pm-title').textContent = p.title;
  document.getElementById('pm-desc').textContent = p.desc;
  document.getElementById('pm-link').href = p.link;
  document.getElementById('pm-tags').innerHTML = p.tags.map(t => `<span class="ptag">${t}</span>`).join('');
  document.getElementById('pm-features').innerHTML = p.features.map(f => `<li>${f}</li>`).join('');
  document.getElementById('pm-tech').innerHTML = p.tech.map(t => `<span class="ptag">${t}</span>`).join('');
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeProject(e) {
  if (e.target.id === 'proj-modal') closeProjectBtn();
}
function closeProjectBtn() {
  const modal = document.getElementById('proj-modal');
  if (modal) { modal.classList.remove('open'); document.body.style.overflow = ''; }
}

/* ════════════════════════════════════════════════════════════
   QUIZ
   ════════════════════════════════════════════════════════════ */
const QUESTIONS = [
  { cat:'HTML', q:'What does HTML stand for?', opts:['HyperText Markup Language','HighText Machine Language','HyperText Machine Language','HyperLink Text Markup Language'], ans:0 },
  { cat:'HTML', q:'Which HTML tag is used to define an internal style sheet?', opts:['<style>','<css>','<script>','<link>'], ans:0 },
  { cat:'HTML', q:'Which attribute is used to provide an image URL in the <img> tag?', opts:['href','link','src','url'], ans:2 },
  { cat:'CSS',  q:'Which CSS property controls the text size?', opts:['font-style','text-size','font-size','text-style'], ans:2 },
  { cat:'CSS',  q:'How do you select an element with id "intro" in CSS?', opts:['.intro','intro','#intro','*intro'], ans:2 },
  { cat:'CSS',  q:'Which CSS value creates a flex container?', opts:['display:block','display:flex','display:grid','display:inline'], ans:1 },
  { cat:'JS',   q:'Which operator is used to check value AND type equality in JS?', opts:['==','=','===','!=='], ans:2 },
  { cat:'JS',   q:'What method adds an element to the END of an array in JavaScript?', opts:['push()','pop()','shift()','unshift()'], ans:0 },
  { cat:'JS',   q:'What does DOM stand for?', opts:['Document Object Model','Data Object Model','Document Order Model','Digital Object Manager'], ans:0 },
  { cat:'JS',   q:'Which method selects an element by its ID in JavaScript?', opts:['querySelector()','getElementById()','getElement()','selectById()'], ans:1 },
];

let qIndex = 0, qScore = 0, answered = false;

function startQuiz() {
  qIndex = 0; qScore = 0;
  document.getElementById('quiz-start').style.display  = 'none';
  document.getElementById('quiz-result').style.display = 'none';
  document.getElementById('quiz-question').style.display = 'flex';
  renderQuestion();
}

function renderQuestion() {
  const q = QUESTIONS[qIndex];
  answered = false;
  document.getElementById('q-category').textContent = q.cat;
  document.getElementById('q-num').textContent = qIndex + 1;
  document.getElementById('q-current').textContent = qIndex + 1;
  document.getElementById('q-total').textContent = QUESTIONS.length;
  document.getElementById('q-score-live').textContent = `Score: ${qScore}`;
  document.getElementById('q-text').textContent = q.q;
  document.getElementById('quiz-feedback').style.display = 'none';
  document.getElementById('next-btn').style.display = 'none';

  // progress
  const pct = (qIndex / QUESTIONS.length) * 100;
  document.getElementById('quiz-progress-fill').style.width = pct + '%';

  // options
  const grid = document.getElementById('options-grid');
  grid.innerHTML = '';
  q.opts.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.textContent = opt;
    btn.onclick = () => selectAnswer(i, btn);
    grid.appendChild(btn);
  });
}

function selectAnswer(idx, btn) {
  if (answered) return;
  answered = true;
  const q = QUESTIONS[qIndex];
  const buttons = document.querySelectorAll('.option-btn');
  buttons.forEach(b => b.disabled = true);
  const fb = document.getElementById('quiz-feedback');
  if (idx === q.ans) {
    btn.classList.add('correct');
    qScore++;
    fb.className = 'quiz-feedback correct-fb';
    fb.textContent = '✅ Correct! Well done.';
  } else {
    btn.classList.add('wrong');
    buttons[q.ans].classList.add('correct');
    fb.className = 'quiz-feedback wrong-fb';
    fb.textContent = `❌ Wrong! The answer is: ${q.opts[q.ans]}`;
  }
  fb.style.display = 'block';
  document.getElementById('q-score-live').textContent = `Score: ${qScore}`;
  document.getElementById('next-btn').style.display = 'block';
}

function nextQuestion() {
  qIndex++;
  if (qIndex >= QUESTIONS.length) {
    showResult();
  } else {
    document.getElementById('quiz-question').style.display = 'none';
    setTimeout(() => {
      document.getElementById('quiz-question').style.display = 'flex';
      renderQuestion();
    }, 150);
  }
}

function showResult() {
  document.getElementById('quiz-question').style.display = 'none';
  document.getElementById('quiz-result').style.display = 'block';
  document.getElementById('result-score').textContent = qScore;
  document.getElementById('quiz-progress-fill').style.width = '100%';

  let title, desc;
  if (qScore >= 9)     { title = '🏆 Excellent!';    desc = 'Outstanding performance! You really know your web dev!'; }
  else if (qScore >= 7){ title = '🎉 Great Job!';    desc = 'You have a solid understanding of web development concepts.'; }
  else if (qScore >= 5){ title = '👍 Good Effort!';  desc = 'Decent score — keep practising to improve further.'; }
  else                 { title = '📚 Keep Learning!'; desc = 'Review the topics and try again. You can do better!'; }

  document.getElementById('result-title').textContent = title;
  document.getElementById('result-desc').textContent  = desc;
  document.getElementById('result-breakdown').innerHTML = `
    <div class="rb-item"><span>Questions answered</span><strong>${QUESTIONS.length}</strong></div>
    <div class="rb-item"><span>Correct</span><strong style="color:var(--green)">${qScore}</strong></div>
    <div class="rb-item"><span>Wrong</span><strong style="color:var(--red)">${QUESTIONS.length - qScore}</strong></div>
    <div class="rb-item"><span>Percentage</span><strong style="color:var(--blue-primary)">${Math.round((qScore/QUESTIONS.length)*100)}%</strong></div>
  `;
}

function restartQuiz() {
  document.getElementById('quiz-result').style.display = 'none';
  document.getElementById('quiz-start').style.display  = 'block';
}

/* ════════════════════════════════════════════════════════════
   TASK MANAGER — lives in todo.html inline script (IIFE).
   Removed from here to prevent variable redeclaration errors.
   ════════════════════════════════════════════════════════════ */

/* ════════════════════════════════════════════════════════════
   SHOP
   ════════════════════════════════════════════════════════════ */
const PRODUCTS = [
  { id:1, name:'Introduction to Algorithms',    desc:'Classic CLRS textbook — indispensable for CS students.',       price:3499,  cat:'books',     img:'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400&q=80&fit=crop' },
  { id:2, name:'Clean Code',                    desc:'Robert Martin\'s guide to writing maintainable software.',     price:2299,  cat:'books',     img:'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&q=80&fit=crop' },
  { id:3, name:'Wireless Mechanical Keyboard',  desc:'Compact 75% layout, hot-swappable, RGB backlit.',              price:7499,  cat:'tech',      img:'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&q=80&fit=crop' },
  { id:4, name:'USB-C Hub 7-in-1',              desc:'HDMI 4K, USB 3.0, SD card reader, PD charging.',              price:2999,  cat:'tech',      img:'https://images.unsplash.com/photo-1625895197185-efcec01cffe0?w=400&q=80&fit=crop' },
  { id:5, name:'Noise-Cancelling Earbuds',      desc:'40hr battery, IPX5 water resistant, studio-quality sound.',   price:4599,  cat:'tech',      img:'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&q=80&fit=crop' },
  { id:6, name:'Premium Notebook Set (3-pack)', desc:'Dot-grid, 200 pages, lay-flat binding, fountain-pen friendly.',price:1499, cat:'stationery',img:'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=400&q=80&fit=crop' },
  { id:7, name:'Gel Pen Set (12 colors)',       desc:'Smooth 0.5mm gel pens — perfect for notes and diagrams.',     price:999,  cat:'stationery',img:'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=400&q=80&fit=crop' },
  { id:8, name:'Desk Organiser',                desc:'Bamboo tray with cable slots and phone stand.',                price:1799,  cat:'stationery',img:'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=400&q=80&fit=crop' },
  { id:9, name:'Focus Tea Collection',          desc:'8 varieties of calming & energy teas for study sessions.',    price:1249,  cat:'wellness',  img:'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&q=80&fit=crop' },
  { id:10,name:'Blue Light Glasses',            desc:'Reduce eye strain during long coding or study sessions.',     price:1999,  cat:'wellness',  img:'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=400&q=80&fit=crop' },
  { id:11,name:'Posture Corrector',             desc:'Lightweight, breathable support for desk workers & students.',price:1649,  cat:'wellness',  img:'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&q=80&fit=crop' },
  { id:12,name:'Design Patterns Book',          desc:'Gang of Four — the ultimate software design patterns reference.',price:2799,cat:'books',    img:'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=400&q=80&fit=crop' },
];

let cart = JSON.parse(localStorage.getItem('sp_cart') || '[]');
let activeCat = 'all';

/* Product meta: rating, reviews, originalPrice, badge, wishlist */
const PRODUCT_META = {
  1:  { rating:4.8, reviews:312, origPrice:4299, badge:'BESTSELLER' },
  2:  { rating:4.9, reviews:528, origPrice:2999, badge:'POPULAR' },
  3:  { rating:4.7, reviews:186, origPrice:9999, badge:'SALE' },
  4:  { rating:4.5, reviews:243, origPrice:3999, badge:'SALE' },
  5:  { rating:4.6, reviews:419, origPrice:6299, badge:'HOT' },
  6:  { rating:4.7, reviews:167, origPrice:1999, badge:'NEW' },
  7:  { rating:4.4, reviews:89,  origPrice:1299, badge:'' },
  8:  { rating:4.6, reviews:134, origPrice:2399, badge:'NEW' },
  9:  { rating:4.8, reviews:201, origPrice:1699, badge:'POPULAR' },
  10: { rating:4.5, reviews:298, origPrice:2799, badge:'SALE' },
  11: { rating:4.3, reviews:112, origPrice:2199, badge:'' },
  12: { rating:4.9, reviews:387, origPrice:3499, badge:'BESTSELLER' },
};

let wishlist = new Set(JSON.parse(localStorage.getItem('sp_wishlist') || '[]'));

function toggleWishlist(id, btn, e) {
  e.stopPropagation();
  if (wishlist.has(id)) { wishlist.delete(id); btn.classList.remove('wished'); }
  else { wishlist.add(id); btn.classList.add('wished'); showToast('❤️ Added to wishlist!'); }
  localStorage.setItem('sp_wishlist', JSON.stringify([...wishlist]));
}

function starsHTML(r) {
  const full = Math.floor(r), half = r % 1 >= 0.5;
  let s = '';
  for (let i = 0; i < 5; i++) {
    if (i < full) s += '<span class="star full">★</span>';
    else if (i === full && half) s += '<span class="star half">★</span>';
    else s += '<span class="star empty">★</span>';
  }
  return s;
}

function badgeClass(b) {
  const map = { BESTSELLER:'badge-gold', POPULAR:'badge-blue', SALE:'badge-red', HOT:'badge-orange', NEW:'badge-green' };
  return map[b] || '';
}

function renderProducts() {
  const grid = document.getElementById('products-grid');
  if (!grid) return;
  const search = (document.getElementById('search-input') || {}).value || '';
  let list = PRODUCTS.filter(p => {
    const matchCat    = activeCat === 'all' || p.cat === activeCat;
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
                        p.desc.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });
  if (!list.length) {
    grid.innerHTML = `<div class="empty-state card" style="grid-column:1/-1">
      <div class="empty-icon">🔍</div><p>No products found. Try a different search or category.</p></div>`;
    return;
  }
  grid.innerHTML = list.map((p, i) => {
    const m = PRODUCT_META[p.id] || { rating:4.5, reviews:50, origPrice:p.price, badge:'' };
    const discount = Math.round((1 - p.price / m.origPrice) * 100);
    const inCart = cart.find(c => c.id === p.id);
    const isWished = wishlist.has(p.id);
    return `
    <div class="product-card pro-card" style="animation-delay:${i * 0.06}s">
      <div class="pc-img-wrap">
        <img class="product-img" src="${p.img}" alt="${p.name}" loading="lazy"
          onerror="this.src='https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=400&q=80&fit=crop'" />
        ${m.badge ? `<div class="pc-badge ${badgeClass(m.badge)}">${m.badge}</div>` : ''}
        ${discount > 0 ? `<div class="pc-discount-tag">-${discount}%</div>` : ''}
        <button class="pc-wish-btn ${isWished ? 'wished' : ''}" onclick="toggleWishlist(${p.id}, this, event)" title="Add to wishlist">
          ${isWished ? '❤️' : '🤍'}
        </button>
        <div class="pc-quick-add" onclick="addToCart(${p.id})">
          <span>🛒 Quick Add</span>
        </div>
      </div>
      <div class="product-body">
        <div class="pc-top-row">
          <div class="product-cat">${p.cat}</div>
          <div class="pc-stock">✓ In Stock</div>
        </div>
        <div class="product-name">${p.name}</div>
        <div class="product-desc">${p.desc}</div>
        <div class="pc-rating-row">
          <div class="pc-stars">${starsHTML(m.rating)}</div>
          <span class="pc-rating-val">${m.rating}</span>
          <span class="pc-reviews">(${m.reviews.toLocaleString()})</span>
        </div>
        <div class="pc-price-row">
          <div class="pc-prices">
            <div class="product-price">₹${p.price.toLocaleString('en-IN')}</div>
            ${discount > 0 ? `<div class="pc-orig-price">₹${m.origPrice.toLocaleString('en-IN')}</div>` : ''}
          </div>
          <button class="add-to-cart pro-atc ${inCart ? 'in-cart' : ''}" onclick="addToCart(${p.id})">
            ${inCart ? `✓ Added (${inCart.qty})` : '+ Add to Cart'}
          </button>
        </div>
      </div>
    </div>`;
  }).join('');
}

function setCat(cat, btn) {
  activeCat = cat;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderProducts();
}

function filterProducts() {
  renderProducts();
}

function addToCart(id) {
  const p = PRODUCTS.find(p => p.id === id);
  if (!p) return;
  const existing = cart.find(c => c.id === id);
  if (existing) existing.qty = (existing.qty || 1) + 1;
  else cart.push({ ...p, qty: 1 });
  localStorage.setItem('sp_cart', JSON.stringify(cart));
  renderCart();
  showToast(`🛒 "${p.name}" added to cart!`);
}

function removeFromCart(id) {
  cart = cart.filter(c => c.id !== id);
  localStorage.setItem('sp_cart', JSON.stringify(cart));
  renderCart();
}

function updateCartQty(id, delta) {
  const item = cart.find(c => c.id === id);
  if (!item) return;
  item.qty = (item.qty || 1) + delta;
  if (item.qty <= 0) { cart = cart.filter(c => c.id !== id); }
  localStorage.setItem('sp_cart', JSON.stringify(cart));
  renderCart();
  renderProducts(); // refresh "Added" state on cards
}

function renderCart() {
  const items  = document.getElementById('cart-items');
  const footer = document.getElementById('cart-footer');
  const badge  = document.getElementById('cart-badge');
  const badgeDot = document.getElementById('cart-badge-dot');
  if (!items) return;

  const subtotal = cart.reduce((s, c) => s + c.price * (c.qty || 1), 0);
  const qty      = cart.reduce((s, c) => s + (c.qty || 1), 0);
  if (badge) badge.textContent = qty;
  if (badgeDot) badgeDot.style.display = qty > 0 ? 'block' : 'none';

  const FREE_SHIP_MIN = 2000;
  const shipping = subtotal >= FREE_SHIP_MIN ? 0 : 79;

  if (!cart.length) {
    items.innerHTML = `
      <div class="cart-empty-state">
        <div class="cart-empty-icon">🛒</div>
        <div class="cart-empty-title">Your cart is empty</div>
        <div class="cart-empty-sub">Add some products to get started!</div>
      </div>`;
    if (footer) footer.style.display = 'none';
    return;
  }

  // Free shipping progress
  const shipProgress = Math.min((subtotal / FREE_SHIP_MIN) * 100, 100);
  const remaining = Math.max(FREE_SHIP_MIN - subtotal, 0);

  items.innerHTML = `
    ${remaining > 0
      ? `<div class="cart-ship-banner">
          <div class="cart-ship-text">🚚 Add <strong>₹${remaining.toLocaleString('en-IN')}</strong> more for FREE shipping!</div>
          <div class="cart-ship-bar"><div class="cart-ship-fill" style="width:${shipProgress}%"></div></div>
        </div>`
      : `<div class="cart-ship-banner free">✅ You've unlocked <strong>FREE shipping!</strong></div>`
    }
    ${cart.map(c => `
      <div class="cart-item pro-cart-item" id="citem-${c.id}">
        <div class="cart-item-thumb">
          <img src="${c.img}" alt="${c.name}" onerror="this.src='https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=80&q=80'" />
        </div>
        <div class="cart-item-details">
          <div class="cart-item-name">${c.name}</div>
          <div class="cart-item-cat">${c.cat}</div>
          <div class="cart-item-bottom">
            <div class="cart-qty-ctrl">
              <button class="cqty-btn" onclick="updateCartQty(${c.id}, -1)">−</button>
              <span class="cqty-val">${c.qty || 1}</span>
              <button class="cqty-btn" onclick="updateCartQty(${c.id}, 1)">+</button>
            </div>
            <div class="cart-item-price">₹${(c.price * (c.qty || 1)).toLocaleString('en-IN')}</div>
          </div>
        </div>
        <button class="cart-item-remove pro-remove" onclick="removeFromCart(${c.id})" title="Remove">✕</button>
      </div>
    `).join('')}`;

  if (footer) {
    footer.style.display = 'block';
    footer.innerHTML = `
      <div class="cart-summary">
        <div class="cart-summary-row">
          <span>Subtotal (${qty} item${qty > 1 ? 's' : ''})</span>
          <span>₹${subtotal.toLocaleString('en-IN')}</span>
        </div>
        <div class="cart-summary-row">
          <span>Shipping</span>
          <span style="color:${shipping === 0 ? '#10b981' : 'inherit'};font-weight:700">${shipping === 0 ? 'FREE' : '₹' + shipping}</span>
        </div>
        <div class="cart-summary-row total-row">
          <span>Total</span>
          <strong id="cart-total">₹${(subtotal + shipping).toLocaleString('en-IN')}</strong>
        </div>
      </div>
      <button class="btn-primary full-width checkout-pro-btn" onclick="checkout()">
        🎉 Checkout · ₹${(subtotal + shipping).toLocaleString('en-IN')}
      </button>
      <button class="cart-clear-btn" onclick="clearCart()">Clear cart</button>`;
  }
}

function clearCart() {
  if (!confirm('Remove all items from your cart?')) return;
  cart = []; localStorage.removeItem('sp_cart');
  renderCart(); renderProducts();
  showToast('🗑️ Cart cleared');
}

function toggleCart() {
  const sidebar = document.getElementById('cart-sidebar');
  const overlay = document.getElementById('overlay-bg');
  if (!sidebar) return;
  sidebar.classList.toggle('open');
  if (overlay) overlay.classList.toggle('show');
}

function checkout() {
  if (!cart.length) return;
  toggleCart();
  setTimeout(() => openOrderModal(), 300);
}

function openOrderModal() {
  const existing = document.getElementById('order-modal-overlay');
  if (existing) existing.remove();

  const subtotal = cart.reduce((s, c) => s + c.price * (c.qty || 1), 0);
  const shipping = subtotal >= 2000 ? 0 : 79;
  const tax = Math.round(subtotal * 0.18);
  const total = subtotal + shipping + tax;
  const orderNum = 'ORD' + Date.now().toString().slice(-8);

  const itemsHTML = cart.map(c => `
    <div class="om-item">
      <div class="om-item-img"><img src="${c.img}" alt="${c.name}" onerror="this.src='https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=80&q=80'" /></div>
      <div class="om-item-info">
        <div class="om-item-name">${c.name}</div>
        <div class="om-item-cat">${c.cat} · Qty: ${c.qty || 1}</div>
      </div>
      <div class="om-item-price">₹${(c.price * (c.qty || 1)).toLocaleString('en-IN')}</div>
    </div>
  `).join('');

  const overlay = document.createElement('div');
  overlay.id = 'order-modal-overlay';
  overlay.innerHTML = `
  <style>
    #order-modal-overlay {
      position:fixed; inset:0; background:rgba(0,0,0,.75); backdrop-filter:blur(10px);
      z-index:9999; display:flex; align-items:center; justify-content:center; padding:1.5rem;
      animation:fadeIn .25s both;
    }
    @keyframes orderModalIn { from{opacity:0;transform:scale(.93) translateY(30px)} to{opacity:1;transform:scale(1) translateY(0)} }
    .om-box {
      background:#fff; border-radius:24px; width:100%; max-width:720px; max-height:90vh;
      overflow-y:auto; box-shadow:0 40px 100px rgba(0,0,0,.35);
      animation:orderModalIn .35s cubic-bezier(.34,1.2,.64,1) both;
    }
    .om-header {
      background:linear-gradient(135deg,#1e3a8a,#2563eb 60%,#059669);
      border-radius:24px 24px 0 0; padding:1.75rem 2rem; position:relative; overflow:hidden;
    }
    .om-header::before {
      content:''; position:absolute; inset:0;
      background:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);
      background-size:24px 24px;
    }
    .om-header-row { display:flex; align-items:flex-start; justify-content:space-between; position:relative; z-index:1; }
    .om-header h2 { font-family:'Syne',sans-serif; font-size:1.4rem; font-weight:800; color:#fff; letter-spacing:-.03em; margin-bottom:.2rem; }
    .om-header-sub { font-size:.75rem; color:rgba(255,255,255,.7); }
    .om-order-num { background:rgba(255,255,255,.15); border:1px solid rgba(255,255,255,.25); border-radius:999px; padding:.3rem .85rem; font-size:.68rem; font-weight:700; color:#fff; font-family:'JetBrains Mono',monospace; letter-spacing:.04em; }
    .om-close-btn { background:rgba(255,255,255,.2); border:1px solid rgba(255,255,255,.3); border-radius:50%; width:34px; height:34px; cursor:pointer; color:#fff; font-size:.9rem; display:flex; align-items:center; justify-content:center; transition:all .2s; position:relative; z-index:1; }
    .om-close-btn:hover { background:rgba(255,255,255,.35); }
    .om-steps { display:flex; gap:0; background:rgba(255,255,255,.12); border-radius:12px; padding:.35rem; margin-top:1.1rem; position:relative; z-index:1; }
    .om-step { flex:1; text-align:center; padding:.45rem; border-radius:9px; font-size:.68rem; font-weight:700; color:rgba(255,255,255,.6); transition:all .2s; }
    .om-step.active { background:rgba(255,255,255,.25); color:#fff; }
    .om-step.done { color:#6ee7b7; }
    .om-body { padding:1.75rem 2rem; display:grid; grid-template-columns:1fr 1fr; gap:1.5rem; }
    .om-section { margin-bottom:0; }
    .om-section-title {
      font-family:'Syne',sans-serif; font-size:.72rem; font-weight:800;
      text-transform:uppercase; letter-spacing:.12em; color:#2563eb;
      margin-bottom:.9rem; display:flex; align-items:center; gap:.5rem;
    }
    .om-section-title::after { content:''; flex:1; height:1px; background:#e5e7eb; }
    .om-items { display:flex; flex-direction:column; gap:.6rem; margin-bottom:1rem; }
    .om-item { display:flex; align-items:center; gap:.75rem; padding:.65rem; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; }
    .om-item-img { width:44px; height:44px; border-radius:8px; overflow:hidden; flex-shrink:0; }
    .om-item-img img { width:100%; height:100%; object-fit:cover; }
    .om-item-info { flex:1; }
    .om-item-name { font-size:.78rem; font-weight:700; color:#0f172a; line-height:1.3; }
    .om-item-cat { font-size:.68rem; color:#64748b; margin-top:.1rem; text-transform:capitalize; }
    .om-item-price { font-family:'JetBrains Mono',monospace; font-size:.82rem; font-weight:700; color:#2563eb; flex-shrink:0; }
    .om-price-rows { display:flex; flex-direction:column; gap:.4rem; }
    .om-price-row { display:flex; justify-content:space-between; align-items:center; font-size:.8rem; color:#64748b; }
    .om-price-row.total { border-top:2px solid #e2e8f0; padding-top:.6rem; margin-top:.2rem; }
    .om-price-row.total span:first-child { font-family:'Syne',sans-serif; font-weight:800; color:#0f172a; font-size:.9rem; }
    .om-price-row.total span:last-child { font-family:'JetBrains Mono',monospace; font-weight:800; font-size:1.1rem; background:linear-gradient(135deg,#2563eb,#059669); -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text; }
    .om-free-ship { display:inline-flex; align-items:center; gap:.35rem; background:rgba(16,185,129,.1); border:1px solid rgba(16,185,129,.25); border-radius:999px; padding:.2rem .65rem; font-size:.68rem; font-weight:700; color:#059669; margin-bottom:.6rem; }
    .om-input-group { margin-bottom:.75rem; }
    .om-input-group label { display:block; font-size:.65rem; font-weight:700; text-transform:uppercase; letter-spacing:.1em; color:#64748b; margin-bottom:.35rem; }
    .om-input-group input, .om-input-group select {
      width:100%; padding:.65rem .85rem; border-radius:9px;
      border:1.5px solid #e2e8f0; background:#f8fafc;
      font-size:.82rem; color:#0f172a; outline:none; font-family:'DM Sans',sans-serif;
      transition:border-color .18s, box-shadow .18s;
    }
    .om-input-group input:focus, .om-input-group select:focus { border-color:#2563eb; box-shadow:0 0 0 3px rgba(37,99,235,.1); background:#fff; }
    .om-input-row { display:grid; grid-template-columns:1fr 1fr; gap:.65rem; }
    .om-payment-options { display:flex; flex-direction:column; gap:.5rem; }
    .om-payment-opt {
      display:flex; align-items:center; gap:.85rem;
      padding:.75rem 1rem; border:1.5px solid #e2e8f0; border-radius:11px;
      cursor:pointer; transition:all .2s; background:#f8fafc;
    }
    .om-payment-opt:hover { border-color:#2563eb; background:#eff6ff; }
    .om-payment-opt.selected { border-color:#2563eb; background:#eff6ff; }
    .om-payment-opt input[type=radio] { accent-color:#2563eb; }
    .om-payment-icon { font-size:1.2rem; }
    .om-payment-text strong { display:block; font-size:.8rem; font-weight:700; color:#0f172a; }
    .om-payment-text span { font-size:.7rem; color:#64748b; }
    .om-coupon-row { display:flex; gap:.5rem; margin-bottom:0; }
    .om-coupon-row input { flex:1; padding:.6rem .85rem; border-radius:9px; border:1.5px solid #e2e8f0; background:#f8fafc; font-size:.82rem; outline:none; font-family:'DM Sans',sans-serif; transition:all .18s; }
    .om-coupon-row input:focus { border-color:#2563eb; }
    .om-coupon-btn { padding:.6rem 1rem; border-radius:9px; border:1.5px solid #2563eb; background:transparent; color:#2563eb; font-size:.78rem; font-weight:700; cursor:pointer; white-space:nowrap; transition:all .2s; }
    .om-coupon-btn:hover { background:#eff6ff; }
    .om-footer { padding:1.25rem 2rem 1.75rem; border-top:1px solid #f1f5f9; }
    .om-place-btn {
      width:100%; padding:1rem 1.5rem; border-radius:13px; border:none; cursor:pointer;
      background:linear-gradient(135deg,#2563eb,#059669);
      color:#fff; font-family:'Syne',sans-serif; font-size:1rem; font-weight:800;
      letter-spacing:-.01em; box-shadow:0 8px 28px rgba(37,99,235,.32);
      transition:all .2s; display:flex; align-items:center; justify-content:center; gap:.65rem;
    }
    .om-place-btn:hover { opacity:.92; transform:translateY(-2px); box-shadow:0 12px 36px rgba(37,99,235,.4); }
    .om-place-btn:disabled { opacity:.6; cursor:not-allowed; transform:none; }
    .om-secure-note { text-align:center; font-size:.71rem; color:#94a3b8; margin-top:.65rem; display:flex; align-items:center; justify-content:center; gap:.4rem; }
    /* Success screen */
    .om-success { display:none; flex-direction:column; align-items:center; text-align:center; padding:3rem 2rem; }
    .om-success.show { display:flex; }
    .om-success-anim { font-size:4rem; margin-bottom:1.25rem; animation:floatY 2.5s ease-in-out infinite; }
    .om-success h2 { font-family:'Syne',sans-serif; font-size:1.7rem; font-weight:800; color:#0f172a; letter-spacing:-.04em; margin-bottom:.4rem; }
    .om-success p { color:#64748b; font-size:.88rem; margin-bottom:1.5rem; line-height:1.7; }
    .om-success-details { background:#f0fdf4; border:1.5px solid #bbf7d0; border-radius:14px; padding:1.1rem 1.5rem; width:100%; max-width:360px; margin-bottom:1.5rem; }
    .om-success-detail-row { display:flex; justify-content:space-between; align-items:center; font-size:.78rem; padding:.35rem 0; color:#166534; border-bottom:1px solid #dcfce7; }
    .om-success-detail-row:last-child { border-bottom:none; }
    .om-success-detail-row strong { color:#14532d; }
    .om-done-btn { padding:.8rem 2rem; border-radius:11px; border:none; background:linear-gradient(135deg,#2563eb,#059669); color:#fff; font-family:'Syne',sans-serif; font-size:.9rem; font-weight:700; cursor:pointer; box-shadow:0 6px 20px rgba(37,99,235,.28); transition:all .2s; }
    .om-done-btn:hover { transform:translateY(-1px); opacity:.92; }
    @media(max-width:640px) { .om-body { grid-template-columns:1fr; } .om-input-row { grid-template-columns:1fr; } }
  </style>
  <div class="om-box" id="order-modal-box">
    <!-- Header -->
    <div class="om-header">
      <div class="om-header-row">
        <div>
          <h2>🛒 Complete Your Order</h2>
          <div class="om-header-sub">Review your items and fill in delivery details</div>
        </div>
        <div style="display:flex;align-items:center;gap:.65rem">
          <div class="om-order-num">${orderNum}</div>
          <button class="om-close-btn" onclick="closeOrderModal()">✕</button>
        </div>
      </div>
      <div class="om-steps">
        <div class="om-step active" id="om-step-1">1. Review</div>
        <div class="om-step" id="om-step-2">2. Shipping</div>
        <div class="om-step" id="om-step-3">3. Payment</div>
      </div>
    </div>

    <!-- Main form -->
    <div id="om-form-content">
      <div class="om-body">
        <!-- LEFT: Order Summary + Pricing -->
        <div>
          <div class="om-section-title">Order Summary</div>
          <div class="om-items">${itemsHTML}</div>
          ${subtotal >= 2000 ? '<div class="om-free-ship">✅ Free shipping on this order!</div>' : ''}
          <div class="om-price-rows">
            <div class="om-price-row"><span>Subtotal (${cart.reduce((s,c)=>s+(c.qty||1),0)} items)</span><span style="font-family:'JetBrains Mono',monospace;font-weight:600">₹${subtotal.toLocaleString('en-IN')}</span></div>
            <div class="om-price-row"><span>Shipping</span><span style="font-family:'JetBrains Mono',monospace;font-weight:600;color:${shipping===0?'#059669':'inherit'}">${shipping === 0 ? 'FREE' : '₹' + shipping}</span></div>
            <div class="om-price-row"><span>GST (18%)</span><span style="font-family:'JetBrains Mono',monospace;font-weight:600">₹${tax.toLocaleString('en-IN')}</span></div>
            <div class="om-price-row total"><span>Total Payable</span><span>₹${total.toLocaleString('en-IN')}</span></div>
          </div>

          <!-- Coupon -->
          <div class="om-section-title" style="margin-top:1.25rem">Promo Code</div>
          <div class="om-coupon-row">
            <input type="text" id="om-coupon" placeholder="Enter coupon code (e.g. STUDENT20)" />
            <button class="om-coupon-btn" onclick="applyCoupon()">Apply</button>
          </div>
          <div style="font-size:.7rem;color:#94a3b8;margin-top:.4rem">Try: STUDENT20 · NEWUSER10 · FLAT50</div>
        </div>

        <!-- RIGHT: Shipping + Payment -->
        <div>
          <div class="om-section-title">Shipping Details</div>
          <div class="om-input-group"><label>Full Name *</label><input type="text" id="om-name" placeholder="Vaibhav Aggarwal" /></div>
          <div class="om-input-group"><label>Phone Number *</label><input type="tel" id="om-phone" placeholder="+91 98765 43210" /></div>
          <div class="om-input-group"><label>Delivery Address *</label><input type="text" id="om-address" placeholder="House no., Street, Area" /></div>
          <div class="om-input-row">
            <div class="om-input-group"><label>City *</label><input type="text" id="om-city" placeholder="Haridwar" /></div>
            <div class="om-input-group"><label>PIN Code *</label><input type="text" id="om-pin" placeholder="249401" maxlength="6" /></div>
          </div>
          <div class="om-input-group">
            <label>State</label>
            <select id="om-state">
              <option>Uttarakhand</option><option>Delhi</option><option>Uttar Pradesh</option>
              <option>Maharashtra</option><option>Karnataka</option><option>Tamil Nadu</option>
              <option>Rajasthan</option><option>Gujarat</option><option>West Bengal</option><option>Other</option>
            </select>
          </div>

          <div class="om-section-title" style="margin-top:1.1rem">Payment Method</div>
          <div class="om-payment-options">
            <label class="om-payment-opt selected" onclick="selectPayment(this)">
              <input type="radio" name="om-pay" value="upi" checked />
              <div class="om-payment-icon">📱</div>
              <div class="om-payment-text"><strong>UPI / QR Code</strong><span>Google Pay, PhonePe, Paytm</span></div>
            </label>
            <label class="om-payment-opt" onclick="selectPayment(this)">
              <input type="radio" name="om-pay" value="card" />
              <div class="om-payment-icon">💳</div>
              <div class="om-payment-text"><strong>Credit / Debit Card</strong><span>Visa, Mastercard, RuPay</span></div>
            </label>
            <label class="om-payment-opt" onclick="selectPayment(this)">
              <input type="radio" name="om-pay" value="netbanking" />
              <div class="om-payment-icon">🏦</div>
              <div class="om-payment-text"><strong>Net Banking</strong><span>All major Indian banks</span></div>
            </label>
            <label class="om-payment-opt" onclick="selectPayment(this)">
              <input type="radio" name="om-pay" value="cod" />
              <div class="om-payment-icon">💵</div>
              <div class="om-payment-text"><strong>Cash on Delivery</strong><span>Pay when you receive</span></div>
            </label>
          </div>
        </div>
      </div>

      <div class="om-footer">
        <button class="om-place-btn" id="om-place-btn" onclick="placeOrder('${orderNum}', ${total})">
          🎉 Place Order · ₹${total.toLocaleString('en-IN')}
        </button>
        <div class="om-secure-note">🔒 Secured by 256-bit SSL encryption · Your data is safe</div>
      </div>
    </div>

    <!-- Success Screen (hidden initially) -->
    <div class="om-success" id="om-success">
      <div class="om-success-anim">🎉</div>
      <h2>Order Placed!</h2>
      <p>Your order has been confirmed and will be delivered within <strong>3–5 business days</strong>. A confirmation has been sent to your email.</p>
      <div class="om-success-details">
        <div class="om-success-detail-row"><span>Order ID</span><strong id="om-s-orderid"></strong></div>
        <div class="om-success-detail-row"><span>Amount Paid</span><strong id="om-s-amount"></strong></div>
        <div class="om-success-detail-row"><span>Payment</span><strong id="om-s-pay"></strong></div>
        <div class="om-success-detail-row"><span>Delivery by</span><strong id="om-s-date"></strong></div>
        <div class="om-success-detail-row"><span>Status</span><strong style="color:#059669">✅ Confirmed</strong></div>
      </div>
      <button class="om-done-btn" onclick="closeOrderModal()">Continue Shopping →</button>
    </div>
  </div>`;

  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';
  overlay.addEventListener('click', e => { if (e.target === overlay) closeOrderModal(); });
}

function selectPayment(label) {
  document.querySelectorAll('.om-payment-opt').forEach(l => l.classList.remove('selected'));
  label.classList.add('selected');
}

function applyCoupon() {
  const codes = { STUDENT20: 20, NEWUSER10: 10, FLAT50: 50 };
  const val = (document.getElementById('om-coupon')?.value || '').trim().toUpperCase();
  if (codes[val]) showToast(`🎉 Coupon applied! ${codes[val]}% discount`);
  else showToast('❌ Invalid coupon code. Try STUDENT20!');
}

function placeOrder(orderNum, total) {
  const name = document.getElementById('om-name')?.value?.trim();
  const phone = document.getElementById('om-phone')?.value?.trim();
  const address = document.getElementById('om-address')?.value?.trim();
  const city = document.getElementById('om-city')?.value?.trim();
  const pin = document.getElementById('om-pin')?.value?.trim();
  if (!name || !phone) { showToast('⚠️ Please enter your name and phone number'); return; }
  if (!address || !city || !pin) { showToast('⚠️ Please fill in your complete delivery address'); return; }
  if (!/^\d{6}$/.test(pin)) { showToast('⚠️ Please enter a valid 6-digit PIN code'); return; }
  const payEl = document.querySelector('input[name="om-pay"]:checked');
  const payMap = { upi:'UPI / QR Code', card:'Credit / Debit Card', netbanking:'Net Banking', cod:'Cash on Delivery' };
  const payMethod = payEl ? (payMap[payEl.value] || payEl.value) : 'UPI';
  const btn = document.getElementById('om-place-btn');
  if (btn) { btn.innerHTML = '⏳ Processing...'; btn.disabled = true; }
  setTimeout(() => {
    // Show success
    document.getElementById('om-form-content').style.display = 'none';
    const success = document.getElementById('om-success');
    if (success) {
      success.classList.add('show');
      const del = new Date(); del.setDate(del.getDate() + 5);
      document.getElementById('om-s-orderid').textContent = orderNum;
      document.getElementById('om-s-amount').textContent = '₹' + total.toLocaleString('en-IN');
      document.getElementById('om-s-pay').textContent = payMethod;
      document.getElementById('om-s-date').textContent = del.toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' });
    }
    cart = []; localStorage.removeItem('sp_cart'); renderCart();
    showToast('✅ Order placed! Check your email for confirmation.');
  }, 1800);
}

function closeOrderModal() {
  const overlay = document.getElementById('order-modal-overlay');
  if (overlay) {
    overlay.style.animation = 'fadeIn .2s reverse both';
    setTimeout(() => overlay.remove(), 200);
  }
  document.body.style.overflow = '';
}

/* Shop Login Modal */
function openLogin()  {
  const m = document.getElementById('login-modal');
  if (m) { m.classList.add('open'); document.body.style.overflow = 'hidden'; }
}
function closeLogin() {
  const m = document.getElementById('login-modal');
  if (m) { m.classList.remove('open'); document.body.style.overflow = ''; }
}
function doLogin(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const pass  = document.getElementById('login-pass').value;
  const err   = document.getElementById('login-err');
  if (!email || pass.length < 6) { err.textContent = 'Invalid email or password (min 6 chars).'; return; }
  err.textContent = '';
  closeLogin();
  showToast('✅ Signed in successfully!');
}

/* Toast */
function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 3200);
}

/* ── DOM READY INIT ── */
document.addEventListener('DOMContentLoaded', () => {
  // Auth state
  checkAuthState();
  updateNotifBadge();
  // Always inject profile modal so sidebar card works
  injectProfileModal();

  // Shop init
  if (document.getElementById('products-grid')) {
    renderProducts();
    renderCart();
  }
  // Close modal on overlay click
  const loginModal = document.getElementById('login-modal');
  if (loginModal) {
    loginModal.addEventListener('click', e => { if (e.target === loginModal) closeLogin(); });
  }
});