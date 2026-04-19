// ===== STATE =====
let currentUser = null;

// ===== AUTH =====
function switchForm(type) {
  document.getElementById('login-form').classList.toggle('active', type === 'login');
  document.getElementById('signup-form').classList.toggle('active', type === 'signup');
}

function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const role = document.getElementById('login-role').value;

  if (!email || !password || !role) return showToast('Please fill all fields.', 'error');

  // Check stored users
  const users = JSON.parse(localStorage.getItem('rescuemesh_users') || '[]');
  const user = users.find(u => u.email === email && u.password === password);

  if (!user) return showToast('Invalid credentials. Please sign up first.', 'error');

  currentUser = user;
  localStorage.setItem('rescuemesh_session', JSON.stringify(user));
  enterApp(user);
}

function handleSignup(e) {
  e.preventDefault();
  const name = document.getElementById('signup-name').value.trim();
  const email = document.getElementById('signup-email').value.trim();
  const phone = document.getElementById('signup-phone').value.trim();
  const password = document.getElementById('signup-password').value;
  const role = document.getElementById('signup-role').value;
  const district = document.getElementById('signup-district').value.trim();

  if (!name || !email || !phone || !password || !role || !district)
    return showToast('Please fill all fields.', 'error');

  if (!/^\d{10}$/.test(phone))
    return showToast('Enter a valid 10-digit phone number.', 'error');

  const users = JSON.parse(localStorage.getItem('rescuemesh_users') || '[]');
  if (users.find(u => u.email === email))
    return showToast('Email already registered. Please sign in.', 'error');

  const newUser = { name, email, phone, password, role, district };
  users.push(newUser);
  localStorage.setItem('rescuemesh_users', JSON.stringify(users));
  localStorage.setItem('rescuemesh_session', JSON.stringify(newUser));

  currentUser = newUser;
  showToast('Account created! Welcome to RescueMesh.', 'success');
  setTimeout(() => enterApp(newUser), 800);
}

function enterApp(user) {
  document.getElementById('auth-screen').classList.add('hidden');
  document.getElementById('main-app').classList.remove('hidden');
  document.getElementById('nav-user').textContent = `${user.name} · ${user.role}`;
  showSection('home');
  loadGuide('earthquake');
}

function logout() {
  localStorage.removeItem('rescuemesh_session');
  currentUser = null;
  document.getElementById('auth-screen').classList.remove('hidden');
  document.getElementById('main-app').classList.add('hidden');
  switchForm('login');
}

// Auto-login from session
window.addEventListener('DOMContentLoaded', () => {
  const session = localStorage.getItem('rescuemesh_session');
  if (session) {
    currentUser = JSON.parse(session);
    enterApp(currentUser);
  }
  loadGuide('earthquake');
});

// ===== NAVIGATION =====
function showSection(name) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  const el = document.getElementById('section-' + name);
  if (el) el.classList.add('active');
  // Highlight matching nav link
  document.querySelectorAll('.nav-link').forEach(l => {
    if (l.getAttribute('onclick') && l.getAttribute('onclick').includes("'" + name + "'"))
      l.classList.add('active');
  });
}

// ===== SOS SECTION FORM =====
function sendSOS(e) {
  e.preventDefault();
  const type = document.getElementById('sos-type').value;
  const location = document.getElementById('sos-location').value.trim();
  const people = document.getElementById('sos-people').value || 'Unknown';
  const desc = document.getElementById('sos-desc').value.trim();
  const phone = document.getElementById('sos-phone').value.trim();

  if (!type || !location || !desc || !phone)
    return showToast('Please fill all required fields.', 'error');

  // Save to localStorage
  const alerts = JSON.parse(localStorage.getItem('rescuemesh_alerts') || '[]');
  const alert = {
    id: Date.now(),
    type, location, people, desc, phone,
    user: currentUser ? currentUser.name : 'Unknown',
    time: new Date().toLocaleString()
  };
  alerts.unshift(alert);
  localStorage.setItem('rescuemesh_alerts', JSON.stringify(alerts));

  // Show success
  document.getElementById('sos-sent').classList.remove('hidden');
  document.getElementById('sos-form').reset();
  renderAlertLog();
  showToast('SOS Broadcast sent!');

  // Hide after 5 sec
  setTimeout(() => document.getElementById('sos-sent').classList.add('hidden'), 5000);
}

