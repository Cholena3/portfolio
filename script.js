// ===== CURSOR GLOW =====
const glow = document.querySelector('.cursor-glow');
let mx = 0, my = 0, gx = 0, gy = 0;

document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

(function animGlow() {
    gx += (mx - gx) * 0.1;
    gy += (my - gy) * 0.1;
    if (glow) { glow.style.left = gx + 'px'; glow.style.top = gy + 'px'; }
    requestAnimationFrame(animGlow);
})();

// ===== SCROLL PROGRESS =====
const progressBar = document.querySelector('.scroll-progress');
window.addEventListener('scroll', () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && h > 0) progressBar.style.width = (window.scrollY / h * 100) + '%';
}, { passive: true });

// ===== SCROLL REVEAL =====
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// ===== TYPING ANIMATION =====
const phrases = [
    'build scalable systems.',
    'solve complex problems.',
    'ship real-world projects.',
    'design for performance.',
    'write clean, modular code.'
];

const typingEl = document.getElementById('typingText');
let phraseIdx = 0, charIdx = 0, isDeleting = false;

function typeLoop() {
    if (!typingEl) return;
    const current = phrases[phraseIdx];

    if (!isDeleting) {
        typingEl.textContent = current.substring(0, charIdx + 1);
        charIdx++;
        if (charIdx === current.length) {
            isDeleting = true;
            setTimeout(typeLoop, 2000);
            return;
        }
        setTimeout(typeLoop, 60);
    } else {
        typingEl.textContent = current.substring(0, charIdx - 1);
        charIdx--;
        if (charIdx === 0) {
            isDeleting = false;
            phraseIdx = (phraseIdx + 1) % phrases.length;
            setTimeout(typeLoop, 400);
            return;
        }
        setTimeout(typeLoop, 30);
    }
}
typeLoop();

// ===== ANIMATED COUNTERS =====
function animateCounter(el) {
    const target = parseFloat(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    const isDecimal = el.dataset.decimal === 'true';
    const duration = 2000;
    const start = performance.now();

    function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const val = eased * target;
        el.textContent = (isDecimal ? val.toFixed(1) : Math.floor(val)) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
        else el.textContent = (isDecimal ? target.toFixed(1) : target) + suffix;
    }
    requestAnimationFrame(tick);
}

const counterObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (e.isIntersecting) { animateCounter(e.target); counterObs.unobserve(e.target); }
    });
}, { threshold: 0.5 });

document.querySelectorAll('.counter').forEach(el => counterObs.observe(el));

// ===== PROJECT FILTERS =====
const filterBtns = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;

        projectCards.forEach(card => {
            const cats = card.dataset.category || '';
            if (filter === 'all' || cats.includes(filter)) {
                card.classList.remove('hidden');
                card.style.animation = 'fadeUp 0.4s ease forwards';
            } else {
                card.classList.add('hidden');
            }
        });
    });
});

// ===== COMMAND PALETTE =====
const cmdOverlay = document.getElementById('cmdOverlay');
const cmdInput = document.getElementById('cmdInput');
const cmdList = document.getElementById('cmdList');
const cmdTrigger = document.getElementById('cmdTrigger');

const commands = [
    { icon: '↑', label: 'Go to Top', action: () => scrollTo('#hero') },
    { icon: '👤', label: 'About', action: () => scrollTo('#about') },
    { icon: '⚡', label: 'Skills', action: () => scrollTo('#skills') },
    { icon: '📁', label: 'Projects', action: () => scrollTo('#projects') },
    { icon: '💼', label: 'Experience', action: () => scrollTo('#experience') },
    { icon: '✉️', label: 'Contact', action: () => scrollTo('#contact') },
    { icon: '📄', label: 'Download Resume', action: () => alert('Resume download would trigger here') },
    { icon: '🐙', label: 'Open GitHub', action: () => window.open('#', '_blank') },
    { icon: '💼', label: 'Open LinkedIn', action: () => window.open('#', '_blank') },
];

function scrollTo(sel) {
    const el = document.querySelector(sel);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
}

function renderCommands(filter = '') {
    const filtered = commands.filter(c => c.label.toLowerCase().includes(filter.toLowerCase()));
    cmdList.innerHTML = filtered.map((c, i) =>
        `<div class="cmd-item${i === 0 ? ' active' : ''}" data-idx="${i}">
            <span class="cmd-item-icon">${c.icon}</span>
            <span class="cmd-item-label">${c.label}</span>
        </div>`
    ).join('');

    cmdList.querySelectorAll('.cmd-item').forEach(item => {
        item.addEventListener('click', () => {
            const idx = parseInt(item.dataset.idx);
            if (filtered[idx]) { filtered[idx].action(); closeCmd(); }
        });
    });
}

function openCmd() {
    cmdOverlay.classList.add('open');
    cmdOverlay.setAttribute('aria-hidden', 'false');
    cmdInput.value = '';
    renderCommands();
    setTimeout(() => cmdInput.focus(), 100);
}

function closeCmd() {
    cmdOverlay.classList.remove('open');
    cmdOverlay.setAttribute('aria-hidden', 'true');
}

cmdTrigger.addEventListener('click', openCmd);
cmdOverlay.addEventListener('click', e => { if (e.target === cmdOverlay) closeCmd(); });
cmdInput.addEventListener('input', () => renderCommands(cmdInput.value));

document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); openCmd(); }
    if (e.key === 'Escape') closeCmd();
});

// ===== NAV SCROLL =====
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
        nav.style.background = 'rgba(11,15,25,0.85)';
        nav.style.borderBottomColor = 'rgba(99,102,241,0.08)';
    } else {
        nav.style.background = 'rgba(11,15,25,0.6)';
        nav.style.borderBottomColor = 'rgba(255,255,255,0.06)';
    }
}, { passive: true });

// ===== SMOOTH SCROLL =====
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
        const href = a.getAttribute('href');
        if (href.length > 1) {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Fade-up keyframe for filter animation
const style = document.createElement('style');
style.textContent = `@keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }`;
document.head.appendChild(style);
