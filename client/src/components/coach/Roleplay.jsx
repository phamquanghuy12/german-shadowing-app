import { useState, useRef, useEffect } from 'react';
import { getUserGeminiKey } from '../../utils/userStorage';
import { useSpeech } from '../adventure/gameKit';
import Voice from './Voice';

const scenes = [
  [
    'Siêu thị',
    'Guten Tag! Brauchen Sie eine Tüte?',
    'Möchten Sie mit Karte oder bar bezahlen?',
    'Brauchen Sie den Kassenbon?',
    'Ich möchte bitte mit Karte bezahlen.',
  ],
  [
    'Thuê nhà',
    'Wann möchten Sie einziehen?',
    'Wie viele Personen ziehen ein?',
    'Wann können Sie die Wohnung besichtigen?',
    'Ich würde die Wohnung gern am Montag besichtigen.',
  ],
  [
    'Phòng khám',
    'Praxis Weber, wie kann ich Ihnen helfen?',
    'Waren Sie schon einmal bei uns?',
    'Passt Ihnen morgen um neun Uhr?',
    'Ich möchte einen Termin vereinbaren.',
  ],
  [
    'Phỏng vấn',
    'Erzählen Sie mir etwas über sich.',
    'Warum möchten Sie hier arbeiten?',
    'Welche Erfahrungen bringen Sie mit?',
    'Ich arbeite gern im Team.',
  ],
  [
    'Bürgeramt',
    'Für welchen Service haben Sie einen Termin?',
    'Haben Sie Ihren Ausweis dabei?',
    'Wann sind Sie umgezogen?',
    'Ich möchte meinen Wohnsitz anmelden.',
  ],
  [
    'Điện thoại',
    'Firma Berg, wen möchten Sie sprechen?',
    'Worum geht es bitte?',
    'Dürfen wir Sie später zurückrufen?',
    'Könnten Sie mich mit Frau Koch verbinden?',
  ],
  [
    'Đồng nghiệp',
    'Hast du kurz Zeit für unser Projekt?',
    'Welche Aufgabe möchtest du übernehmen?',
    'Wann wollen wir uns wieder treffen?',
    'Ich kann die Präsentation vorbereiten.',
  ],
];

