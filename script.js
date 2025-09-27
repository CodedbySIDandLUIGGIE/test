// ==============================
// CONFIGURATION
// ==============================
const TINYURL_API_KEY = 'ZM2eeD66QatYlvr0jHUC4uweEYzLvVzckRFSQme1SYWyNCk9gWNuFuFrs9HK';
const HONEYPOT_REDIRECT_ENABLED = false;
const HONEYPOT_REDIRECT_URL = 'https://web.facebook.com/itsxide';
const RATE_LIMIT = { max: 5, perMinutes: 10 };
const HISTORY_CAP = 200;

// ==============================
// TEACHERS DATA (Sid excluded)
// ==============================
const TEACHERS = [
  "Ma'am Kim Agpaoa","Sir. Amiel Soliman","Ma'am Dhalia Aban","Ma'am Angelita Abuso","Ma'am Jessa Ajera",
  "Ma'am Princess Erica Alovera","Ma'am Gillian May Anyayahan","Sir. Norvin Aquerido","Ma'am Ruffa Mae Aquino",
  "Ma'am Krisha May Arceño","Ma'am Mary Ann Armisa","Sir. Charlon Avila","Ma'am Felicidad Bagares","Sir. Raul Balawang",
  "Sir. Paolo Baloyo","Ma'am Maria Teresa Bancud","Ma'am Flordeluna Bioy","Ma'am Lorna Buban","Ma'am Johnsie Cabreros",
  "Ma'am Judy Ann Canaco","Sir. Luigie Miguel Cariño","Ma'am Aileen Casipe","Ma'am Ronalyn Castaños","Ma'am Jeanette Castelo",
  "Sir. Michael Castillo","Ma'am Mai Jan Catimbang","Ma'am Mariel Catindig","Ma'am Jingjing Cayabyab","Ma'am Aira Mariz Crisostomo",
  "Ma'am Jennylou Custodio","Ma'am Raina De Ocampo","Ma'am Evelyn Debuyan","Sir. Ronel Del Rosario","Ma'am Digna Del Rosario",
  "Sir. Gilbert Dela Peña","Ma'am Mary Ann Delos Santos","Ma'am Jhobie Ann Dumo","Ma'am Mary Grace Durango","Ma'am Vanessa Escalada",
  "Ma'am Rachelle Franco","Ma'am Baby Lyn Furio","Sir. Ralph Lauren Gaviola","Ma'am Vanessa Grado","Sir. Mark Jeus Gumop-As",
  "Ma'am Ana Marie Ines","Ma'am Ronalaine Irlandez","Ma'am Alvina Laroco","Sir. Rufino Luib Jr","Sir. Vilmar Lumbong",
  "Ma'am Shaina Kim Maca","Ma'am Kathleene Manalo","Ma'am Regine Mangampo","Sir. Jayson Manzano","Sir. Arvin Aleks Medina",
  "Ma'am Lavinia Pamplina","Ma'am Marivel Quilbio","Sir. Joey Mancia","Sir. Jomari Rafael","Sir. Michael Rebay",
  "Ma'am Jeah Raymundo","Ma'am Jeannete Marie Rios","Ma'am Anita Lina Rigo","Ma'am Lenie Santos","Ma'am Hanna Grace Saulda",
  "Ma'am Reshelle Serbito","Sir. Chris Daniel Sta. Ana","Ma'am Julie Sese","Ma'am Sarah Mae Subillaga","Sir. Roneil Tadiar",
  "Ma'am Nathalie Lyn Tirao","Ma'am Charlotte Yasol","Ma'am Iries Lipio","Ma'am Rowena Tolentino","Ma'am Christine Balbuena",
  "Ma'am Nekky Giner","Ma'am Athena Dominique","Sir. Gheromafer Olivar","Sir. Jose Alvic Monie","Ma'am Ella Kate Altar",
  "Sir. Ivan Tariman","Sir. Yohan Rojo","Ma'am Aleana Rae Dilan","Sir. Allison Pascua","Ma'am Lher Dellosa","Ma'am Wendelyn Pamintuan",
  "Ma'am Cloeh Dejuras","Ma'am Rhia Melody Celis","Sir. Alvin Costales","Sir. Melido Cupat","Ma'am Nida Aclon","Sir. Ciprimar Remo",
  "Sir. Ferwin Melisa","Sir. Mark Earl De Lemos","Ma'am Andrea Kate Salvador","Ma'am Cassandra Moreno"
];