function renderAlertLog() {
  const log = document.getElementById('alert-log');
  const alerts = JSON.parse(localStorage.getItem('rescuemesh_alerts') || '[]');
  if (!alerts.length) {
    log.innerHTML = '<p class="muted">No alerts submitted yet.</p>';
    return;
  }
  log.innerHTML = alerts.slice(0, 5).map(a => `
    <div class="alert-item">
      <strong>${a.type}</strong> — ${a.location}
      <div>${a.desc}</div>
      <div class="alert-meta">📞 ${a.phone} · ${a.people} people affected · By ${a.user} · ${a.time}</div>
    </div>
  `).join('');
}

// ===== SOS MODAL =====
function openSOS() {
  document.getElementById('sos-modal').classList.remove('hidden');
}
function closeSOS() {
  document.getElementById('sos-modal').classList.add('hidden');
}
function confirmSOS() {
  const type = document.getElementById('modal-sos-type').value;
  const loc = document.getElementById('modal-sos-loc').value.trim();
  if (!loc) return showToast('Please enter your location.', 'error');

  const alerts = JSON.parse(localStorage.getItem('rescuemesh_alerts') || '[]');
  alerts.unshift({
    id: Date.now(),
    type, location: loc, people: 'Unknown',
    desc: 'Quick SOS from navbar button',
    phone: currentUser ? currentUser.phone : 'Not provided',
    user: currentUser ? currentUser.name : 'Unknown',
    time: new Date().toLocaleString()
  });
  localStorage.setItem('rescuemesh_alerts', JSON.stringify(alerts));
  closeSOS();
  showToast('🆘 SOS Sent! Help notified.');
  renderAlertLog();
}

// ===== GUIDE =====
const guides = {
  earthquake: {
    title: '🏔️ EARTHQUAKE RESPONSE',
    phases: {
      'BEFORE': [
        'Identify safe spots: under sturdy tables, against interior walls',
        'Secure heavy furniture and appliances to walls',
        'Keep emergency kit ready (water, food, torch, medicines)',
        'Know your building\'s evacuation plan',
        'Save emergency contacts offline on your phone'
      ],
      'DURING': [
        'DROP, COVER & HOLD ON immediately',
        'Stay away from windows, glass, and heavy objects',
        'If outdoors, move away from buildings and trees',
        'Do NOT use elevators — always use stairs',
        'If driving, pull over safely and stop'
      ],
      'AFTER': [
        'Check for injuries, administer first aid',
        'Inspect for gas leaks — do not use open flames',
        'Move to open areas away from structures',
        'Expect aftershocks — stay alert',
        'Report to nearest relief team or call 1070 (NDRF)'
      ]
    }
  },
  flood: {
    title: '🌊 FLOOD RESPONSE',
    phases: {
      'BEFORE': [
        'Move valuables to higher floors',
        'Prepare a waterproof emergency bag',
        'Know your nearest evacuation route',
        'Charge all devices and store offline maps'
      ],
      'DURING': [
        'Move to the highest point immediately',
        'Never walk or drive in moving floodwater',
        'Avoid electrical equipment and switchboards',
        'Signal for help from rooftop if trapped'
      ],
      'AFTER': [
        'Do not return until authorities give all-clear',
        'Avoid floodwater — it may be contaminated',
        'Document damage for relief and insurance',
        'Disinfect everything the water has touched'
      ]
    }
  },
  fire: {
    title: '🔥 FIRE RESPONSE',
    phases: {
      'BEFORE': [
        'Install smoke detectors on every floor',
        'Keep a fire extinguisher accessible',
        'Plan and practice escape routes',
        'Never overload electrical outlets'
      ],
      'DURING': [
        'Activate fire alarm immediately',
        'Stay low — smoke rises to the ceiling',
        'Close doors to slow fire spread',
        'NEVER use elevator — always use stairs'
      ],
      'AFTER': [
        'Do NOT re-enter the building',
        'Seek medical attention for burns or smoke inhalation',
        'Report to fire authorities (call 101)',
        'Contact insurance and document the damage'
      ]
    }
  },
  cyclone: {
    title: '🌪️ CYCLONE RESPONSE',
    phases: {
      'BEFORE': [
        'Board up windows and reinforce doors',
        'Stock 3-day water and food supply',
        'Charge all communication devices',
        'Identify nearest cyclone shelter'
      ],
      'DURING': [
        'Stay in the strongest interior room',
        'Do NOT go outside during the eye of the storm',
        'Stay away from windows and glass',
        'Monitor official radio/TV for updates'
      ],
      'AFTER': [
        'Wait for official all-clear signal before going out',
        'Watch out for downed power lines',
        'Avoid floodwaters from storm surge',
        'Help neighbours and report damage via 1070'
      ]
    }
  },
  tsunami: {
    title: '🌊 TSUNAMI RESPONSE',
    phases: {
      'BEFORE': [
        'Know tsunami warning signs (ground shaking, sea receding)',
        'Identify high ground evacuation routes near your area',
        'Keep emergency kit ready at all times'
      ],
      'DURING': [
        'Move IMMEDIATELY to high ground — don\'t wait',
        'Do NOT go to the shore to watch waves',
        'Go inland as far and as high as possible',
        'Multiple waves may follow the first'
      ],
      'AFTER': [
        'Wait for official all-clear before returning',
        'Avoid damaged buildings and structures',
        'Report missing persons to authorities'
      ]
    }
  },
  accident: {
    title: '🚗 ACCIDENT RESPONSE',
    phases: {
      'ASSESS': [
        'Ensure your own safety first',
        'Turn on hazard lights immediately',
        'Call 112 emergency without delay'
      ],
      'RESPOND': [
        'Do NOT move injured persons (risk of spinal injury)',
        'Control bleeding with direct pressure using cloth',
        'Check for breathing and pulse',
        'Keep victim warm, calm, and conscious'
      ],
      'AFTER': [
        'Document the scene safely with photos',
        'Exchange information with all parties involved',
        'Report to police and get an FIR if needed'
      ]
    }
  }
};

