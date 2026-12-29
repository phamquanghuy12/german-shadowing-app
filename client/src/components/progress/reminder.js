import { useEffect } from 'react';
import { getLocalDateString } from '../../utils/timeFormat.js';
import { readCoach, saveCoach } from '../../utils/coaching.js';

export function useReminder(username) {
  useEffect(() => {
    function check() {
      const now = new Date(),
        today = getLocalDateString(now);
      if (
        !username ||
        !('Notification' in window) ||
        Notification.permission !== 'granted' ||
        readCoach(username, 'alarm', '') !== now.toTimeString().slice(0, 5) ||
        readCoach(username, 'notified', null) === today
      )
        return;
      saveCoach(username, 'notified', today);
      const title = 'Zeit für Deutsch!',
        opts = {
          body: 'Đến giờ luyện tiếng Đức. Tiếp tục kế hoạch hôm nay nhé!',
          icon: '/app-192.png',
          tag: 'study',
        };
      try {
        if (navigator.serviceWorker?.controller)
          navigator.serviceWorker.ready.then((reg) => reg.showNotification(title, opts)).catch(() => {});
        else new Notification(title, opts);
      } catch {}
    }
    check();
    const interval = setInterval(check, 20000);
    return () => clearInterval(interval);
  }, [username]);
}
export function calendar(time) {
  const now = new Date(),
    d = new Date(now);
  const [h, m] = time.split(':');
  d.setHours(+h, +m, 0, 0);
  if (d <= now) d.setDate(d.getDate() + 1);
  const when = getLocalDateString(d).replaceAll('-', '') + 'T' + h + m + '00';
  const stamp = now
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d+Z/, 'Z');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PolyGlot//Deutsch//VI',
    'BEGIN:VEVENT',
    'UID:deutsch-' + stamp + '@polyglot',
    'DTSTAMP:' + stamp,
    'DTSTART:' + when,
    'DURATION:PT15M',
    'RRULE:FREQ=DAILY',
    'SUMMARY:Luyện tiếng Đức',
    'BEGIN:VALARM',
    'TRIGGER:PT0M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Zeit für Deutsch!',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ];
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(lines.join('\r\n'));
}
