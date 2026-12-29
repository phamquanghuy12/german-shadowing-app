import Scene from './Scene';
import { useState, useEffect, useRef } from 'react';
import { useShadowingRecorder } from '../../hooks/useShadowingRecorder';
import { readCoach, saveCoach } from '../../utils/coaching';
import { measure } from '../../utils/measure';
import {activeWords} from '../../utils/insights';
import Voice from '../coach/Voice';
import { Listen, useTutor, Feedback } from './shared';

const prompts = [
  'Was hast du gestern gemacht?',
  'Was siehst du auf dem Bild?',
  'Was kaufst du heute ein?',
  'Wie kommst du zur Arbeit?',
  'Was machst du am Wochenende?',
  'Was würdest du gern bestellen?',
];
export function Think({ username }) {
  const [i, set] = useState(0),
    [limit, change] = useState(7),
    [question, ask] = useState('');
  const [text, type] = useState(''),
    [left, tick] = useState(null),
    [elapsed, time] = useState(null);
  const [stats, save] = useState(() => readCoach(username, 'reflex', []));
  const start = useRef(null);
  const ai = useTutor(username);
  const prompt = question || prompts[i];
  const [dialog, append] = useState([]);
  useEffect(() => {
    if (!left || elapsed !== null) return;
    const timer = setInterval(
      () => tick(Math.max(0, Math.ceil(limit - (performance.now() - start.current) / 1000))),
      100,
    );
    return () => clearInterval(timer);
  }, [limit, !!left, elapsed]);
  function begin() {
    if (start.current != null || elapsed !== null) return;
    start.current = performance.now();
    tick(limit);
  }
  function note(mode) {
    if (start.current == null) return;
    const seconds = +(Math.max(0, performance.now() - start.current) / 1000).toFixed(2);
    start.current = null;
    time(seconds);
    const list = [{ seconds, mode, date: Date.now() }, ...stats].slice(0, 100);
    save(list);
    saveCoach(username, 'reflex', list);
  }
  function next(follow) {
    start.current = null;
    tick(null);
    time(null);
    type('');
    ai.reset();
    if (follow) {
      append([...dialog, { prompt, text }].slice(-3));
      ask(follow);
    } else {
      append([]);
      set((i + 1) % prompts.length);
      ask('');
    }
  }
  const mean = (list) => (list.reduce((s, r) => s + r.seconds, 0) / list.length).toFixed(1);
  return (
    <>
      <div className="lab-line">
        {[5, 7, 10].map((n) => (
          <button key={n} disabled={left !== null} aria-pressed={n === limit} onClick={() => change(n)}>
            {n} giây
          </button>
        ))}
      </div>
      {!question && <Scene index={i} />}
      <h2>{prompt}</h2>
      <div className="lab-line">
        {left === null ? (
          <>
            <Listen key={prompt} text={prompt} label="Nghe và bắt đầu" onEnd={begin} />
            <button onClick={begin}>Bắt đầu ngay</button>
          </>
        ) : (
          <strong>
            {elapsed !== null
              ? elapsed + ' giây · ' + (elapsed <= limit ? 'Đạt mục tiêu' : 'Thử nhanh hơn lần sau')
              : left
                ? left + ' giây'
                : 'Hết giờ · tiếp tục trả lời'}
          </strong>
        )}
      </div>
      {left !== null && (
        <>
          <Voice
            key={prompt}
            onSpeech={() => note('nói')}
            onText={(v) => {
              note('nhận kết quả');
              type(v);
            }}
          />
          <textarea
            placeholder="Antworte auf Deutsch …"
            maxLength={500}
            value={text}
            onChange={(e) => {
              ai.reset();
              if (e.target.value.trim()) note('gõ');
              type(e.target.value);
            }}
          />
          <button disabled={!text.trim() || ai.busy} onClick={() => ai.ask('think', { prompt, text, dialog })}>
            AI nhận xét và hỏi tiếp
          </button>
          {ai.status}
          <Feedback result={ai.result} />
          {ai.result && (
            <button className="primary" onClick={() => next(ai.result.next)}>
              Trả lời câu tiếp theo
            </button>
          )}
        </>
      )}
      <button onClick={() => next()}>Đổi chủ đề</button>
      {['nói', 'gõ', 'nhận kết quả'].map((mode) => {
        const rows = stats.filter((r) => r.mode === mode);
        return (
          !!rows.length && (
            <p key={mode}>
              Phản xạ ({mode}) · {mean(rows.slice(0, 5))} giây trong {Math.min(5, rows.length)} lượt gần nhất{' '}
              {rows.length > 5 ? ' · trước đó ' + mean(rows.slice(5, 10)) + ' giây' : ''}
            </p>
          )
        );
      })}
    </>
  );
}

