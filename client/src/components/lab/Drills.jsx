import { useEffect, useState, useRef } from 'react';
import { shuffle, useSpeech } from '../adventure/gameKit';
import { cities } from '../adventure/cities';
import { readCoach, saveCoach, logScore } from '../../utils/coaching';
import { record, bank, clean, drills, categories, transforms, kinds, instructions } from './practice';
import { Listen, useTutor } from './shared';

const pools = {
  ...drills,
  gender: cities.flatMap((c) =>
    c.items.map((i) => [i.word, i.gender, ...['der', 'die', 'das'].filter((g) => g !== i.gender)]),
  ),
};
const names = { ...categories, numbers: 'Số · giờ · ngày · giá' };
function Answer({ row: initial, onGrade, onNext, explanation, rate = 1, audio = false, auto = false }) {
  const [value, set] = useState(''),
    [grade, mark] = useState(null);
  const [row] = useState(initial);
  const [choices] = useState(() => shuffle(row.slice(1)));
  const [prompt, answer] = row;
  const { speak } = useSpeech();
  const [silent, show] = useState(false);
  useEffect(() => {
    if (audio && !speak(prompt, { rate, onError: () => show(true) })) show(true);
  }, [audio, prompt, speak, rate]);
  function check(v) {
    if (!v.trim() || grade !== null) return;
    const normalize = (val) => (audio ? val.toLowerCase().replace(/\s|€/g, '').replace('.', ',') : clean(val));
    const ok = normalize(v) === normalize(answer);
    set(v);
    mark(ok);
    onGrade(ok, v);
  }
  return (
    <div className="lab-box">
      {audio && !silent ? <Listen text={prompt} rate={rate} label="Nghe lại" /> : <h2 lang="de">{prompt}</h2>}
      {choices.length > 1 ? (
        <div className="lab-line">
          {choices.map((v) => (
            <button disabled={grade !== null} key={v} onClick={() => check(v)}>
              {v}
            </button>
          ))}
        </div>
      ) : (
        <form
          className="lab-line"
          onSubmit={(e) => {
            e.preventDefault();
            check(value);
          }}
        >
          <input
            autoComplete="off"
            className="flex-1"
            placeholder="Nhập đáp án"
            value={value}
            disabled={grade !== null}
            onChange={(e) => set(e.target.value)}
          />
          <button disabled={grade !== null || !value.trim()}>Kiểm tra</button>
        </form>
      )}
      {grade !== null && !auto && (
        <>
          <div role="status" className="lab-note">
            <strong>
              {grade ? 'Chính xác' : 'Khác đáp án mẫu'} · {answer}
            </strong>
            <p>{explanation}</p>
            <Listen text={prompt.includes('___') ? prompt.replace('___', answer) : answer} />
          </div>
          <button className="primary" onClick={onNext}>
            Câu tiếp theo
          </button>
        </>
      )}
    </div>
  );
}
export function Transform({ username, award }) {
  const [i, set] = useState(() => readCoach(username, 'transform', 0));
  const [mode, select] = useState(0);
  const row = transforms[Math.floor(i / 5) % transforms.length],
    n = mode || 1 + (i % 5);
  return (
    <>
      <div className="lab-line">
        <select aria-label="Cấu trúc" value={mode} onChange={(e) => select(+e.target.value)}>
          {instructions.map((v, k) => (
            <option key={k} value={k}>
              {v || 'Luyện lần lượt'}
            </option>
          ))}
        </select>
        <b>{instructions[n]}</b>
      </div>
      <p>Giữ nguyên từ vựng của câu gốc. Hệ thống so khớp với một cách diễn đạt mẫu.</p>
      <Answer
        key={i + '-' + mode}
        row={[row[0], row[n]]}
        onGrade={(ok, answer) => {
          record(username, kinds[n], instructions[n] + ' · ' + row[0] + ' → ' + answer, ok);
          award({ type: 'answer', correct: ok });
        }}
        onNext={() => {
          const next = i + (mode ? 5 : 1);
          set(next);
          saveCoach(username, 'transform', next);
        }}
      />
    </>
  );
}
export function Bank({ username, award }) {
  const [, refresh] = useState(0);
  const groups = bank(username);
  const [id, select] = useState(groups[0].id),
    [index, advance] = useState(0);
  const group = groups.find((g) => g.id === id);
  const ai = useTutor(username);
  const [custom, set] = useState(null);
  const row = custom || pools[id][group.rows.length % pools[id].length];
  function next() {
    set(null);
    advance((i) => i + 1);
    ai.reset();
  }
  return (
    <>
      <p>
        Ưu tiên lỗi lặp lại và giảm mức ưu tiên khi bạn trả lời đúng. Nhóm lỗi cũ là ước tính, bạn có thể sửa bên
        dưới.
      </p>
      <div className="lab-line">
        {groups.map((g) => (
          <button
            key={g.id}
            aria-pressed={g.id === id}
            onClick={() => {
              select(g.id);
              next();
            }}
          >
            {g.label} · {g.count}
          </button>
        ))}
      </div>
      <h2>
        {group.label} · {group.rows.filter((r) => r.ok).length} lượt đúng
      </h2>
      {group.rows.some((r) => !r.ok && r.prompt) && (
        <details>
          <summary>Ví dụ đã sai gần đây</summary>
          {group.rows
            .filter((r) => !r.ok && r.prompt)
            .slice(0, 4)
            .map((r, i) => (
              <p key={i}>{r.prompt}</p>
            ))}
        </details>
      )}
      {group.history.slice(0, 5).map((m) => (
        <div className="lab-line" key={m.id}>
          <span className="flex-1">
            {m.expected} · ×{m.wrongCount}
          </span>
          <select
            aria-label="Phân loại lỗi"
            value={id}
            onChange={(e) => {
              saveCoach(username, 'labels', { ...readCoach(username, 'labels', {}), [m.id]: e.target.value });
              refresh((x) => x + 1);
            }}
          >
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.label}
              </option>
            ))}
          </select>
        </div>
      ))}
      <button
        disabled={ai.busy}
        onClick={async () => {
          const r = await ai.ask('drill', {
            category: group.label,
            examples: [
              ...group.history.map((m) => m.expected),
              ...group.rows.filter((r) => !r.ok && r.prompt).map((r) => r.prompt),
            ].slice(0, 3),
          });
          if (r) {
            set([r.next, r.model]);
            advance((i) => i + 1);
          }
        }}
      >
        Tạo câu mới bằng AI
      </button>
      {ai.status}
      <Answer
        key={index}
        row={row}
        explanation={custom ? ai.result?.feedback : id === 'order' ? 'Bắt đầu bằng cụm đầu tiên.' : null}
        onGrade={(ok) => {
          record(username, id, row[0], ok);
          award({ type: 'answer', correct: ok });
        }}
        onNext={next}
      />
    </>
  );
}
export function Speed({ username, award }) {
  const [kind, choose] = useState('gender'),
    [seconds, duration] = useState(60);
  const [round, set] = useState(null),
    [left, tick] = useState(0);
  const end = useRef(0),
    bestKey = 'best-' + kind + seconds;
  const [best, update] = useState(0);
  const playing = left > 0;
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => tick(Math.max(0, Math.ceil((end.current - Date.now()) / 1000))), 150);
    return () => clearInterval(timer);
  }, [playing]);
  function start() {
    end.current = Date.now() + seconds * 1000;
    tick(seconds);
    set({ deck: shuffle(pools[kind]), mistakes: [], i: 0, combo: 0, points: 0, correct: 0 });
    update(readCoach(username, bestKey, 0));
  }
  function grade(ok, answer) {
    if (Date.now() >= end.current) return;
    const combo = ok ? round.combo + 1 : 0;
    const points = round.points + (ok ? 10 + Math.min(combo - 1, 5) : 0);
    if (!round.retry && points > best) {
      saveCoach(username, bestKey, points);
      update(points);
    }
    const row = round.deck[round.i % round.deck.length];
    if (kind !== 'numbers') record(username, kind, ok ? row[0] : row[0] + ' → ' + answer + ' (' + row[1] + ')', ok);
    else logScore(username, 'listening', ok ? 100 : 0);
    award({ type: 'answer', correct: ok });
    set({
      ...round,
      mistakes: ok ? round.mistakes : [...round.mistakes, { row, answer }],
      points,
      combo,
      i: round.i + 1,
      correct: round.correct + Number(ok),
      last: ok ? 'Đúng!' : 'Đáp án · ' + row[1],
    });
  }
  return (
    <>
      {round && (
        <div className="lab-note">
          <h2>
            {playing ? left + ' giây' : 'Hết giờ'} · {round.points} điểm
          </h2>
          <p>
            Đúng {round.correct}/{round.i} · Combo ×{round.combo} · Kỷ lục {best}
          </p>
          <p>{round.last}</p>
          {!playing && round.mistakes.length > 0 && (
            <details>
              <summary>Ôn lại {round.mistakes.length} câu sai</summary>
              {round.mistakes.map(({ row, answer }, i) => (
                <div key={i} className="py-2 border-b border-rule">
                  <p>{row[0]}</p>
                  <p>
                    <del>{answer}</del> → <strong>{row[1]}</strong>
                  </p>
                  {kind === 'numbers' && <Listen text={row[0]} label="Nghe chậm" rate={0.7} />}
                </div>
              ))}
              <button
                onClick={() => {
                  start();
                  set((r) => ({ ...r, deck: shuffle(round.mistakes.map((m) => m.row)), retry: true }));
                }}
              >
                Thử lại các câu sai
              </button>
            </details>
          )}
        </div>
      )}
      {!playing ? (
        <>
          <div className="lab-line">
            {['gender', 'verb', 'case', 'prep', 'order', 'numbers'].map((k) => (
              <button
                key={k}
                aria-pressed={kind === k}
                onClick={() => {
                  choose(k);
                  set(null);
                }}
              >
                {names[k]}
              </button>
            ))}
          </div>
          <div className="lab-line">
            {[30, 60, 90].map((n) => (
              <button
                key={n}
                aria-pressed={seconds === n}
                onClick={() => {
                  duration(n);
                  set(null);
                }}
              >
                {n} giây
              </button>
            ))}
          </div>
          <p>Kỷ lục cá nhân · {readCoach(username, bestKey, 0)} điểm</p>
          <button className="primary" onClick={start}>
            Bắt đầu thử thách
          </button>
        </>
      ) : (
        <>
          <p>
            {names[kind]} ·{' '}
            {kind === 'order'
              ? 'Bắt đầu bằng cụm đầu tiên.'
              : round.correct >= 4
                ? 'Nâng cao · tự nhập đáp án'
                : 'Chọn đáp án đúng'}
          </p>
          <Answer
            key={round.i}
            auto
            audio={kind === 'numbers'}
            rate={Math.min(1.3, 0.8 + 0.05 * round.correct)}
            row={round.deck[round.i % round.deck.length].slice(0, round.correct >= 4 ? 2 : undefined)}
            onGrade={grade}
          />
          <button onClick={() => tick(0)}>Dừng thử thách</button>
        </>
      )}
    </>
  );
}