export default function Roleplay({ username }) {
  const [scene, choose] = useState(0);
  const [level, setLevel] = useState('A2');
  const [key, setKey] = useState(() => getUserGeminiKey(username) || '');
  const [history, setHistory] = useState([]);
  const [answer, setAnswer] = useState('');
  const [busy, setBusy] = useState(false);
  const [summary, setSummary] = useState('');
  const [demo, setDemo] = useState(false);
  const [notice, setNotice] = useState('');
  const request = useRef(null);
  const bottom = useRef(null);
  const { speak, stop } = useSpeech();
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: 'nearest' });
  }, [history, busy, summary]);
  const selected = scenes[scene];
  function play(line) {
    const failed = () => setNotice('Trình duyệt chưa phát được giọng Đức.');
    if (!speak(line, { onError: failed })) failed();
  }
  async function send(end) {
    if (busy || (!end && !answer.trim())) return;
    stop();
    setBusy(true);
    setNotice('');
    const lines = end ? history : [...history, answer.trim()];
    setHistory(lines);
    setAnswer('');
    const controller = new AbortController();
    request.current = controller;
    let reply;
    if (!demo) {
      const timeout = setTimeout(() => controller.abort(), 30000);
      try {
        const result = await fetch('/api/ai/roleplay', {
          method: 'POST',
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            ...(key.trim() ? { 'x-gemini-api-key': key.trim() } : {}),
          },
          body: JSON.stringify({ scenario: scene, level, history: lines, end }),
        });
        if (!result.ok) throw new Error();
        reply = (await result.json()).reply;
        if (!reply) throw new Error();
      } catch {
        setDemo(true);
        setNotice('Không kết nối được Gemini. Đang dùng kịch bản mẫu.');
      } finally {
        clearTimeout(timeout);
      }
    }
    if (end) {
      const mine = lines.filter((_, i) => i % 2);
      setSummary(
        reply ||
          'Bạn đã nói ' +
            mine.length +
            ' lượt, tổng cộng ' +
            mine.join(' ').split(/\s+/).length +
            ' từ. Thử nói lại bằng câu đầy đủ và so sánh với mẫu sau.\n' +
            selected[4],
      );
    } else {
      const line =
        reply ||
        (/\?\s*$/.test(answer)
          ? 'Können Sie Ihre Frage bitte anders formulieren?'
          : (lines.length <= 4 && selected[1 + lines.length / 2]) || 'Vielen Dank. Haben Sie noch Fragen?');
      setHistory([...lines, line]);
      play(line);
    }
    setBusy(false);
  }
  return (
    <section className="bg-paper-hi border border-rule rounded-card p-5 space-y-4">
      {!history.length ? (
        <>
          <h2 className="font-bold text-xl">Bạn muốn tập nói ở đâu?</h2>
          <div className="flex gap-2 flex-wrap">
            {scenes.map(([name], i) => (
              <button
                key={name}
                className={'studio-btn ' + (i === scene ? 'studio-btn-primary' : '')}
                aria-pressed={scene === i}
                onClick={() => choose(i)}
              >
                {name}
              </button>
            ))}
          </div>
          <label>
            Trình độ Gemini{' '}
            <select className="rounded-lg p-2 bg-paper" value={level} onChange={(e) => setLevel(e.target.value)}>
              {['A1', 'A2', 'B1', 'B2'].map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </label>
          <p className="text-sm text-muted">
            Chế độ AI gửi nội dung hội thoại đến Gemini qua máy chủ. Hãy dùng thông tin giả định. Micro dùng nhận
            diện giọng nói của trình duyệt.
          </p>
          <input
            type="password"
            className="studio-input w-full"
            placeholder="Khóa Gemini nếu máy chủ chưa có"
            value={key}
            onChange={(e) => setKey(e.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            {['Bắt đầu với AI', 'Tập theo kịch bản'].map((label, i) => (
              <button
                key={label}
                className={'studio-btn ' + (!i ? 'studio-btn-primary' : '')}
                onClick={() => {
                  setDemo(!!i);
                  setHistory([selected[1]]);
                  play(selected[1]);
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="flex justify-between items-center">
            <b>
              {selected[0]} · {demo ? 'Kịch bản mẫu' : 'Gemini ' + level}
            </b>
            <button
              className="studio-btn"
              disabled={busy}
              onClick={() => {
                stop();
                setHistory([]);
                setSummary('');
                setNotice('');
                setAnswer('');
              }}
            >
              Đổi tình huống
            </button>
          </div>
          <div className="space-y-3 max-h-80 overflow-auto" aria-live="polite">
            {history.map((line, i) => (
              <div
                key={i}
                className={
                  'rounded-xl p-3 max-w-[85%] break-words ' + (i % 2 ? 'ml-auto bg-accent-soft' : 'bg-paper-2')
                }
              >
                {line}{' '}
                {i % 2 === 0 && (
                  <button className="text-accent text-sm" onClick={() => play(line)}>
                    Nghe lại
                  </button>
                )}
              </div>
            ))}
            {busy && <p>Đang phản hồi…</p>}
            <div ref={bottom} />
          </div>
          {notice && <p role="status">{notice}</p>}
          {summary ? (
            <div className="whitespace-pre-wrap">
              <h3 className="font-bold">{demo ? 'Tự đánh giá' : 'Nhận xét của Gemini'}</h3>
              {summary}
            </div>
          ) : (
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                send(false);
              }}
            >
              {!busy && history.length < 25 && (
                <>
                  <Voice onText={setAnswer} />
                  <input
                    className="studio-input w-full"
                    maxLength={600}
                    placeholder="Trả lời bằng tiếng Đức"
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                  />
                  <button
                    className="studio-btn studio-btn-primary"
                    disabled={!answer.trim() || answer.length > 600}
                  >
                    Gửi
                  </button>
                </>
              )}
              <button
                className="studio-btn"
                type="button"
                disabled={busy || history.length < 3}
                onClick={() => send(true)}
              >
                Kết thúc và xem nhận xét
              </button>
            </form>
          )}
        </>
      )}
    </section>
  );
}
