import { readCoach, saveCoach, logScore } from '../../utils/coaching.js';
import { getMistakes } from '../../utils/mistakes.js';

export const categories = {
  case: 'Akkusativ / Dativ',
  negative: 'Phủ định',
  gender: 'Giống danh từ',
  verb: 'Chia động từ',
  order: 'Trật tự từ',
  prep: 'Giới từ',
  perfect: 'Perfekt',
  spelling: 'Chính tả và từ khác',
};
export const transforms = [
  [
    'Ich kaufe ein Auto.',
    'Ich habe ein Auto gekauft.',
    'Ich kaufe kein Auto.',
    'Kaufst du ein Auto?',
    'weil ich ein Auto kaufe',
    'Ich würde ein Auto kaufen.',
  ],
  [
    'Ich lese ein Buch.',
    'Ich habe ein Buch gelesen.',
    'Ich lese kein Buch.',
    'Liest du ein Buch?',
    'weil ich ein Buch lese',
    'Ich würde ein Buch lesen.',
  ],
  [
    'Ich esse eine Pizza.',
    'Ich habe eine Pizza gegessen.',
    'Ich esse keine Pizza.',
    'Isst du eine Pizza?',
    'weil ich eine Pizza esse',
    'Ich würde eine Pizza essen.',
  ],
  [
    'Ich nehme den Bus.',
    'Ich habe den Bus genommen.',
    'Ich nehme den Bus nicht.',
    'Nimmst du den Bus?',
    'weil ich den Bus nehme',
    'Ich würde den Bus nehmen.',
  ],
  [
    'Ich gehe heute ins Kino.',
    'Ich bin heute ins Kino gegangen.',
    'Ich gehe heute nicht ins Kino.',
    'Gehst du heute ins Kino?',
    'weil ich heute ins Kino gehe',
    'Ich würde heute ins Kino gehen.',
  ],
];
export const instructions = [
  '',
  'Perfekt',
  'Phủ định',
  'Hỏi người đối diện với du',
  'Mệnh đề với weil',
  'Konjunktiv II với würde',
];
export const kinds = ['', 'perfect', 'negative', 'verb', 'order', 'order'];
export const drills = {
  negative: [
    ['Ich habe ___ Zeit.', 'keine', 'kein', 'keinen'],
    ['Sie kommt heute ___.', 'nicht', 'kein', 'keine'],
    ['Er hat ___ Hund.', 'keinen', 'keine', 'kein'],
    ['Wir trinken ___ Bier.', 'kein', 'keinen', 'keine'],
  ],
  case: [
    ['Ich helfe ___ Mann.', 'dem', 'den', 'der'],
    ['Sie sieht ___ Hund.', 'den', 'dem', 'der'],
    ['Wir danken ___ Kindern.', 'den', 'die', 'das'],
    ['Ich gebe ___ Frau das Buch.', 'der', 'die', 'den'],
    ['Er fragt ___ Lehrer.', 'den', 'dem', 'der'],
  ],
  verb: [
    ['Du ___ schnell. (laufen)', 'läufst', 'lauft', 'laufst'],
    ['Er ___ gern. (lesen)', 'liest', 'lest', 'lesen'],
    ['Ihr ___ müde. (sein)', 'seid', 'sind', 'bist'],
    ['Du ___ Brot. (essen)', 'isst', 'esst', 'essen'],
    ['Er ___ heute. (fahren)', 'fährt', 'fahrt', 'fährst'],
  ],
  prep: [
    ['Ich warte ___ dich.', 'auf', 'mit', 'bei'],
    ['Wir fahren ___ dem Bus.', 'mit', 'um', 'durch'],
    ['Sie kommt ___ Berlin. (quê quán)', 'aus', 'nach', 'zu'],
    ['Ich interessiere mich ___ Musik.', 'für', 'von', 'bei'],
    ['Er denkt ___ seine Familie.', 'an', 'mit', 'bei'],
  ],
  order: [
    ['Heute · Berlin · nach · fahre · ich', 'Heute fahre ich nach Berlin.'],
    ['weil · habe · Zeit · ich', 'weil ich Zeit habe'],
    ['Morgen · wir · arbeiten', 'Morgen arbeiten wir.'],
    ['dass · kommt · sie · heute', 'dass sie heute kommt'],
    ['Am Abend · an · ruft · er · mich', 'Am Abend ruft er mich an.'],
  ],
  perfect: [
    ['Ich ___ gefahren.', 'bin', 'habe', 'hatte'],
    ['Wir haben Pizza ___. (essen)', 'gegessen', 'geesst', 'essen'],
    ['Er ___ angekommen.', 'ist', 'hat', 'wird'],
  ],
  spelling: [
    ['Tạm biệt · Auf ___!', 'Wiedersehen', 'Widersehen', 'Wiedersähen'],
    ['Cảm ơn · Vielen ___!', 'Dank', 'Dänk', 'Danck'],
    ['Hẹn ngày mai · Bis ___!', 'morgen', 'mörgen', 'mogen'],
  ],
  numbers: [
    ['siebzehn', '17', '70', '16'],
    ['zweiundvierzig', '42', '24', '52'],
    ['halb acht morgens', '07:30', '08:30', '08:15'],
    ['drei Euro fünfzig', '3,50 €', '3,15 €', '5,30 €'],
    ['der dritte Oktober', '03.10', '10.03', '13.10'],
    ['viertel nach neun morgens', '09:15', '08:45', '09:45'],
  ],
};
export const clean = (s) =>
  s
    .toLowerCase()
    .replace(/[.,!?…]/g, '')
    .trim()
    .replace(/\s+/g, ' ');
export function record(user, category, prompt, ok) {
  if (!Object.hasOwn(categories, category)) return;
  const list = readCoach(user, 'practice', []);
  saveCoach(
    user,
    'practice',
    [{ category, prompt: prompt.slice(0, 160), ok, time: Date.now() }, ...list].slice(0, 500),
  );
  logScore(user, category === 'gender' ? 'gender' : 'grammar', ok ? 100 : 0);
}
export function bank(user) {
  const list = readCoach(user, 'practice', []);
  const labels = readCoach(user, 'labels', {});
  const old = getMistakes(user)
    .filter((m) => !m.resolved && m.language === 'de')
    .map((m) => {
      const words = clean(m.expected).split(' '),
        typed = clean(m.answer).split(' ');
      const diff = words.find((w, i) => typed[i] !== w);
      const guess = /^(nicht|kein|keine|keinen)$/.test(diff)
        ? 'negative'
        : words.length === typed.length && words.slice().sort().join() === typed.slice().sort().join()
          ? 'order'
          : /^(dem|den|einem|einen)$/.test(diff)
            ? 'case'
            : /^(der|die|das|ein|eine)$/.test(diff)
              ? 'gender'
              : /^(mit|zu|an|auf|in|bei|für|aus|nach)$/.test(diff)
                ? 'prep'
                : /^ge.+(t|en)$/.test(diff)
                  ? 'perfect'
                  : 'spelling';
      return { ...m, category: labels[m.id] || guess };
    });
  return Object.entries(categories)
    .map(([id, label]) => {
      const rows = list.filter((r) => r.category === id),
        history = old.filter((m) => m.category === id);
      const count = rows.filter((r) => !r.ok).length + history.reduce((a, m) => a + m.wrongCount, 0);
      return { id, label, count, history, rows, priority: count / (1 + rows.slice(0, 5).filter((r) => r.ok).length) };
    })
    .sort((a, b) => b.priority - a.priority);
}
