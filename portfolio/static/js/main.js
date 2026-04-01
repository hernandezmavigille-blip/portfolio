/* ═══════════════════════════════════════
   MAVIGILLE PORTFOLIO — MAIN JS
═══════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  // ─── CUSTOM CURSOR ───
  const cursor = document.getElementById('cursor');
  const follower = document.getElementById('cursor-follower');
  if (cursor && follower) {
    let mouseX = 0, mouseY = 0;
    let followerX = 0, followerY = 0;
    document.addEventListener('mousemove', e => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.style.left = mouseX + 'px';
      cursor.style.top  = mouseY + 'px';
    });
    const animateFollower = () => {
      followerX += (mouseX - followerX) * 0.12;
      followerY += (mouseY - followerY) * 0.12;
      follower.style.left = followerX + 'px';
      follower.style.top  = followerY + 'px';
      requestAnimationFrame(animateFollower);
    };
    animateFollower();
  }

  // ─── NAV SCROLL EFFECT ───
  const nav = document.getElementById('nav');
  if (nav) {
    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 60);
    });
  }

  // ─── MOBILE MENU ───
  const toggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  if (toggle && mobileMenu) {
    toggle.addEventListener('click', () => {
      mobileMenu.classList.toggle('open');
    });
    document.querySelectorAll('.mob-link').forEach(link => {
      link.addEventListener('click', () => mobileMenu.classList.remove('open'));
    });
  }

  // ─── ACTIVE NAV LINK ON SCROLL ───
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link[data-section]');
  const observerOpts = { threshold: 0.3, rootMargin: '-70px 0px 0px 0px' };
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(l => l.classList.remove('active'));
        const active = document.querySelector(`.nav-link[data-section="${entry.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, observerOpts);
  sections.forEach(s => sectionObserver.observe(s));

  // ─── REVEAL ANIMATIONS ───
  const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const delay = entry.target.style.animationDelay || '0s';
        const ms = parseFloat(delay) * 1000;
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, ms);
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });
  revealEls.forEach(el => revealObs.observe(el));

  // ─── SKILL BAR ANIMATION ───
  const skillFills = document.querySelectorAll('.skill-fill');
  const skillObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = parseInt(entry.target.dataset.width || 0);
        entry.target.style.width = target + '%';
        skillObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  skillFills.forEach(el => skillObs.observe(el));

  // ─── CONTACT FORM (AJAX) ───
  const form = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');
  if (form) {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      // Clear errors
      ['name','email','subject','message'].forEach(f => {
        const el = document.getElementById(f + 'Error');
        if (el) el.textContent = '';
        const input = document.getElementById(f);
        if (input) input.style.borderColor = '';
      });

      const btn = document.getElementById('submitBtn');
      btn.classList.add('loading');
      btn.disabled = true;

      const formData = new FormData(form);

      try {
        const res = await fetch('/contact/submit/', {
          method: 'POST',
          headers: { 'X-CSRFToken': getCookie('csrftoken') },
          body: formData,
        });
        const data = await res.json();

        if (data.success) {
          form.style.display = 'none';
          formSuccess.classList.add('show');
          setTimeout(() => {
            form.reset();
            form.style.display = 'flex';
            formSuccess.classList.remove('show');
          }, 5000);
        } else if (data.errors) {
          Object.entries(data.errors).forEach(([field, msg]) => {
            const errEl = document.getElementById(field + 'Error');
            if (errEl) errEl.textContent = msg;
            const input = document.getElementById(field);
            if (input) input.style.borderColor = '#e05a5a';
          });
        }
      } catch (err) {
        console.error('Form error:', err);
      } finally {
        btn.classList.remove('loading');
        btn.disabled = false;
      }
    });
  }

  // ─── CSRF TOKEN HELPER ───
  function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
      document.cookie.split(';').forEach(cookie => {
        const trimmed = cookie.trim();
        if (trimmed.startsWith(name + '=')) {
          cookieValue = decodeURIComponent(trimmed.slice(name.length + 1));
        }
      });
    }
    return cookieValue;
  }

  // ─── PARALLAX HERO BG TEXT ───
  const bgText = document.querySelector('.hero-bg-text');
  if (bgText) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY * 0.3;
      bgText.style.transform = `translate(-50%, calc(-50% + ${y}px))`;
    });
  }

  // ─── CERT IMAGE LIGHTBOX ───
  document.querySelectorAll('.cert-img-wrap').forEach(wrap => {
    wrap.addEventListener('click', () => {
      const img = wrap.querySelector('.cert-img');
      if (!img) return;
      const lb = document.createElement('div');
      lb.style.cssText = `
        position:fixed;inset:0;z-index:9999;
        background:rgba(0,0,0,0.92);
        display:flex;align-items:center;justify-content:center;
        cursor:zoom-out;
        animation: fadeIn 0.3s ease;
      `;
      const style = document.createElement('style');
      style.textContent = '@keyframes fadeIn{from{opacity:0}to{opacity:1}}';
      document.head.appendChild(style);
      const imgClone = document.createElement('img');
      imgClone.src = img.src;
      imgClone.style.cssText = 'max-width:90vw;max-height:90vh;object-fit:contain;border:2px solid rgba(200,169,106,0.5)';
      lb.appendChild(imgClone);
      lb.addEventListener('click', () => {
        lb.remove(); style.remove();
      });
      document.body.appendChild(lb);
    });
  });

  // ─── STAGGER HERO ON LOAD ───
  const heroEls = document.querySelectorAll('#hero .reveal-up, #hero .reveal-right');
  heroEls.forEach((el, i) => {
    setTimeout(() => el.classList.add('visible'), 200 + i * 150);
  });

});