// ==============================
// DOM ELEMENTS
// ==============================
const modeRadios = document.querySelectorAll('input[name="mode"]');
const teacherSelector = document.getElementById('teacher-selector');
const teacherSearch = document.getElementById('teacher-search');
const teacherList = document.getElementById('teacher-list');

const gradeSelector = document.getElementById('grade-selector');
const strandSelector = document.getElementById('strand-selector');
const sectionSelector = document.getElementById('section-selector');
const gradeInput = document.getElementById('grade-input');
const strandInput = document.getElementById('strand-input');
const sectionInput = document.getElementById('section-input');

const studentName = document.getElementById('student-name');
const studentSection = document.getElementById('student-section');
const subject = document.getElementById('subject');
const message = document.getElementById('message');

const previewBtn = document.getElementById('preview-btn');
const previewModal = document.getElementById('preview-modal');
const previewContent = document.getElementById('preview-content');
const editBtn = document.getElementById('edit-btn');
const sendBtn = document.getElementById('send-btn');

const warningModal = document.getElementById('warning-modal');
const closeWarning = document.getElementById('close-warning');
const toast = document.getElementById('toast');

const historyToggle = document.getElementById('toggle-history');
const historyContent = document.getElementById('history-content');
const historyList = document.getElementById('history-list');
const pagination = document.getElementById('pagination');

// ==============================
// STATE
// ==============================
let selectedTeacher = '';
let currentMode = 'single';
let history = JSON.parse(localStorage.getItem('messageHistory')) || [];
let currentPage = 1;
const itemsPerPage = 10;

