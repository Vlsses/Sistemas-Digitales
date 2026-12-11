/* ==========================================================================
   Sistemas Digitales — Interactividad, Filtros Táctiles y Cotizador WhatsApp
   ========================================================================== */

// 1. Control de Modo Claro / Oscuro OLED
const themeToggle = document.getElementById('themeToggle');
const htmlEl = document.documentElement;

if (
  localStorage.getItem('sd_theme') === 'dark' ||
  (!localStorage.getItem('sd_theme') && window.matchMedia('(prefers-color-scheme: dark)').matches)
) {
  htmlEl.classList.add('dark');
}

themeToggle.addEventListener('click', () => {
  htmlEl.classList.toggle('dark');
  localStorage.setItem('sd_theme', htmlEl.classList.contains('dark') ? 'dark' : 'light');
});

// 2. Lógica del iOS Segmented Control
const segmentBtns = document.querySelectorAll('.segment-btn');
const segmentPill = document.getElementById('segmentPill');
const serviceCards = document.querySelectorAll('#servicesGrid article');
let activeSegmentBtn = segmentBtns[0];

function updatePill(activeBtn, shouldScroll = false) {
  if (!activeBtn || !segmentPill) return;
  activeSegmentBtn = activeBtn;

  segmentPill.style.width = `${activeBtn.offsetWidth}px`;
  segmentPill.style.transform = `translateX(${activeBtn.offsetLeft - 4}px)`;

  segmentBtns.forEach((btn) => {
    btn.classList.remove('text-[#1D1D1F]', 'dark:text-white');
    btn.classList.add('text-[#6E6E73]', 'dark:text-[#98989D]');
  });

  activeBtn.classList.remove('text-[#6E6E73]', 'dark:text-[#98989D]');
  activeBtn.classList.add('text-[#1D1D1F]', 'dark:text-white');

  if (shouldScroll) {
    activeBtn.scrollIntoView({ behavior: 'auto', inline: 'center', block: 'nearest' });
  }
}

window.addEventListener('load', () => {
  if (segmentBtns.length > 0) updatePill(segmentBtns[0], false);
});

window.addEventListener('resize', () => {
  if (activeSegmentBtn) updatePill(activeSegmentBtn, false);
});

segmentBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    updatePill(btn, true);
    const filter = btn.dataset.filter;

    serviceCards.forEach((card) => {
      const categories = card.dataset.category || '';
      if (filter === 'all' || categories.includes(filter)) {
        card.style.display = '';
      } else {
        card.style.display = 'none';
      }
    });
  });
});

// 3. Pre-seleccionar servicio en el formulario desde las tarjetas
function selectService(serviceName) {
  const select = document.getElementById('serviceSelect');
  const contactSection = document.getElementById('contacto');
  if (select) select.value = serviceName;
  if (contactSection) contactSection.scrollIntoView({ behavior: 'auto' });
  showToast(`Seleccionado: ${serviceName}`);
}

// 4. Notificación flotante estilo Dynamic Island
let toastTimeout;
function showToast(message) {
  const toast = document.getElementById('iosToast');
  const toastMsg = document.getElementById('toastMessage');
  if (!toast || !toastMsg) return;

  toastMsg.textContent = message;
  toast.classList.remove('opacity-0', 'translate-y-4', 'pointer-events-none');

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-4', 'pointer-events-none');
  }, 3000);
}

// 5. Copiar dirección al portapapeles
function copyAddress() {
  const address = 'Olivo #500, Colonia Los Sauces, Tepic, Nayarit';
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(address).then(() => {
      showToast('Dirección copiada: Olivo #500');
    });
  } else {
    showToast('Olivo #500, Col. Los Sauces, Tepic');
  }
}

// 6. Envío de formulario directo a WhatsApp
const quoteForm = document.getElementById('quoteForm');
if (quoteForm) {
  quoteForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('clientName').value.trim();
    const service = document.getElementById('serviceSelect').value;
    const details = document.getElementById('clientDetails').value.trim();

    let msg = `Hola Octavio, soy *${name}*. Me gustaría solicitar una cotización en *Sistemas Digitales* para:\n\n• *Servicio:* ${service}`;
    if (details) {
      msg += `\n• *Detalles:* ${details}`;
    }

    const whatsappUrl = `https://wa.me/523112600571?text=${encodeURIComponent(msg)}`;
    window.open(whatsappUrl, '_blank', 'noopener');
  });
}

// 7. Ocultar indicador derecho al llegar al final del scroll horizontal
const scrollTrack = document.getElementById('scrollTrack');
const scrollRightCue = document.getElementById('scrollRightCue');

function syncScrollCue() {
  if (!scrollTrack || !scrollRightCue) return;
  const remaining = scrollTrack.scrollWidth - scrollTrack.clientWidth - scrollTrack.scrollLeft;
  scrollRightCue.style.opacity = remaining <= 8 ? '0' : '1';
}

if (scrollTrack) {
  scrollTrack.addEventListener('scroll', syncScrollCue, { passive: true });
  window.addEventListener('load', syncScrollCue);
  window.addEventListener('resize', syncScrollCue);
}