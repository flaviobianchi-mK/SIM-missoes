/**
 * main.js — Simplesmente Missões
 * Nav que encolhe ao rolar · menu mobile · revelação por rolagem ·
 * efeitos de rolagem (hero, citação, banner) · carrossel com cartão central ·
 * contadores · formulário para WhatsApp · modal de doação PIX
 */

'use strict';

const WHATSAPP_NUMBER = '5511969126575';
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


/* ── Nav: estado ao rolar + menu mobile ─────── */
(function initNav() {
  const nav = document.getElementById('site-nav');
  if (!nav) return;

  const burger = nav.querySelector('.site-nav__burger');
  const menu = document.getElementById('site-nav-menu');

  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    menu.hidden = !open;
  };

  burger?.addEventListener('click', () => setOpen(menu.hidden));
  menu?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('click', (e) => {
    if (!menu.hidden && !nav.contains(e.target)) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) setOpen(false);
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 734 && !menu.hidden) setOpen(false);
  });
})();


/* ── Âncoras: compensa a altura da nav ───────── */
(function initAnchors() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top: id === '#inicio' ? 0 : top, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });
})();


/* ── Revelação por rolagem ───────────────────── */
(function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  if (reduceMotion || !('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  els.forEach(el => io.observe(el));
})();


/* ── Efeitos ligados à rolagem ───────────────── */
(function initScrollEffects() {
  if (reduceMotion) {
    document.querySelectorAll('.quote__line').forEach(l => l.style.setProperty('--line-o', 1));
    return;
  }

  const hero = document.querySelector('.hero');
  const stage = document.querySelector('.hero__stage');
  const lines = document.querySelectorAll('.quote__line');
  const banner = document.querySelector('.banner__frame');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let ticking = false;

  function update() {
    ticking = false;
    const vh = window.innerHeight;

    // Hero: cartão recua levemente e o fundo escurece
    if (hero && stage) {
      const p = clamp(window.scrollY / (hero.offsetHeight || vh), 0, 1);
      stage.style.setProperty('--hero-scale', (1 - p * 0.06).toFixed(4));
      stage.style.setProperty('--hero-shift', `${(p * 60).toFixed(1)}px`);
      stage.style.setProperty('--hero-img-scale', (1.04 + p * 0.08).toFixed(4));
      hero.style.setProperty('--hero-shade', (0.55 + p * 0.35).toFixed(3));
    }

    // Citação: cada linha acende quando cruza o meio da tela
    lines.forEach((line, i) => {
      const r = line.getBoundingClientRect();
      const center = r.top + r.height / 2;
      const p = clamp((vh * 0.82 - center) / (vh * 0.3), 0, 1);
      line.style.setProperty('--line-o', (0.16 + p * 0.84).toFixed(3));
      line.style.setProperty('--line-x', `${((1 - p) * (i % 2 ? 24 : -24)).toFixed(1)}px`);
    });

    // Banner: parallax suave da imagem
    if (banner) {
      const r = banner.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const p = (r.top + r.height / 2 - vh / 2) / vh;
        banner.style.setProperty('--banner-shift', `${(p * -40).toFixed(1)}px`);
      }
    }
  }

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();


/* ── Carrossel: faixa infinita + cartão central ─ */
(function initShowcase() {
  const showcase = document.getElementById('showcase');
  if (!showcase) return;

  const track = showcase.querySelector('.showcase__track');
  const screen = document.getElementById('focus-screen');
  const playBtn = document.getElementById('focus-play');
  const thumb = document.getElementById('focus-thumb');
  const photo = document.getElementById('focus-photo');
  const textPanel = document.getElementById('focus-textpanel');
  const kicker = document.getElementById('focus-kicker');
  const text = document.getElementById('focus-text');
  const title = document.getElementById('focus-title');
  const sub = document.getElementById('focus-sub');

  // Duplica os itens para o loop ficar contínuo
  const originals = [...track.children];
  originals.forEach(li => {
    const clone = li.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.querySelector('button')?.setAttribute('tabindex', '-1');
    track.appendChild(clone);
  });

  // Velocidade constante independente da quantidade de itens
  const setSpeed = () => {
    const width = track.scrollWidth / 2;
    track.style.setProperty('--marquee-dur', `${Math.round(width / 40)}s`);
  };
  setSpeed();
  window.addEventListener('resize', setSpeed);

  // Pausa quando o foco do teclado entra na faixa
  showcase.addEventListener('focusin', () => showcase.classList.add('is-paused'));
  showcase.addEventListener('focusout', () => showcase.classList.remove('is-paused'));

  function stopVideo() {
    screen.querySelector('iframe')?.remove();
    playBtn.hidden = false;
  }

  function select(tile) {
    const { type, id } = tile.dataset;
    stopVideo();

    track.querySelectorAll('.tile').forEach(t => {
      const same = type === 'video' ? t.dataset.id === id : t.dataset.title === tile.dataset.title;
      t.classList.toggle('is-selected', same);
    });

    title.textContent = tile.dataset.title;
    sub.textContent = tile.dataset.sub || '';
    photo.hidden = type !== 'photo';

    if (type === 'photo') {
      playBtn.hidden = true;
      textPanel.hidden = true;
      photo.src = tile.dataset.src;
      photo.alt = tile.dataset.alt || tile.dataset.title;
      photo.style.animation = 'none';
      void photo.offsetWidth;
      photo.style.animation = '';
    } else if (type === 'video') {
      textPanel.hidden = true;
      playBtn.hidden = false;
      playBtn.dataset.id = id;
      playBtn.setAttribute('aria-label', `Assistir: ${tile.dataset.title}`);
      // reinicia a animação de entrada da miniatura
      thumb.style.animation = 'none';
      void thumb.offsetWidth;
      thumb.style.animation = '';
      thumb.src = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
    } else {
      playBtn.hidden = true;
      kicker.textContent = tile.dataset.sub || '';
      text.textContent = tile.dataset.text || '';
      textPanel.hidden = false;
      textPanel.style.animation = 'none';
      void textPanel.offsetWidth;
      textPanel.style.animation = '';
    }

    // No mobile o cartão fica acima da faixa: traz ele para a vista
    if (window.innerWidth <= 734) {
      const card = showcase.querySelector('.focus-card');
      const r = card.getBoundingClientRect();
      if (r.top < 70) window.scrollBy({ top: r.top - 90, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  }

  track.addEventListener('click', (e) => {
    const tile = e.target.closest('.tile');
    if (tile) select(tile);
  });

  playBtn.addEventListener('click', () => {
    const id = playBtn.dataset.id;
    if (!id) return;
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
    iframe.title = title.textContent;
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    playBtn.hidden = true;
    screen.appendChild(iframe);
    showcase.classList.add('is-paused');
  });
})();


/* ── Contadores do banner ────────────────────── */
(function initCounters() {
  const nums = document.querySelectorAll('[data-count]');
  if (!nums.length || reduceMotion || !('IntersectionObserver' in window)) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const end = Number(el.dataset.count);
      const start = performance.now();
      const dur = 1400;
      const step = (now) => {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(end * eased);
        if (t < 1) requestAnimationFrame(step);
      };
      el.textContent = '0';
      requestAnimationFrame(step);
      io.unobserve(el);
    });
  }, { threshold: 0.6 });

  nums.forEach(n => io.observe(n));
})();


/* ── Formulário: monta a mensagem e abre o WhatsApp ── */
(function initForm() {
  const form = document.getElementById('support-form');
  if (!form) return;
  const hint = document.getElementById('form-hint');
  const defaultHint = hint.textContent;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    let firstInvalid = null;
    form.querySelectorAll('[required]').forEach(input => {
      const ok = input.type === 'email'
        ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())
        : input.value.trim() !== '';
      input.closest('.field').classList.toggle('is-invalid', !ok);
      if (!ok && !firstInvalid) firstInvalid = input;
    });

    if (firstInvalid) {
      hint.textContent = 'Preencha os campos marcados para continuar.';
      hint.classList.add('is-error');
      firstInvalid.focus();
      return;
    }

    hint.textContent = defaultHint;
    hint.classList.remove('is-error');

    const data = new FormData(form);
    const lines = [
      'Olá, Neno e Liz! Quero apoiar a missão em Beja.',
      '',
      `Nome: ${data.get('nome').trim()}`,
      `Como quero apoiar: ${data.get('forma')}`,
      data.get('igreja').trim() ? `Igreja: ${data.get('igreja').trim()}` : null,
      `E-mail: ${data.get('email').trim()}`,
      `WhatsApp: ${data.get('ddi')} ${data.get('whatsapp').trim()}`,
    ].filter(l => l !== null);

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  });

  form.querySelectorAll('input, select').forEach(input => {
    input.addEventListener('input', () => input.closest('.field')?.classList.remove('is-invalid'));
  });
})();