// ==============================
// UTILITIES
// ==============================
function debounce(func, wait) {
  let timeout;
  return function (...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

function sanitizeInput(input) {
  return input.replace(/[<>'"&]/g, (match) => {
    const map = { '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;', '&': '&amp;' };
    return map[match];
  });
}

function showToast(msg, type = 'success') {
  toast.textContent = msg;
  toast.className = `toast ${type}`;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 4000);
}

function showModal(modal) {
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function hideModal(modal) {
  modal.classList.add('hidden');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

// ==============================
// HONEYPOT SECURITY
// ==============================
function checkHoneypot(input) {
  const patterns = [/script/i, /on\w+=/i, /javascript:/i, /document\.cookie/i, /eval\(/i];
  return patterns.some(p => p.test(input));
}

function sanitizeHoneypot(input) {
  return input
    .replace(/<script[^>]*>.*?<\/script>/gi, '')
    .replace(/on\w+="[^"]*"/gi, '')
    .replace(/javascript:/gi, '');
}

// ==============================
// RATE LIMIT
// ==============================
function checkRateLimit() {
  const attempts = JSON.parse(localStorage.getItem('rateLimitAttempts')) || [];
  const now = Date.now();
  const recent = attempts.filter(time => now - time < RATE_LIMIT.perMinutes * 60 * 1000);
  if (recent.length >= RATE_LIMIT.max) return false;
  recent.push(now);
  localStorage.setItem('rateLimitAttempts', JSON.stringify(recent.slice(-RATE_LIMIT.max)));
  return true;
}

// ==============================
// MESSAGE ENCODING + SHORTENER
// ==============================
function encodeMessage(data) {
  return btoa(JSON.stringify(data))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function shortenUrl(longUrl) {
  try {
    const res = await fetch('https://api.tinyurl.com/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TINYURL_API_KEY}` },
      body: JSON.stringify({ url: longUrl })
    });
    const data = await res.json();
    return data.data?.tiny_url || null;
  } catch {
    return null;
  }
}

// ==============================
// FORM VALIDATION
// ==============================
function validateForm() {
  let valid = true;
  [studentName, studentSection, subject, message].forEach(f => {
    if (!f.value.trim()) { f.classList.add('error'); valid = false; }
    else f.classList.remove('error');
  });

  if (currentMode === 'single' && !selectedTeacher) {
    teacherSearch.classList.add('error'); valid = false;
  } else teacherSearch.classList.remove('error');

  if (currentMode === 'section') {
    if (!gradeInput.value.trim()) { gradeInput.classList.add('error'); valid = false; }
    else gradeInput.classList.remove('error');

    if (!sectionInput.value.trim()) { sectionInput.classList.add('error'); valid = false; }
    else sectionInput.classList.remove('error');

    const grade = parseInt(gradeInput.value);
    if (grade >= 11 && !strandInput.value.trim()) {
      strandInput.classList.add('error'); valid = false;
    } else strandInput.classList.remove('error');
  }
  return valid;
}

// ==============================
// PREVIEW + HISTORY
// ==============================
function renderPreview() {
  const data = {
    from: sanitizeInput(studentName.value),
    section: sanitizeInput(studentSection.value),
    subject: sanitizeInput(subject.value),
    message: sanitizeInput(message.value),
    recipients: currentMode === 'single'
      ? [selectedTeacher]
      : [`Grade ${gradeInput.value} ${strandInput.value || ''} - ${sectionInput.value}`.trim()],
    date: new Date().toISOString(),
    massSend: currentMode === 'section'
  };

  previewContent.innerHTML = `
    <p><strong>From:</strong> ${data.from} (${data.section})</p>
    <p><strong>To:</strong> ${data.massSend ? `Section: Grade ${gradeInput.value} ${strandInput.value || ''} - ${sectionInput.value}` : data.recipients[0]}</p>
    <p><strong>Subject:</strong> ${data.subject}</p>
    <p><strong>Message:</strong><br>${data.message.replace(/\n/g, '<br>')}</p>
    <p><em>Sent on ${new Date(data.date).toLocaleString()}</em></p>
  `;
  return data;
}

function saveToHistory(data, shortUrl) {
  const item = { ...data, shortUrl, id: Date.now() };
  history.unshift(item);
  if (history.length > HISTORY_CAP) history = history.slice(0, HISTORY_CAP);
  localStorage.setItem('messageHistory', JSON.stringify(history));
  renderHistory();
}

function renderHistory() {
  const start = (currentPage - 1) * itemsPerPage;
  const pageItems = history.slice(start, start + itemsPerPage);
  historyList.innerHTML = pageItems.map(item => `
    <div class="history-item">
      <div>
        <h3>${item.subject}</h3>
        <p>To: ${item.recipients[0]}</p>
        <p>${new Date(item.date).toLocaleDateString()}</p>
        <a href="${item.shortUrl}" target="_blank">${item.shortUrl}</a>
        <img src="https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(item.shortUrl)}" alt="QR Code">
      </div>
      <div class="history-actions">
        <button onclick="copyToClipboard('${item.shortUrl}')">Copy</button>
        <button onclick="reopenPreview(${item.id})">Preview</button>
        <button onclick="deleteHistory(${item.id})">Delete</button>
      </div>
    </div>`).join('');
  renderPagination();
}

function renderPagination() {
  const totalPages = Math.ceil(history.length / itemsPerPage);
  pagination.innerHTML = '';
  for (let i = 1; i <= totalPages; i++) {
    const btn = document.createElement('button');
    btn.textContent = i;
    btn.classList.toggle('active', i === currentPage);
    btn.onclick = () => { currentPage = i; renderHistory(); };
    pagination.appendChild(btn);
  }
}

function copyToClipboard(text) {
  navigator.clipboard.writeText(text).then(() => showToast('Link copied!'));
}

// ==============================
// TEACHER DROPDOWN + HIGHLIGHT
// ==============================
function highlightMatch(text, query) {
  if (!query) return text;
  const regex = new RegExp(`(${query})`, 'gi');
  return text.replace(regex, '<mark>$1</mark>');
}

function renderDropdown(filtered = TEACHERS, query = '') {
  teacherList.innerHTML = filtered.map(t =>
    `<li data-name="${t}">${highlightMatch(t, query)}</li>`
  ).join('');

  teacherList.querySelectorAll('li').forEach(li => {
    li.addEventListener('click', () => selectTeacher(li.getAttribute('data-name')));
  });
}

function selectTeacher(t) {
  selectedTeacher = t;
  teacherSearch.value = t;
  teacherList.style.display = 'none';
}

// ==============================
// EVENT LISTENERS
// ==============================
const debouncedSearch = debounce(() => {
  const query = teacherSearch.value.toLowerCase();
  const filtered = TEACHERS.filter(t => t.toLowerCase().includes(query));
  renderDropdown(filtered, query);
  teacherList.style.display = filtered.length ? 'block' : 'none';
}, 250);

modeRadios.forEach(r => r.addEventListener('change', () => { currentMode = r.value; updateMode(); }));

function updateMode() {
  teacherSelector.classList.toggle('hidden', currentMode !== 'single');
  gradeSelector.classList.toggle('hidden', currentMode !== 'section');
  sectionSelector.classList.toggle('hidden', currentMode !== 'section');
  strandSelector.classList.toggle('hidden', !(currentMode === 'section' && parseInt(gradeInput.value) >= 11));
}

gradeInput.addEventListener('input', () => {
  const grade = parseInt(gradeInput.value);
  strandSelector.classList.toggle('hidden', !(grade >= 11));
});

teacherSearch.addEventListener('input', debouncedSearch);
teacherSearch.addEventListener('focus', () => { renderDropdown(TEACHERS); teacherList.style.display = 'block'; });
teacherSearch.addEventListener('blur', () => setTimeout(() => teacherList.style.display = 'none', 150));

previewBtn.addEventListener('click', () => {
  if (validateForm()) {
    renderPreview();
    showModal(previewModal);
  }
});
editBtn.addEventListener('click', () => hideModal(previewModal));

sendBtn.addEventListener('click', async () => {
  hideModal(previewModal);
  let data = renderPreview();

  // HONEYPOT CHECK
  const inputs = [data.from, data.section, data.subject, data.message];
  if (inputs.some(checkHoneypot)) {
    data.message = sanitizeHoneypot(data.message);
    const logs = JSON.parse(localStorage.getItem('honeypotLogs')) || [];
    logs.push({ timestamp: Date.now(), payload: data });
    localStorage.setItem('honeypotLogs', JSON.stringify(logs.slice(-50)));
    showModal(warningModal);
    if (HONEYPOT_REDIRECT_ENABLED) window.location.href = HONEYPOT_REDIRECT_URL;
    return;
  }

  if (!checkRateLimit()) return showToast('Rate limit exceeded.', 'error');

  const longUrl = `${window.location.origin}/message?data=${encodeMessage(data)}`;
  const shortUrl = await shortenUrl(longUrl);
  const finalUrl = shortUrl || longUrl;

  saveToHistory(data, finalUrl);
  showToast(`Message ready! Link copied.`);
  copyToClipboard(finalUrl);
});

closeWarning.addEventListener('click', () => hideModal(warningModal));
historyToggle.addEventListener('click', () => {
  const hidden = historyContent.classList.toggle('hidden');
  historyToggle.setAttribute('aria-expanded', !hidden);
  if (!hidden) renderHistory();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { hideModal(previewModal); hideModal(warningModal); }
});

// ==============================
// ANTI VIEW-SOURCE / INSPECT
// ==============================
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('keydown', e => {
  if (e.key === "F12" || 
      (e.ctrlKey && e.shiftKey && (e.key === "I" || e.key === "J")) ||
      (e.ctrlKey && e.key === "U")) {
    e.preventDefault();
  }
});

// ==============================
// INIT
// ==============================
updateMode();
renderHistory();
