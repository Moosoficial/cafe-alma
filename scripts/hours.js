export function getShopStatus() {
  const now          = new Date();
  const day          = now.getDay();
  const totalMinutes = now.getHours() * 60 + now.getMinutes();

  // Horarios en minutos desde medianoche
  const schedule = {
    0: { open: 8  * 60, close: 15 * 60 }, // Domingo
    1: { open: 7  * 60, close: 21 * 60 }, // Lunes
    2: { open: 7  * 60, close: 21 * 60 }, // Martes
    3: { open: 7  * 60, close: 21 * 60 }, // Miércoles
    4: { open: 7  * 60, close: 21 * 60 }, // Jueves
    5: { open: 7  * 60, close: 21 * 60 }, // Viernes
    6: { open: 7  * 60, close: 21 * 60 }, // Sábado
  };

  const today  = schedule[day];
  const isOpen = totalMinutes >= today.open && totalMinutes < today.close;

  return {
    isOpen,
    label:       isOpen ? 'ABIERTO' : 'CERRADO',
    statusClass: isOpen ? 'is-open' : 'is-closed',
    openTime:    formatTime(today.open),
    closeTime:   formatTime(today.close),
  };
}

function formatTime(totalMinutes) {
  const h      = Math.floor(totalMinutes / 60);
  const m      = totalMinutes % 60;
  const period = h >= 12 ? 'pm' : 'am';
  const hDisp  = h > 12 ? h - 12 : (h === 0 ? 12 : h);
  return `${hDisp}:${String(m).padStart(2, '0')} ${period}`;
}
