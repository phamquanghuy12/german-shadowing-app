import { useState, useEffect, useRef } from 'react';
import { missions } from './life';
import { shuffle, useSpeech } from '../adventure/gameKit';
import { Listen } from './shared';
import { saveCoach, readCoach } from '../../utils/coaching';
import { getMistakes } from '../../utils/mistakes';
import { cities } from '../adventure/cities';

export function Life({ username, award }) {
  const [id, pick] = useState(null);
  const [history, set] = useState(() => readCoach(username, 'life', {}));
  const [answers, answer] = useState([]);
  function choose(i) {
    pick(i);
    answer([]);
  }
  if (id === null)
    return (
      <>
        <p>
          Chọn câu trả lời phù hợp với mục tiêu. Mỗi nhiệm vụ có ba lượt. Tình huống và thông tin đều là giả định.
        </p>
        <div className="lab-list">
          {missions.map(([level, title, goal], i) => (
            <button key={title} className="lab-step" onClick={() => choose(i)}>
              <span className="lab-icon">{level}</span>
              <span className="flex-1 text-left">
                {title}
                <small className="block text-muted">{goal}</small>
              </span>
              {history[i] !== undefined ? history[i] + '/3' : '→'}
            </button>
          ))}
        </div>
      </>
    );
  const [level, title, goal, lines] = missions[id];
  const index = answers.length;
  const score = answers.filter(Boolean).length;
  return (
    <>
      <button onClick={() => choose(null)}>← Tất cả nhiệm vụ</button>
      <h2>
        {level} · {title}
      </h2>
      <p>{goal}</p>
      {index < lines.length ? (
        <Exchange
          key={id + '-' + index}
          row={lines[index]}
          index={index}
          submit={(ok) => {
            const next = [...answers, ok];
            answer(next);
            award({ type: 'answer', correct: ok });
            if (next.length === lines.length) {
              const result = { ...history, [id]: Math.max(history[id] || 0, next.filter(Boolean).length) };
              set(result);
              saveCoach(username, 'life', result);
            }
          }}
        />
      ) : (
        <div className="lab-note">
          <h2>
            {score === 3 ? 'Đã đạt mục tiêu' : 'Còn bước cần luyện'} · {score}/3
          </h2>
          {lines.map(([q, a], i) => (
            <div key={i}>
              <p>
                {answers[i] ? '✓' : '↻'} {q}
              </p>
              <strong>{a}</strong> <Listen text={a} />
            </div>
          ))}
          <button onClick={() => choose(id)}>Thử lại</button>
          <button className="primary" onClick={() => choose((id + 1) % missions.length)}>
            Nhiệm vụ tiếp theo
          </button>
        </div>
      )}
    </>
  );
}
function Exchange({ row, index, submit }) {
  const [question, right, wrong, hint] = row;
  const [options] = useState(() => shuffle([right, wrong]));
  const [choice, set] = useState(null);
  return (
    <div className="lab-box">
      <strong>{index === 1 ? 'Tình huống phát sinh' : 'Lượt ' + (index + 1) + ' / 3'}</strong>
      <h2 lang="de">{question}</h2>
      <Listen text={question} />
      {options.map((line) => (
        <button key={line} disabled={!!choice} aria-pressed={choice === line} onClick={() => set(line)}>
          {line}
        </button>
      ))}
      {choice && (
        <div className="lab-note">
          <b>{choice === right ? 'Phù hợp mục tiêu' : 'Chưa đạt mục tiêu'}</b>
          <p>{hint}</p>
          <p>{right}</p>
          <Listen text={right} />
          <button className="primary" onClick={() => submit(choice === right)}>
            {index === 2 ? 'Xem kết quả' : 'Tiếp tục'}
          </button>
        </div>
      )}
    </div>
  );
}

