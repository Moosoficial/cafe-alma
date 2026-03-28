import { getShopStatus } from './hours.js';

const STATE = {
  IDLE:    'idle',
  OPENING: 'opening',
  DONE:    'done',
};

let currentState = STATE.IDLE;

export function initEntrance() {
  const overlay   = document.getElementById('entrance-overlay');
  const doorPanel = document.querySelector('.door-panel');
  const signEl    = document.querySelector('.door-sign');
  const enterBtn  = document.getElementById('enter-btn');
  const mainSite  = document.getElementById('main-site');

  // Aplicar estado ABIERTO / CERRADO al cargar
  const status = getShopStatus();
  signEl.textContent = status.label;
  signEl.classList.add(status.statusClass);

  // Agregar sub-texto con horario de hoy
  const hoursHint = document.createElement('span');
  hoursHint.className = 'door-sign-hours';
  hoursHint.textContent = `${status.openTime} – ${status.closeTime}`;
  signEl.appendChild(hoursHint);

  // Actualizar el status badge dentro del sitio
  const siteBadges = document.querySelectorAll('.status-badge');
  siteBadges.forEach(badge => {
    badge.classList.add(status.statusClass);
    badge.textContent = status.label;
  });

  // Click en "Entrar"
  enterBtn.addEventListener('click', openDoor);

  // También permitir tecla Enter o Space para accesibilidad
  enterBtn.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') openDoor();
  });

  function openDoor() {
    if (currentState !== STATE.IDLE) return;
    currentState = STATE.OPENING;
    enterBtn.disabled = true;

    // 1. Girar la puerta
    doorPanel.classList.add('is-open');

    // 2. Revelar el sitio mientras la puerta se abre (~1s)
    setTimeout(() => {
      mainSite.classList.add('is-visible');
    }, 900);

    // 3. Fade del overlay (el CSS transition-delay lo maneja)
    overlay.classList.add('fade-out');

    // 4. Tras el fade, quitar el overlay del flujo
    // Fallback por si transitionend no dispara (ej: prefers-reduced-motion)
    const fallback = setTimeout(cleanupOverlay, 2200);

    overlay.addEventListener('transitionend', function handler(e) {
      if (e.propertyName !== 'opacity') return;
      clearTimeout(fallback);
      cleanupOverlay();
      overlay.removeEventListener('transitionend', handler);
    });
  }

  function cleanupOverlay() {
    if (currentState === STATE.DONE) return;
    currentState = STATE.DONE;
    overlay.style.display = 'none';
    document.body.style.overflow = '';
    // Foco al primer heading para accesibilidad
    const firstHeading = mainSite.querySelector('h1, h2');
    firstHeading?.focus();
  }
}

// Inicializar en DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
  document.body.style.overflow = 'hidden';
  initEntrance();

  // Intersection Observer para animaciones de scroll
  const observer = new IntersectionObserver(
    entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    }),
    { threshold: 0.12 }
  );

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
});
