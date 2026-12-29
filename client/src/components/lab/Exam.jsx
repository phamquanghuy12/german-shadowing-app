import { useState, useEffect, useRef } from 'react';
import { papers } from './life';
import { shuffle } from '../adventure/gameKit';
import { Listen, useTutor, Feedback } from './shared';
import { readCoach, saveCoach, logScore } from '../../utils/coaching';
import { useShadowingRecorder } from '../../hooks/useShadowingRecorder';

const names = ['Lesen', 'Hören', 'Schreiben', 'Sprechen'];
export default function Exam({ username, go }) {
  const [config, start] = useState(null),
    [level, pick] = useState('A1');
  const [minutes, set] = useState(15);
  const last = readCoach(username, 'exam-' + level, null);
  if (config) return <Paper {...config} username={username} go={go} exit={() => start(null)} />;
  return (
    <>
      <p>
        Bài luyện rút gọn tự biên soạn theo bốn kỹ năng Goethe / telc. Kết quả chỉ để tham khảo, không quy đổi thành
        điểm thi chính thức.
      </p>
      <div className="lab-line">
        {Object.keys(papers).map((l) => (
          <button key={l} aria-pressed={level === l} onClick={() => pick(l)}>
            {l}
          </button>
        ))}
      </div>
      <div className="lab-line">
        {[10, 15, 30].map((n) => (
          <button key={n} aria-pressed={minutes === n} onClick={() => set(n)}>
            {n} phút
          </button>
        ))}
      </div>
      <p>
        Mỗi cấp độ có một đề. Đọc và nghe mỗi phần hai câu. Viết và nói tự đánh giá theo tiêu chí sau khi nộp. Hết giờ
        tự nộp, rời trang sẽ kết thúc lượt đang làm.
      </p>
      {last && (
        <div className="lab-note">
          Lần gần nhất · {new Date(last.time).toLocaleDateString('vi-VN')} · Lesen {last.read}/2 · Hören {last.listen}
          /2
          <p>
            Viết · {last.write ?? '–'}/3 · Nói · {last.talk ?? '–'}/3 (tự đánh giá)
          </p>
        </div>
      )}
      <button className="primary" onClick={() => start({ level, minutes })}>
        Bắt đầu thi thử
      </button>
    </>
  );
}
function Paper({ username, level, minutes, exit, go }) {
  const p = papers[level];
  const [step, change] = useState(0),
    [answers, mark] = useState({}),
    [submitted, finish] = useState(false);
  const [options] = useState(() => Object.fromEntries([1, 2, 4, 5].map((i) => [i, shuffle(p[i].slice(1))])));
  const [deadline] = useState(() => Date.now() + minutes * 60000);
  const [left, tick] = useState(minutes * 60);
  const [writing, write] = useState(''),
    [spoken, say] = useState('');
  const { isRecording, audioUrl, startRecording, stopRecording, recognizedText } = useShadowingRecorder('de',username,true);
  const recorded = useRef(false);
  const correct = (i) => Number(answers[i] === p[i][1]);
  const read = correct(1) + correct(2),
    listen = correct(4) + correct(5);
  useEffect(() => {
    if (submitted) return;
    const timer = setInterval(() => {
      const t = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      tick(t);
      if (!t) finish(true);
    }, 300);
    return () => clearInterval(timer);
  }, [submitted, deadline]);
  useEffect(() => {
    if (!submitted || recorded.current) return;
    recorded.current = true;
    if (isRecording) stopRecording(say);
    saveCoach(username, 'exam-' + level, { time: Date.now(), read, listen });
    logScore(username, 'reading', read * 50);
    logScore(username, 'listening', listen * 50);
  }, [submitted]);
  if (submitted)
    return (
      <>
        <h2>
          {level} · Lesen {read}/2 · Hören {listen}/2
        </h2>
        <p>
          {!left ? 'Hết giờ. ' : ''}
          {listen < read
            ? 'Ưu tiên nghe lại từng câu và ghi từ khóa.'
            : read < 2
              ? 'Đọc lại đoạn văn và tìm chi tiết làm căn cứ.'
              : 'Hãy luyện diễn đạt bằng lời của bạn.'}
        </p>
        {[0, 3].map((start) => (
          <div className="lab-note" key={start}>
            <p>{p[start]}</p>
            {[start + 1, start + 2].map((i) => (
              <p key={i}>
                {correct(i) ? '✓' : '✗'} {p[i][0]} · {answers[i] || 'Bỏ trống'}{' '}
                {!correct(i) && <strong> → {p[i][1]}</strong>}
              </p>
            ))}
          </div>
        ))}
        <Review username={username} level={level} text={writing} task="write" prompt={p[6]} />
        {audioUrl && <audio controls src={audioUrl} />}
        <Review username={username} level={level} text={spoken} task="talk" prompt={p[7]} />
        <div className="lab-line">
          <button onClick={exit}>Chọn đề khác</button>
          <button onClick={() => go(listen < read ? 'immerse' : read < 2 ? 'roadmap' : 'talk')}>Luyện thêm</button>
        </div>
      </>
    );
  return (
    <>
      <div className="lab-line">
        <strong>
          {level} · {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
        </strong>
        {names.map((name, i) => (
          <button disabled={isRecording} aria-pressed={step === i} key={name} onClick={() => change(i)}>
            {name}
          </button>
        ))}
      </div>
      {step === 0 && <p lang="de">{p[0]}</p>}
      {step === 1 && <Listen text={p[3]} label="Aufnahme abspielen" />}
      {step < 2 ? (
        [step * 3 + 1, step * 3 + 2].map((i) => (
          <div key={i} className="lab-note">
            <strong>{p[i][0]}</strong>
            {options[i].map((v) => (
              <button key={v} aria-pressed={answers[i] === v} onClick={() => mark({ ...answers, [i]: v })}>
                {v}
              </button>
            ))}
          </div>
        ))
      ) : (
        <>
          <h2>{p[step + 4]}</h2>
          {step === 3 && (
            <>
              <button onClick={() => (isRecording ? stopRecording(say) : startRecording())}>
                {isRecording ? 'Dừng ghi âm' : 'Ghi âm trả lời'}
              </button>
              {audioUrl && <audio controls src={audioUrl} />}
            </>
          )}
          <textarea
            maxLength={3500}
            disabled={isRecording}
            rows={5}
            placeholder={step === 2 ? 'Dein Text' : 'Bản chép lời nói · có thể nhập thủ công'}
            value={step === 2 ? writing : isRecording ? recognizedText : spoken}
            onChange={(e) => (step === 2 ? write(e.target.value) : say(e.target.value))}
          />
        </>
      )}
      {step < 3 ? (
        <button className="primary" onClick={() => change(step + 1)}>
          Phần tiếp theo
        </button>
      ) : (
        <button disabled={isRecording} className="primary" onClick={() => finish(true)}>
          Nộp bài
        </button>
      )}
    </>
  );
}
function Review({ username, level, text, prompt, task }) {
  const ai = useTutor(username);
  const [checks, set] = useState([]);
  function rate(next) {
    set(next);
    const key = 'exam-' + level;
    saveCoach(username, key, { ...readCoach(username, key, {}), [task]: next.length });
  }
  return (
    <div className="lab-note">
      <b>
        {task === 'write' ? 'Schreiben' : 'Sprechen'} · Tự đánh giá {checks.length}/3
      </b>
      <p>{prompt}</p>
      <p>{text || 'Chưa có văn bản để phân tích.'}</p>
      {['Đủ ý theo đề', 'Từ vựng và ngữ pháp phù hợp', task === 'write' ? 'Bố cục rõ ràng' : 'Nói liền mạch'].map(
        (label) => (
          <label key={label} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={checks.includes(label)}
              onChange={(e) => rate(e.target.checked ? [...checks, label] : checks.filter((v) => v !== label))}
            />
            {label}
          </label>
        ),
      )}
      <button disabled={!text.trim() || ai.busy} onClick={() => ai.ask(task, { level, prompt, text })}>
        AI nhận xét
      </button>
      {ai.status}
      <Feedback result={ai.result} />
    </div>
  );
}