/* ── Modal de doação PIX ─────────────────────── */
(function initDonationModal() {
  const modal = document.getElementById('donation-modal');
  if (!modal) return;

  const overlay = document.getElementById('donation-modal-overlay');
  const closeBtn = document.getElementById('donation-modal-close');
  const code = document.getElementById('pix-code');
  const copyBtn = document.getElementById('pix-copy');
  const status = document.getElementById('pix-status');
  let lastFocus = null;
  let resetTimer = null;

  const resetCopy = () => {
    clearTimeout(resetTimer);
    copyBtn.textContent = 'Copiar código';
    copyBtn.classList.remove('is-copied');
    status.textContent = '';
  };

  const open = () => {
    lastFocus = document.activeElement;
    resetCopy();
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  };

  const close = () => {
    modal.hidden = true;
    document.body.style.overflow = '';
    lastFocus?.focus();
  };

  async function copyCode() {
    let ok = false;
    try {
      await navigator.clipboard.writeText(code.value);
      ok = true;
    } catch {
      code.select();
      ok = document.execCommand('copy');
    }
    copyBtn.textContent = ok ? 'Copiado' : 'Copiar código';
    copyBtn.classList.toggle('is-copied', ok);
    status.textContent = ok
      ? 'Código PIX copiado. Cole no app do seu banco.'
      : 'Não foi possível copiar. Selecione o código e copie manualmente.';
    clearTimeout(resetTimer);
    resetTimer = setTimeout(resetCopy, 4000);
  }

  document.querySelectorAll('.js-open-donation').forEach(btn => btn.addEventListener('click', (e) => {
    e.preventDefault();
    open();
  }));
  copyBtn.addEventListener('click', copyCode);
  code.addEventListener('focus', () => code.select());
  closeBtn.addEventListener('click', close);
  overlay?.addEventListener('click', close);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) close();
  });
})();


/* ── Ano no rodapé ───────────────────────────── */
(function initYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = String(new Date().getFullYear());
})();
