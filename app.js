const STORAGE_KEY = 'vna_youth_2026_roster_v1';

let roster = createFreshRoster();
let recognition = null;
let isListening = false;
let activeGalleryUnit = 'all';
let activeGalleryCat = 'all';
let albumVisibleCount = 24;
let lightboxList = [];
let lightboxIdx = -1;
let revealFromPortal = false;
let justCompletedAll = false;

function createFreshRoster() {
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  return VNA_ROSTER_DEFAULTS.map(p => ({ ...p, done: false }));
}

function saveRoster() {
  // Intentionally no persistence: refresh always starts fresh at 0/9
}

function esc(str) {
  return String(str || '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

function normalizeVi(str) {
  return String(str || '')
    .toLocaleLowerCase('vi')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function matchPerson(spokenText) {
  const q = normalizeVi(spokenText);
  if (!q || q.length < 3) return { person: null, alreadyDone: false };

  const matcher = (p) => {
    const candidates = [
      normalizeVi(p.voice),
      normalizeVi(p.name),
      ...(p.aliases || []).map(normalizeVi)
    ].filter(Boolean);

    return candidates.some(cand => q === cand || q.includes(cand) || (cand.includes(q) && q.split(' ').length >= 2));
  };

  const pending = roster.find(p => !p.done && matcher(p));
  if (pending) return { person: pending, alreadyDone: false };

  const existing = roster.find(p => p.done && matcher(p));
  if (existing) return { person: existing, alreadyDone: true };

  return { person: null, alreadyDone: false };
}

/* =========================================================
   PHASE 1: RENDER SUMMONING GRID (ROLE ONLY WHEN LOCKED)
   ========================================================= */
function renderSummonGrid() {
  const doneCount = roster.filter(p => p.done).length;
  document.getElementById('unlockedCount').textContent = doneCount;
  document.getElementById('totalCount').textContent = roster.length;
  document.getElementById('progressFill').style.width = `${(doneCount / roster.length) * 100}%`;

  const shortcutBtn = document.getElementById('shortcutClipBtn');
  if (shortcutBtn) {
    const allDone = doneCount === roster.length;
    shortcutBtn.className = allDone ? 'btn-gold' : 'btn-ghost';
    shortcutBtn.textContent = allDone ? '▶ Chiếu Clip' : '▶ Clip';
  }

  const grid = document.getElementById('summonGrid');
  grid.innerHTML = roster.map(p => {
    if (!p.done) {
      // Ultra-minimal luxury card: ONLY index & role/position
      return `
        <article class="slot-card locked" aria-label="${esc(p.role)}">
          <div class="slot-top">
            <span>${esc(p.code)}</span>
            <span class="slot-dot" aria-hidden="true"></span>
          </div>
          <div class="slot-role">${esc(p.role)}</div>
        </article>
      `;
    }

    return `
      <article class="slot-card unlocked" onclick="openReveal(${p.id}, false)" title="Xem lại nhân vật 3D">
        <div class="slot-top">
          <span>${esc(p.code)}</span>
          <span class="slot-badge">✦</span>
        </div>
        <div class="slot-unlocked-body">
          <div class="slot-thumb">
            <img src="${esc(p.img3d)}" alt="${esc(p.name)}" onerror="this.src='${esc(p.portrait || '')}'">
          </div>
          <div class="slot-info">
            <div class="slot-name">${esc(p.name)}</div>
            <div class="slot-role">${esc(p.role)}</div>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

function setTranscript(msg) {
  const el = document.getElementById('transcriptLine');
  if (!el) return;
  if (!msg) {
    el.textContent = '';
    el.classList.add('hidden');
  } else {
    el.textContent = msg;
    el.classList.remove('hidden');
  }
}

function summonByText(text) {
  setTranscript(`“${text}”`);

  const { person, alreadyDone } = matchPerson(text);
  if (!person) {
    showToast('Chưa khớp họ tên trong danh sách.');
    return;
  }

  if (alreadyDone) {
    showToast(`${person.name} đã được triệu tập.`);
    openReveal(person.id, false);
    return;
  }

  person.done = true;
  const allNowDone = roster.every(p => p.done);
  saveRoster();
  renderSummonGrid();
  renderCommittee();
  setTranscript('');
  openReveal(person.id, false, allNowDone);
}

function manualSummon() {
  const input = document.getElementById('manualInput');
  const value = input.value.trim();
  if (!value) {
    showToast('Vui lòng nhập họ tên nhân vật cần triệu tập.');
    return;
  }
  summonByText(value);
  input.value = '';
}

function openReveal(id, fromPortal, completedNow = false) {
  const person = roster.find(p => p.id === id);
  if (!person) return;
  revealFromPortal = !!fromPortal;
  justCompletedAll = !!completedNow;

  const imgEl = document.getElementById('revealImg');
  imgEl.src = person.img3d || person.portrait || '';
  imgEl.alt = `${person.name} - Nhân vật 3D`;
  imgEl.onerror = () => {
    if (person.portrait && imgEl.src !== person.portrait) {
      imgEl.src = person.portrait;
    }
  };

  document.getElementById('revealIndex').textContent = `${person.code} / 0${roster.length}`;
  document.getElementById('revealName').textContent = person.name;
  document.getElementById('revealRole').textContent = person.role;

  const allDone = roster.every(p => p.done);
  const nextBtn = document.getElementById('revealNextBtn');
  if (revealFromPortal) {
    nextBtn.textContent = 'Đóng';
  } else if (justCompletedAll || allDone) {
    nextBtn.textContent = 'Chiếu Clip Tổng kết 2026 →';
  } else {
    nextBtn.textContent = 'Tiếp tục';
  }

  document.getElementById('revealModal').classList.remove('hidden');
}

function closeReveal(viaButton = false) {
  document.getElementById('revealModal').classList.add('hidden');
  const shouldLaunchClip = !revealFromPortal && roster.every(p => p.done) && (justCompletedAll || viaButton);
  justCompletedAll = false;
  if (shouldLaunchClip) {
    openSummaryVideo(false, 0, false);
  }
}

/* =========================================================
   CINEMA VIDEO PLAYLIST: CLIP BÁO CÁO -> CLIP PHƯƠNG HƯỚNG
   ========================================================= */
const CINEMA_PLAYLIST = [
  {
    title: 'Clip 1/2 · Báo cáo Tổng kết 2026',
    localSrc: 'assets/video/bao-cao-tong-ket-2026.mp4?v=2',
    cdnSrc: 'https://github.com/qngo4618-bit/vna-youth-2026/releases/download/v2.0/bao-cao-tong-ket-2026.mp4',
    driveUrl: 'https://drive.google.com/file/d/1K5baozwNT3MrfvA3vpj-5nh_485Oa9Y-/view?usp=sharing'
  },
  {
    title: 'Clip 2/2 · Phương hướng Nhiệm vụ',
    localSrc: 'assets/video/phuong-huong-2027.mp4?v=2',
    cdnSrc: 'https://github.com/qngo4618-bit/vna-youth-2026/releases/download/v2.0/phuong-huong-2027.mp4',
    driveUrl: 'https://drive.google.com/file/d/1abahpMzjTJtTUAa8MutRdZ13i2IAi9Sj/view?usp=sharing'
  }
];

let activeCinemaIndex = 0;

function playCinemaClip(index) {
  const video = document.getElementById('summaryVideo');
  const titleEl = document.getElementById('cinemaTitle');
  const driveEl = document.getElementById('cinemaDriveLink');
  const clip = CINEMA_PLAYLIST[index];
  if (!video || !clip) return;

  activeCinemaIndex = index;
  if (titleEl) titleEl.textContent = clip.title;
  if (driveEl) driveEl.href = clip.driveUrl;

  CINEMA_PLAYLIST.forEach((_, i) => {
    const tab = document.getElementById(`tabClip${i}`);
    if (tab) tab.classList.toggle('active', i === index);
  });

  const prevBtn = document.getElementById('btnPrevClip');
  const nextBtn = document.getElementById('btnNextClip');
  const counterEl = document.getElementById('cinemaCounter');
  if (counterEl) counterEl.textContent = `${index + 1} / ${CINEMA_PLAYLIST.length}`;
  if (prevBtn) prevBtn.disabled = index === 0;
  if (nextBtn) {
    nextBtn.textContent = index + 1 < CINEMA_PLAYLIST.length
      ? 'Clip tiếp: Phương hướng ›'
      : 'Hoàn tất · Vào Báo cáo →';
  }

  video.pause();
  const isLocal = location.hostname === 'localhost' || location.hostname === '127.0.0.1' || location.protocol === 'file:';
  video.innerHTML = isLocal
    ? `<source src="${esc(clip.localSrc)}" type="video/mp4"><source src="${esc(clip.cdnSrc)}" type="video/mp4">`
    : `<source src="${esc(clip.cdnSrc)}" type="video/mp4">`;
  video.load();
  video.currentTime = 0;

  video.onended = () => {
    if (activeCinemaIndex + 1 < CINEMA_PLAYLIST.length) {
      showToast('Chuyển tiếp sang Clip Phương hướng…');
      playCinemaClip(activeCinemaIndex + 1);
    } else {
      finishVideoToPortal();
    }
  };

  const playPromise = video.play();
  if (playPromise && typeof playPromise.catch === 'function') {
    playPromise.catch(() => {
      showToast('Nhấn nút Play trên màn hình video để phát.');
    });
  }
}

function stepCinemaClip(delta) {
  const next = activeCinemaIndex + delta;
  if (next < 0) return;
  if (next >= CINEMA_PLAYLIST.length) {
    finishVideoToPortal();
    return;
  }
  playCinemaClip(next);
}

function openSummaryVideo(fromPortal, startIndex = 0, isShortcut = false) {
  if (!isShortcut && !roster.every(p => p.done)) {
    const done = roster.filter(p => p.done).length;
    showToast(`Cần hoàn tất Nghi thức Triệu tập (${done}/${roster.length}) mới xem được Clip. (Hoặc dùng nút tắt ▶ Clip ở màn hình Triệu tập)`);
    return;
  }
  const overlay = document.getElementById('videoCinema');
  if (!overlay) {
    enterPortal();
    return;
  }
  overlay.dataset.fromPortal = fromPortal ? '1' : '0';
  overlay.classList.remove('hidden');
  playCinemaClip(startIndex);
}

function finishVideoToPortal() {
  const overlay = document.getElementById('videoCinema');
  const video = document.getElementById('summaryVideo');
  if (video) {
    video.pause();
  }
  if (overlay) {
    overlay.classList.add('hidden');
  }
  enterPortal();
}

/* =========================================================
   SPEECH RECOGNITION (VIETNAMESE)
   ========================================================= */
async function toggleVoice() {
  if (isListening) {
    try { recognition && recognition.stop(); } catch (e) {}
    return;
  }

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    showToast('Trình duyệt chưa hỗ trợ nhận diện giọng nói. Vui lòng dùng Chrome/Edge hoặc nhập tên thủ công.');
    return;
  }

  if (location.protocol === 'file:') {
    showToast('Trình duyệt chặn micro khi mở file trực tiếp. Hãy chạy file MO_TRANG_WEB.bat (localhost) hoặc nhập tên thủ công.');
    return;
  }

  if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast('Micro yêu cầu kết nối HTTPS hoặc localhost. Bạn vẫn có thể nhập tên thủ công bên dưới.');
    return;
  }

  const micBtn = document.getElementById('micBtn');
  micBtn.disabled = true;
  setTranscript('Đang kết nối micro…');

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach(t => t.stop());

    recognition = new SR();
    recognition.lang = 'vi-VN';
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onstart = () => {
      isListening = true;
      micBtn.disabled = false;
      micBtn.classList.add('listening');
      setTranscript('Đang lắng nghe…');
    };

    recognition.onresult = (event) => {
      const spoken = Array.from(event.results).map(r => r[0].transcript).join(' ').trim();
      setTranscript(`“${spoken}”`);
      if (event.results[event.results.length - 1].isFinal) {
        summonByText(spoken);
        try { recognition.stop(); } catch (e) {}
      }
    };

    recognition.onerror = (event) => {
      const messages = {
        'not-allowed': 'Vui lòng cấp quyền Micro trong trình duyệt.',
        'no-speech': 'Chưa nghe thấy giọng nói.',
        'audio-capture': 'Không tìm thấy thiết bị micro.'
      };
      setTranscript('');
      showToast(messages[event.error] || `Lỗi nhận diện giọng nói (${event.error}).`);
    };

    recognition.onend = () => {
      isListening = false;
      micBtn.disabled = false;
      micBtn.classList.remove('listening');
    };

    recognition.start();
  } catch (err) {
    micBtn.disabled = false;
    setTranscript('');
    showToast('Không thể truy cập micro. Bạn có thể nhập tên trực tiếp.');
  }
}

/* =========================================================
   PHASE 2: REPORT PORTAL RENDERING
   ========================================================= */
function enterPortal() {
  document.getElementById('gate').classList.add('hidden');
  document.getElementById('portal').classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function backToGate() {
  const video = document.getElementById('summaryVideo');
  if (video) video.pause();
  const cinema = document.getElementById('videoCinema');
  if (cinema) cinema.classList.add('hidden');
  const reveal = document.getElementById('revealModal');
  if (reveal) reveal.classList.add('hidden');
  const manualInput = document.getElementById('manualInput');
  if (manualInput) manualInput.value = '';

  justCompletedAll = false;
  revealFromPortal = false;
  roster = createFreshRoster();
  renderSummonGrid();
  setTranscript('');
  document.getElementById('portal').classList.add('hidden');
  document.getElementById('gate').classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function renderReport() {
  document.getElementById('metricsGrid').innerHTML = REPORT_METRICS.map(m => `
    <article class="metric-card">
      <strong>${esc(m.value)}</strong>
      <div class="m-label">${esc(m.label)}</div>
      <div class="m-sub">${esc(m.sub)}</div>
    </article>
  `).join('');

  document.getElementById('educationGrid').innerHTML = EDUCATION_PILLARS.map(item => `
    <article class="edu-card">
      <div class="edu-media" onclick="openLightbox('${esc(item.image)}', '${esc(item.title)}')">
        <img src="${esc(item.image)}" alt="${esc(item.title)}" loading="lazy">
      </div>
      <div class="edu-body">
        <span class="pill-tag">${esc(item.tag)}</span>
        <h3>${esc(item.title)}</h3>
        <p>${esc(item.summary)}</p>
        <div class="tag-list">
          ${item.highlights.map(h => `<span>${esc(h)}</span>`).join('')}
        </div>
      </div>
    </article>
  `).join('');

  document.getElementById('volunteerGrid').innerHTML = VOLUNTEER_PROJECTS.map(v => `
    <article class="vol-card">
      <div class="vol-media" onclick="openLightbox('${esc(v.image)}', '${esc(v.title)} – ${esc(v.location)}')">
        <img src="${esc(v.image)}" alt="${esc(v.title)}" loading="lazy">
        <span class="vol-budget">${esc(v.budget)}</span>
      </div>
      <div class="vol-body">
        <div class="vol-unit">${esc(v.unit)}</div>
        <h3>${esc(v.title)}</h3>
        <div class="vol-loc">📍 ${esc(v.location)}</div>
        <p>${esc(v.desc)}</p>
      </div>
    </article>
  `).join('');

  document.getElementById('creativeGrid').innerHTML = CREATIVE_AND_SHOCK.creative.map(c => `
    <article class="creative-card">
      <img src="${esc(c.image)}" alt="${esc(c.title)}" loading="lazy" onclick="openLightbox('${esc(c.image)}', '${esc(c.title)}')">
      <div class="creative-body">
        <span class="pill-tag">${esc(c.badge)}</span>
        <h3>${esc(c.title)}</h3>
        <p>${esc(c.desc)}</p>
      </div>
    </article>
  `).join('');

  document.getElementById('shockGrid').innerHTML = CREATIVE_AND_SHOCK.shockPoints.map(s => `
    <div class="shock-item">
      ${s.image ? `<img class="shock-thumb" src="${esc(s.image)}" alt="${esc(s.label)}" loading="lazy" onclick="openLightbox('${esc(s.image)}', '${esc(s.label)}')">` : ''}
      <div>
        <strong>${esc(s.label)}</strong>
        <p>${esc(s.detail)}</p>
      </div>
    </div>
  `).join('');

  document.getElementById('companionGrid').innerHTML = COMPANION_ITEMS.map(c => `
    <article class="companion-card">
      <img src="${esc(c.image)}" alt="${esc(c.title)}" loading="lazy" onclick="openLightbox('${esc(c.image)}', '${esc(c.title)}')">
      <div class="companion-body">
        <span class="pill-tag">${esc(c.tag)}</span>
        <span class="companion-stat">${esc(c.stat)}</span>
        <h3>${esc(c.title)}</h3>
        <p>${esc(c.desc)}</p>
      </div>
    </article>
  `).join('');

  document.getElementById('awardsList').innerHTML = AWARDS_LIST.map(a => `
    <article class="award-row">
      <div class="award-year">${esc(a.year)}</div>
      <div>
        <h4>${esc(a.title)}</h4>
        <p>${esc(a.desc)}</p>
        <small>${esc(a.decision)}</small>
      </div>
    </article>
  `).join('');

  renderGalleryFilters();
  renderGallery();
  renderCommittee();
}

function getAlbumSource() {
  return (typeof ALBUM_ITEMS !== 'undefined' && Array.isArray(ALBUM_ITEMS) && ALBUM_ITEMS.length)
    ? ALBUM_ITEMS
    : GALLERY_ITEMS;
}

function getFilteredAlbum() {
  return getAlbumSource().filter(item => {
    const unitOk = activeGalleryUnit === 'all' || item.unit === activeGalleryUnit;
    const catOk = activeGalleryCat === 'all' || item.cat === activeGalleryCat;
    return unitOk && catOk;
  });
}

function renderGalleryFilters() {
  const all = getAlbumSource();
  const countUnit = (id) => id === 'all' ? all.length : all.filter(x => x.unit === id).length;
  const tabs = [
    { id: 'all', label: `Tất cả (${countUnit('all')})` },
    { id: 'highlight', label: `Ảnh tiêu biểu (${countUnit('highlight')})` },
    { id: 'ld1', label: `LĐTV 1 (${countUnit('ld1')})` },
    { id: 'ld2', label: `LĐTV 2 (${countUnit('ld2')})` },
    { id: 'ld3', label: `LĐTV 3 (${countUnit('ld3')})` },
    { id: 'ld4', label: `LĐTV 4 (${countUnit('ld4')})` },
    { id: 'ld5', label: `LĐTV 5 (${countUnit('ld5')})` },
    { id: 'ld6', label: `LĐTV 6 (${countUnit('ld6')})` },
    { id: 'vp', label: `Khối Văn phòng (${countUnit('vp')})` }
  ].filter(t => t.id === 'all' || countUnit(t.id) > 0);

  document.getElementById('galleryFilters').innerHTML = tabs.map(t => `
    <button type="button" class="filter-btn ${activeGalleryUnit === t.id ? 'active' : ''}" onclick="setGalleryFilter('${t.id}')">
      ${esc(t.label)}
    </button>
  `).join('');

  const byUnit = activeGalleryUnit === 'all' ? all : all.filter(x => x.unit === activeGalleryUnit);
  const countCat = (id) => id === 'all' ? byUnit.length : byUnit.filter(x => x.cat === id).length;
  const cats = [
    { id: 'all', label: `Mọi chủ đề (${countCat('all')})` },
    { id: 'feat', label: `Hoạt động tiêu biểu (${countCat('feat')})` },
    { id: 'edu', label: `Giáo dục – Đảng (${countCat('edu')})` },
    { id: 'vol', label: `Thanh niên Tình nguyện (${countCat('vol')})` },
    { id: 'shock', label: `Tuổi trẻ Xung kích (${countCat('shock')})` },
    { id: 'cre', label: `Tuổi trẻ Sáng tạo (${countCat('cre')})` }
  ].filter(c => c.id === 'all' || countCat(c.id) > 0);

  const catEl = document.getElementById('categoryFilters');
  if (catEl) {
    catEl.innerHTML = cats.map(c => `
      <button type="button" class="filter-btn ${activeGalleryCat === c.id ? 'active' : ''}" onclick="setCategoryFilter('${c.id}')">
        ${esc(c.label)}
      </button>
    `).join('');
  }

  const summaryEl = document.getElementById('albumSummaryText');
  if (summaryEl) {
    summaryEl.textContent = `Album tổng hợp ${all.length} hình ảnh thực tế không trùng lặp từ Ảnh tiêu biểu và 07 Chi đoàn trực thuộc. Nhấn vào từng ảnh để xem phóng to và duyệt bằng phím mũi tên.`;
  }
}

function setGalleryFilter(unitId) {
  activeGalleryUnit = unitId;
  activeGalleryCat = 'all';
  albumVisibleCount = 24;
  renderGalleryFilters();
  renderGallery();
}

function setCategoryFilter(catId) {
  activeGalleryCat = catId;
  albumVisibleCount = 24;
  renderGalleryFilters();
  renderGallery();
}

function loadMoreAlbum(showAll) {
  const total = getFilteredAlbum().length;
  albumVisibleCount = showAll ? total : Math.min(total, albumVisibleCount + 24);
  renderGallery();
}

function renderGallery() {
  const list = getFilteredAlbum();
  const visible = list.slice(0, albumVisibleCount);

  document.getElementById('galleryGrid').innerHTML = visible.map((item, idx) => `
    <figure class="gallery-item" style="margin:0" onclick="openAlbumLightbox(${idx})">
      <img src="${esc(item.src)}" alt="${esc(item.title || item.unitLabel)}" loading="lazy">
      <figcaption class="gallery-cap">
        <span>${esc(item.unitLabel)}</span>
        ${esc(item.title || item.category)}
      </figcaption>
    </figure>
  `).join('');

  const pager = document.getElementById('albumPager');
  if (pager) {
    const remaining = list.length - visible.length;
    if (remaining > 0) {
      pager.innerHTML = `
        <button type="button" class="btn-dark" onclick="loadMoreAlbum(false)">Xem thêm ảnh (còn ${remaining} ảnh)</button>
        <button type="button" class="btn-light" onclick="loadMoreAlbum(true)">Hiển thị tất cả (${list.length})</button>
      `;
    } else if (list.length > 24) {
      pager.innerHTML = `<span style="font-size:12px;color:var(--muted);">Đang hiển thị đầy đủ ${list.length} hình ảnh trong mục này.</span>`;
    } else {
      pager.innerHTML = '';
    }
  }
}

function renderCommittee() {
  document.getElementById('committeeGrid').innerHTML = roster.map(p => `
    <article class="roster-card" onclick="openReveal(${p.id}, true)">
      <img src="${esc(p.img3d)}" alt="${esc(p.name)}" loading="lazy" onerror="this.src='${esc(p.portrait || '')}'">
      <div>
        <h4>${esc(p.name)}</h4>
        <p>${esc(p.role)}</p>
        <span class="view-3d">Xem hình 3D full-body →</span>
      </div>
    </article>
  `).join('');
}

/* =========================================================
   LIGHTBOX, SETTINGS & TOAST
   ========================================================= */
function openLightbox(src, caption) {
  lightboxList = [{ src, title: caption, meta: '' }];
  lightboxIdx = 0;
  renderLightboxCurrent();
  document.getElementById('lightboxModal').classList.remove('hidden');
}

function openAlbumLightbox(idx) {
  const list = getFilteredAlbum();
  if (!list.length) return;
  lightboxList = list.map((it, i) => ({
    src: it.src,
    title: it.title || `${it.unitLabel} · ${it.category}`,
    meta: `${i + 1} / ${list.length} · ${it.unitLabel} · ${it.category}`
  }));
  lightboxIdx = Math.max(0, Math.min(idx, lightboxList.length - 1));
  renderLightboxCurrent();
  document.getElementById('lightboxModal').classList.remove('hidden');
}

function stepLightbox(delta) {
  if (lightboxList.length <= 1) return;
  lightboxIdx = (lightboxIdx + delta + lightboxList.length) % lightboxList.length;
  renderLightboxCurrent();
}

function renderLightboxCurrent() {
  const item = lightboxList[lightboxIdx];
  if (!item) return;
  document.getElementById('lightboxImg').src = item.src;
  document.getElementById('lightboxImg').alt = item.title || '';
  document.getElementById('lightboxCaption').textContent = item.title || '';
  const metaEl = document.getElementById('lightboxMeta');
  if (metaEl) metaEl.textContent = item.meta || '';
  const showNav = lightboxList.length > 1;
  const prevBtn = document.getElementById('lbPrev');
  const nextBtn = document.getElementById('lbNext');
  if (prevBtn) prevBtn.classList.toggle('hidden', !showNav);
  if (nextBtn) nextBtn.classList.toggle('hidden', !showNav);
}

function closeLightbox() {
  document.getElementById('lightboxModal').classList.add('hidden');
}

function showToast(message) {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3600);
}

// Keyboard navigation for modals & album lightbox
document.addEventListener('keydown', (e) => {
  const lbOpen = !document.getElementById('lightboxModal').classList.contains('hidden');
  if (lbOpen && e.key === 'ArrowLeft') { stepLightbox(-1); return; }
  if (lbOpen && e.key === 'ArrowRight') { stepLightbox(1); return; }
  if (e.key !== 'Escape') return;
  if (!document.getElementById('videoCinema').classList.contains('hidden')) finishVideoToPortal();
  else if (lbOpen) closeLightbox();
  else if (!document.getElementById('revealModal').classList.contains('hidden')) closeReveal();
});

// Preload 3D character renders silently for instant reveal on summon
VNA_ROSTER_DEFAULTS.forEach(p => {
  if (p.img3d) {
    const img = new Image();
    img.src = p.img3d;
  }
});

// Initialize
renderSummonGrid();
renderReport();