function showGuide(type, btn) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  if (btn) btn.classList.add('active');
  loadGuide(type);
}

function loadGuide(type) {
  const guide = guides[type];
  if (!guide) return;
  const phasesHtml = Object.entries(guide.phases).map(([phase, steps]) => `
    <div class="guide-phase">
      <h4>${phase}</h4>
      <ul>${steps.map(s => `<li>${s}</li>`).join('')}</ul>
    </div>
  `).join('');
  document.getElementById('guide-content').innerHTML = `
    <h2>${guide.title}</h2>
    <div class="guide-phases">${phasesHtml}</div>
  `;
}

// ===== VOLUNTEER =====
function registerVolunteer(e) {
  e.preventDefault();
  const name = document.getElementById('vol-name').value.trim();
  const phone = document.getElementById('vol-phone').value.trim();
  const skill = document.getElementById('vol-skill').value;
  const district = document.getElementById('vol-district').value.trim();
  const availability = document.getElementById('vol-availability').value;
  const notes = document.getElementById('vol-notes').value.trim();

  if (!name || !phone || !skill || !district || !availability)
    return showToast('Please fill all required fields.', 'error');

  if (!/^\d{10}$/.test(phone))
    return showToast('Enter a valid 10-digit phone number.', 'error');

  const volunteers = JSON.parse(localStorage.getItem('rescuemesh_volunteers') || '[]');
  volunteers.push({ name, phone, skill, district, availability, notes, time: new Date().toLocaleString() });
  localStorage.setItem('rescuemesh_volunteers', JSON.stringify(volunteers));

  document.getElementById('vol-success').classList.remove('hidden');
  e.target.reset();
  showToast('Volunteer registered! Thank you.');
  setTimeout(() => document.getElementById('vol-success').classList.add('hidden'), 5000);
}

