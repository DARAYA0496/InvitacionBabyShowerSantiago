export function downloadCalendarFile(config) {
  const start = new Date(config.eventDateISO);
  const end = new Date(start.getTime() + config.eventDurationHours * 60 * 60 * 1000);

  const fmt = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Baby Shower Rey Leon//ES',
    'BEGIN:VEVENT',
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:Baby Shower de ${config.babyName}`,
    `DESCRIPTION:Acompáñanos a celebrar la llegada de ${config.babyName} (${config.parentsName}).`,
    `LOCATION:${config.venueName} - ${config.venueAddress}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Baby-Shower-${config.babyName}.ics`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