const topics = [
  'Mein Alltag',
  'Eine Reise',
  'Mein Lieblingsessen',
  'Arbeit und Freizeit',
  'Sollten Autos aus der Innenstadt verschwinden?',
];
export function Talk({ username }) {
  const [topic, pick] = useState(topics[0]),
    [limit, set] = useState(60);
  const [text, type] = useState(''),
    [stats, show] = useState(null);
  const {
    isRecording,
    audioBlob,
    audioUrl,
    recordSeconds,
    startRecording,
    stopRecording,
    resetAudio,
    recognizedText,
  } = useShadowingRecorder('de',username,true);
  const ai = useTutor(username);
  const finish = () => stopRecording(type);
  useEffect(() => {
    if (isRecording && recordSeconds >= limit) finish();
  }, [isRecording, recordSeconds, limit]);
  useEffect(() => {
    let live = true;
    if (audioBlob)
      measure(audioBlob)
        .then((s) => {
          if (live) show(s);
        })
        .catch(() => {});
    return () => {
      live = false;
    };
  }, [audioBlob]);
  function clear() {
    resetAudio();
    type('');
    show(null);
    ai.reset();
  }
  const words = text.toLowerCase().match(/[\p{L}]+/gu) || [];
  const freq = new Map();
  words.forEach((w) => freq.set(w, (freq.get(w) || 0) + 1));
  const metrics = {
    words: words.length,
    unique: freq.size,
    repeated: [...freq]
      .filter(([, n]) => n > 1)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4),
    pauses: stats?.pauses,
    wpm: stats && words.length ? Math.round((words.length * 60) / stats.duration) : null,
  };
  return (
    <>
      <div className="lab-line">
        <select
          disabled={isRecording}
          aria-label="Chủ đề"
          value={topic}
          onChange={(e) => {
            clear();
            pick(e.target.value);
          }}
        >
          {topics.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        {[60, 120, 180].map((n) => (
          <button key={n} disabled={isRecording} aria-pressed={limit === n} onClick={() => set(n)}>
            {n / 60} phút
          </button>
        ))}
      </div>
      <p>
        Hãy nói liền mạch bằng tiếng Đức. Trình duyệt nhận diện giọng nói. Chỉ bản chép và các chỉ số được gửi khi bạn
        chọn phân tích AI.
      </p>
      {isRecording ? (
        <>
          <button className="primary" onClick={finish}>
            Dừng thu · {limit - recordSeconds}s
          </button>
          <p>{recognizedText}</p>
        </>
      ) : (
        <>
          <button
            onClick={() => {
              clear();
              startRecording();
            }}
          >
            Bắt đầu độc thoại
          </button>
          {audioUrl && <audio controls className="w-full" src={audioUrl} />}
          <textarea
            value={text}
            onChange={(e) => {
              ai.reset();
              type(e.target.value);
            }}
            placeholder="Kiểm tra hoặc tự nhập bản chép trước khi phân tích"
            maxLength={4500}
          />
          <p>
            {metrics.words} từ · {metrics.unique} từ khác nhau{' '}
            {stats && ' · ' + stats.pauses + ' khoảng nghỉ ≥ 0,3 giây'}{' '}
            {metrics.wpm && ' · ~' + metrics.wpm + ' từ/phút'}
          </p>
          {!!metrics.repeated.length && <p>Từ lặp · {metrics.repeated.map(([w, n]) => w + ' ×' + n).join(', ')}</p>}
          <button
            className="primary"
            disabled={!text.trim() || ai.busy}
            onClick={() => ai.ask('talk', { topic, text, metrics })}
          >
            Phân tích bằng AI
          </button>
          {ai.status}
          <Feedback result={ai.result} />
          {ai.result && (
            <div className="lab-box">
              <h2>Nói theo từng câu</h2>
              {ai.result.model.match(/[^.!?]+[.!?]*/g)?.map((line, i) => (
                <Echo key={line + i} line={line} />
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}

const tasks = [
  'Nhật ký · Viết về một ngày của bạn',
  'Email · Ứng tuyển vào một vị trí',
  'Email · Xin nghỉ phép',
  'Email · Đặt lịch hẹn',
  'Nêu quan điểm về làm việc từ xa',
];
export function Write({ username }) {
  const [level, set] = useState('A2'),
    [task, pick] = useState(tasks[0]);
  return (
    <>
      <div className="lab-line">
        <select aria-label="Trình độ" value={level} onChange={(e) => set(e.target.value)}>
          {['A1', 'A2', 'B1', 'B2'].map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
        <select aria-label="Dạng bài" value={task} onChange={(e) => pick(e.target.value)}>
          {tasks.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      <Draft key={level + task} {...{ username, level, task }} />
    </>
  );
}
function Draft({ username, level, task }) {
  const key = 'draft-' + level + task;
  const [draft, set] = useState(() => readCoach(username, key, { text: '' }));
  const ai = useTutor(username);
  const { text, previous } = draft;
  function store(v) {
    ai.reset();
    set(v);
    saveCoach(username, key, v);
  }
  return (
    <>
      {previous && (
        <details>
          <summary>Bản trước</summary>
          {previous}
        </details>
      )}
      <textarea
        rows={8}
        maxLength={3500}
        placeholder="Schreib hier …"
        value={text}
        onBlur={(e)=>activeWords(username,e.target.value)}
        onChange={(e) => store({ ...draft, text: e.target.value })}
      />
      <p>{text.trim() ? text.trim().split(/\s+/).length : 0} từ · Bản nháp lưu trên thiết bị</p>
      <button
        className="primary"
        disabled={!text.trim() || ai.busy}
        onClick={() => ai.ask('write', { task, level, previous, text })}
      >
        {previous ? 'So sánh bản viết lại' : 'Nhờ AI sửa bài'}
      </button>
      {ai.status}
      <Feedback result={ai.result} />
      {ai.result && (
        <button
          onClick={() => {
            store({ previous: text, text: '' });
            ai.reset();
          }}
        >
          Viết lại từ đầu
        </button>
      )}
    </>
  );
}

function Echo({ line }) {
  const { isRecording, audioUrl, startRecording, stopRecording } = useShadowingRecorder('de');
  return (
    <div className="lab-note">
      <p>{line}</p>
      <div className="lab-line">
        <Listen text={line} />
        <button onClick={() => (isRecording ? stopRecording() : startRecording())}>
          {isRecording ? 'Dừng thu' : 'Ghi âm nói theo'}
        </button>
      </div>
      {audioUrl && <audio controls className="w-full" src={audioUrl} />}
    </div>
  );
}