// ===== LOCATION SHARING =====
function shareLocation(e) {
  e.preventDefault();
  const name = document.getElementById('loc-name').value.trim();
  const phone = document.getElementById('loc-phone').value.trim();
  const address = document.getElementById('loc-address').value.trim();
  const situation = document.getElementById('loc-situation').value.trim();

  if (!name || !phone || !address || !situation)
    return showToast('Please fill all fields.', 'error');

  // Save to localStorage
  const locs = JSON.parse(localStorage.getItem('rescuemesh_locations') || '[]');
  locs.push({ name, phone, address, situation, time: new Date().toLocaleString() });
  localStorage.setItem('rescuemesh_locations', JSON.stringify(locs));

  document.getElementById('loc-success').classList.remove('hidden');
  e.target.reset();
  showToast('Location shared!');
  setTimeout(() => document.getElementById('loc-success').classList.add('hidden'), 5000);
}

// ===== AI CHAT =====
const botResponses = {
  earthquake: `🏔️ EARTHQUAKE - Drop, cover, and hold on! Get under a sturdy table. Stay away from windows. Do NOT use elevators. Once shaking stops, evacuate carefully. Call 1070 (NDRF) for rescue.`,
  flood: `🌊 FLOOD - Move to the highest floor or rooftop. Do not walk in floodwater. Signal for help. Call 1078 (Flood Relief) immediately. Keep phone charged.`,
  fire: `🔥 FIRE - Alert everyone immediately! Stay low, crawl below smoke. Use stairs, not elevators. Exit and do NOT re-enter. Call 101 (Fire Brigade) now.`,
  cyclone: `🌪️ CYCLONE - Stay indoors in the strongest room. Board up windows. Don't go out during the eye of the storm. Monitor official radio. Call 1070 for updates.`,
  medical: `🏥 FIRST AID - Call 102 (Ambulance) immediately. Keep the person calm and still. For bleeding: apply direct pressure. For unconsciousness: check breathing. Do not give water to an unconscious person.`,
  tsunami: `🌊 TSUNAMI - Move immediately to high ground. Do NOT wait for a warning siren. Go as far inland as possible. Multiple waves follow — don't return until all-clear.`,
  accident: `🚗 ACCIDENT - Call 112 immediately. Do not move injured persons. Apply pressure to stop bleeding. Turn on hazard lights. Stay with the injured until help arrives.`,
};

function getChatResponse(msg) {
  const m = msg.toLowerCase();
  if (m.includes('earthquake') || m.includes('seismic') || m.includes('tremor')) return botResponses.earthquake;
  if (m.includes('flood') || m.includes('water') || m.includes('river')) return botResponses.flood;
  if (m.includes('fire') || m.includes('burn') || m.includes('smoke')) return botResponses.fire;
  if (m.includes('cyclone') || m.includes('storm') || m.includes('wind') || m.includes('hurricane')) return botResponses.cyclone;
  if (m.includes('first aid') || m.includes('medical') || m.includes('injury') || m.includes('hurt') || m.includes('bleed')) return botResponses.medical;
  if (m.includes('tsunami') || m.includes('wave')) return botResponses.tsunami;
  if (m.includes('accident') || m.includes('crash') || m.includes('vehicle')) return botResponses.accident;
  return `I'm here to help with disaster emergencies. Please describe your situation — mention the type of disaster (earthquake, flood, fire, etc.) and I'll guide you with immediate steps. If this is a life-threatening emergency, call 112 immediately.`;
}

function sendChat() {
  const input = document.getElementById('chat-input');
  const msg = input.value.trim();
  if (!msg) return;
  addChatMsg(msg, 'user');
  input.value = '';
  setTimeout(() => addChatMsg(getChatResponse(msg), 'bot'), 600);
}

function sendQuick(msg) {
  addChatMsg(msg, 'user');
  setTimeout(() => addChatMsg(getChatResponse(msg), 'bot'), 600);
}

function addChatMsg(text, role) {
  const box = document.getElementById('chat-box');
  const div = document.createElement('div');
  div.className = `chat-msg ${role}`;
  div.textContent = text;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

// ===== TOAST =====
function showToast(msg, type = 'success') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = `toast ${type === 'error' ? 'error' : ''}`;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 3000);
}
