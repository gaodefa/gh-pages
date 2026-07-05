// DaoCore Website Scripts

let currentLang = (() => {
  const stored = (() => { try { return localStorage.getItem('daocore_lang'); } catch { return null; } })();
  if (stored === 'en' || stored === 'zh') return stored;
  const navLang = navigator.language || '';
  return navLang.startsWith('zh') ? 'zh' : 'en';
})();

function t(path) {
  const keys = path.split('.');
  let val = SITE_I18N[currentLang];
  for (const k of keys) {
    if (val == null) return path;
    val = val[k];
  }
  return val ?? path;
}

function applyI18n() {
  document.documentElement.lang = currentLang === 'zh' ? 'zh-CN' : 'en';
  document.title = t('title');

  const descEl = document.querySelector('meta[name="description"]');
  if (descEl) descEl.setAttribute('content', t('description'));

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (!key) return;

    // Links/href elements: update text content
    if (el.tagName === 'A' && el.getAttribute('href') === '#download') {
      el.textContent = t(key);
      return;
    }

    // Non-link elements: update text content
    const text = t(key);
    if (text) el.textContent = text;
  });

  updateLangSwitch();
}

function updateLangSwitch() {
  const btn = document.getElementById('langSwitch');
  if (!btn) return;
  const zhEl = btn.querySelector('.lang-zh');
  const enEl = btn.querySelector('.lang-en');
  if (!zhEl || !enEl) return;
  if (currentLang === 'zh') {
    zhEl.style.display = 'block';
    enEl.style.display = 'none';
    btn.title = 'Switch to English';
  } else {
    zhEl.style.display = 'none';
    enEl.style.display = 'block';
    btn.title = '切换到中文';
  }
}

function getModalContent() {
  return {
    title: t('download.modal.title'),
    body: t('download.modal.body'),
    hint: t('download.modal.hint'),
    confirm: t('download.modal.confirm'),
    cancel: t('download.modal.cancel'),
  };
}

document.addEventListener('DOMContentLoaded', () => {
  applyI18n();

  const langBtn = document.getElementById('langSwitch');
  langBtn?.addEventListener('click', () => {
    currentLang = currentLang === 'zh' ? 'en' : 'zh';
    try { localStorage.setItem('daocore_lang', currentLang); } catch {}
    applyI18n();
  });

  const macDownloadBtn = document.getElementById('macos-download');
  macDownloadBtn?.addEventListener('click', async (e) => {
    e.preventDefault();
    showDownloadModal(getModalContent);
  });

  // Particle background
  initParticles();

  // Scroll reveal animations
  initScrollReveal();
});

function showDownloadModal(getContent) {
  const existing = document.querySelector('.modal-overlay');
  if (existing) existing.remove();

  const content = getContent();
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';

  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.innerHTML = `
    <h3>${content.title}</h3>
    <p>${content.body}</p>
    <p style="font-size:13px;color:var(--text-tertiary)">${content.hint}</p>
    <button class="btn-download" id="confirm-download">${content.confirm}</button>
    <button class="btn-cancel" id="cancel-download">${content.cancel}</button>
  `;

  overlay.appendChild(modal);
  document.body.appendChild(overlay);

  modal.querySelector('#confirm-download')?.addEventListener('click', () => {
    window.open('https://github.com/anthropics/daocore/releases/latest', '_blank');
    overlay.remove();
  });

  modal.querySelector('#cancel-download')?.addEventListener('click', () => {
    overlay.remove();
  });

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.remove();
  });
}

// --- Particle background ---
function initParticles() {
  const canvas = document.getElementById('particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  const maxParticles = 50;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  function createParticle() {
    return {
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2 + 0.5,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      opacity: Math.random() * 0.4 + 0.1,
      pulse: Math.random() * Math.PI * 2,
    };
  }

  for (let i = 0; i < maxParticles; i++) {
    particles.push(createParticle());
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.pulse += 0.01;
      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;
      const alpha = p.opacity + Math.sin(p.pulse) * 0.15;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(196, 59, 59, ${Math.max(0, alpha)})`;
      ctx.fill();
    }
    // Draw subtle connections between nearby particles
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(196, 59, 59, ${0.04 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(animate);
  }
  animate();
}

// --- Scroll reveal ---
function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
      }
    }
  }, { threshold: 0.15 });

  document.querySelectorAll('.feature-card, .download-card, .section-title, .section-desc').forEach(el => {
    observer.observe(el);
  });
}