const episode = [
  'Willkommen bei Ein Tag in Leipzig. Heute geht es um kleine Entscheidungen auf dem Weg zur Arbeit.',
  'Es ist kurz vor acht. Nora öffnet das Fenster und hört den Regen.',
  'Eigentlich wollte sie mit dem Fahrrad fahren. Jetzt muss sie sich etwas anderes überlegen.',
  'An der Haltestelle steht schon eine lange Schlange. Die nächste Straßenbahn kommt erst in zwanzig Minuten.',
  'Was würdest du an ihrer Stelle tun?',
  'Nora ruft ihre Kollegin an und schlägt vor, das erste Gespräch am Telefon zu führen.',
  'Während die beiden sprechen, hört der Regen auf. Nora geht durch den Park zum Büro.',
  'Am Ende ist sie sogar früher da als die Straßenbahn.',
  'Und du? Erzähl jetzt in drei Sätzen, wie du heute zur Arbeit oder zur Schule gekommen bist.',
];
const library = cities.flatMap((c) => c.items.map((i) => i.sentence));
export function Immersion({ username, savedWords }) {
  const [saved] = useState(() => [
    ...new Set(
      [
        ...getMistakes(username)
          .filter((m) => m.language === 'de')
          .map((m) => m.expected),
        ...savedWords.filter((w) => w.language === 'de').map((w) => w.context),
      ].filter(Boolean),
    ),
  ]);
  const [source, select] = useState('A1');
  const [index, set] = useState(0);
  const [rate, speed] = useState(0.9);
  const [playing, play] = useState(false);
  const [blind, hide] = useState(false);
  const [repeat, loop] = useState(false);
  const [error, warn] = useState(false);
  const { speak, stop } = useSpeech();
  const version = useRef(0);
  const [cycle, restart] = useState(0);
  const [walking, walk] = useState(false);
  const panel = useRef(null);
  useEffect(() => {
    if (walking) panel.current?.showModal();
    else panel.current?.close();
  }, [walking]);
  const lines =
    source === 'podcast'
      ? episode
      : source === 'saved'
        ? saved
        : source === 'sentences'
          ? library
          : missions.filter((m) => m[0] === source).flatMap((m) => m[3].flatMap((r) => r.slice(0, 2)));
  const current = lines[index];
  useEffect(() => {
    if (!playing || !current) return;
    const id = ++version.current;
    let timer;
    const fail = () => {
      if (version.current === id) {
        warn(true);
        play(false);
      }
    };
    if (
      !speak(current, {
        rate,
        onError: fail,
        onEnd: () => {
          if (version.current !== id) return;
          timer = setTimeout(() => {
            if (index + 1 < lines.length) set(index + 1);
            else if (repeat) {
              set(0);
              if (lines.length === 1) restart((n) => n + 1);
            } else play(false);
          }, 900);
        },
      })
    )
      fail();
    return () => {
      version.current++;
      clearTimeout(timer);
      stop();
    };
  }, [playing, index, rate, current, repeat, lines.length, speak, stop, cycle]);
  const controls = (
    <>
      <div className="lab-line">
        <button onClick={() => set((index + lines.length - 1) % lines.length)}>Zurück</button>
        <button
          className="primary"
          onClick={() => {
            warn(false);
            play(!playing);
          }}
        >
          {playing ? 'Pause' : 'Abspielen'}
        </button>
        <button onClick={() => set((index + 1) % lines.length)}>Weiter</button>
      </div>
      <div className="lab-line">
        <button aria-pressed={blind} onClick={() => hide(!blind)}>
          {blind ? 'Text anzeigen' : 'Nur hören'}
        </button>
        <button aria-pressed={repeat} onClick={() => loop(!repeat)}>
          Wiederholen
        </button>
      </div>
    </>
  );
  return (
    <div lang="de" className="lab-box">
      <h2>Deutsch hören</h2>
      <div className="lab-line">
        <select
          aria-label="Quelle"
          value={source}
          onChange={(e) => {
            play(false);
            select(e.target.value);
            set(0);
            warn(false);
          }}
        >
          {['A1', 'A2', 'B1', 'B2'].map((l) => (
            <option value={l} key={l}>
              Dialoge · {l}
            </option>
          ))}
          <option value="podcast">Kurzpodcast · Ein Tag in Leipzig</option>
          <option value="sentences">Beispielsätze</option>
          <option value="saved" disabled={!saved.length}>
            Meine Sätze ({saved.length})
          </option>
        </select>
        <select aria-label="Tempo" value={rate} onChange={(e) => speed(+e.target.value)}>
          {[0.65, 0.8, 0.9, 1, 1.15].map((n) => (
            <option key={n} value={n}>
              {n}×
            </option>
          ))}
        </select>
      </div>
      <p>
        {index + 1} / {lines.length}
      </p>
      <progress className="w-full accent-accent" value={index + 1} max={lines.length} />
      {!blind && <h2>{current}</h2>}
      {!walking && controls}
      <button onClick={() => walk(true)}>Unterwegs · Vollbild</button>
      <dialog ref={panel} lang="de" className="walk-mode" onClose={() => walk(false)}>
        {walking && (
          <div className="lab-box">
            <button onClick={() => walk(false)}>Vollbild schließen</button>
            <p>
              Deutsch pur · {index + 1} / {lines.length}
            </p>
            {!blind && <h2>{current}</h2>}
            {controls}
            {error && <p role="alert">Keine Stimme verfügbar.</p>}
          </div>
        )}
      </dialog>
      {error && <p role="alert">Keine Stimme verfügbar. Bitte die Sprachausgabe prüfen.</p>}
    </div>
  );
}
