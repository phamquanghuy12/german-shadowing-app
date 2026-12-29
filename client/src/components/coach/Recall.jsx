import { useState } from 'react';
import { saveCoach, logScore } from '../../utils/coaching';

import { compareSentence } from '../../utils/textDiff';

import { useSpeech, shuffle } from '../adventure/gameKit';

import Voice from './Voice';

const stages = [
  'Nghe và chọn nghĩa',
  'Nghe và điền từ',
  'Nghe và chép lại',
  'Nhìn nghĩa và nói tiếng Đức',
  'Tự nhớ sau 24 giờ',
];

export default function Recall({ username, award, due, pending, ready, easy, items, day, refresh }) {
  const [item, setItem] = useState(null);
  const [stage, setStage] = useState(0);
  const [answer, setAnswer] = useState('');
  const [score, setScore] = useState(null);
  const [message, setMessage] = useState('');
  const [spoken, setSpoken] = useState(false);
  const [options, setOptions] = useState([]);
  const { speak, stop } = useSpeech();
  const available = items.filter((i) => !due[i.word]).sort((a, b) => a.sentence.length - b.sentence.length);
  function begin(i, s) {
    setSpoken(false);
    setItem(i);
    setStage(s);
    setMessage('');
    setScore(null);
    setAnswer('');
    setOptions(shuffle([i, ...shuffle(items.filter((other) => other !== i)).slice(0, 3)]));
  }
  if (!item)
    return (
      <div className="bg-paper-hi rounded-card border border-rule p-6 space-y-4">
        <h2 className="font-bold text-xl">Bốn lượt hôm nay, một lượt sau 24 giờ</h2>
        <p>Nghe hiểu → điền từ → chép câu → nói → tự nhớ lại.</p>
        {message && <p role="status">{message}</p>}
        {!!ready.length && (
          <button className="studio-btn studio-btn-primary" onClick={() => begin(ready[0], 4)}>
            Ôn không gợi ý · {ready.length}
          </button>
        )}
        {!!available.length && (
          <div className="flex gap-2 flex-wrap">
            {[easy, !easy].map((short) => (
              <button
                key={String(short)}
                className="studio-btn"
                onClick={() => begin(shuffle(short ? available.slice(0, 8) : available.slice(-8))[0], 0)}
              >
                {short ? 'Câu ngắn' : 'Câu dài'}
              </button>
            ))}
          </div>
        )}
        {!!pending.length && (
          <p className="text-muted">
            {pending.length} câu đã hẹn · Lượt đầu {new Date(due[pending[0].word]).toLocaleString('vi-VN')}
          </p>
        )}
      </div>
    );
  const expected = stage === 0 ? item.translation : stage === 1 ? item.word : item.sentence;
  const checked = score !== null;
  function grade(value) {
    stop();
    const diff = compareSentence(value, expected);
    const result = stage === 0 ? (value === expected ? 100 : 0) : diff.isPerfect ? 100 : Math.min(99, diff.score);
    setAnswer(value);
    setScore(result);
    logScore(
      username,
      ['listening', 'listening', 'dictation', spoken ? 'shadowing' : 'vocabulary', 'recall'][stage],
      result,
    );
    award({ type: 'answer', correct: result === 100 });
  }
  function next() {
    stop();
    setMessage('');
    if (stage < 3) return begin(item, stage + 1);
    const schedule = { ...due };
    if (stage === 4 && score === 100) delete schedule[item.word];
    else schedule[item.word] = Date.now() + day;
    if (!saveCoach(username, 'due', schedule)) return setMessage('Không lưu được lịch ôn. Kiểm tra bộ nhớ.');
    setMessage(schedule[item.word] ? 'Đã hẹn ôn lại sau 24 giờ.' : 'Bạn đã nhớ đúng câu này!');
    setItem(null);
    refresh();
  }
  return (
    <div className="rounded-card border border-rule bg-paper-hi p-6 space-y-5">
      <p className="text-accent font-bold">
        {stage + 1} / 5 · {stages[stage]}
      </p>
      {stage === 1 && <p className="text-xl">{item.sentence.replace(item.word, '_____')}</p>}
      {stage >= 3 && <p className="text-xl">{item.translation}</p>}
      {(stage < 3 || checked) && (
        <button
          className="studio-btn"
          onClick={() => {
            const fail = () => setMessage('Không phát được giọng Đức trên trình duyệt này.');
            if (!speak(item.sentence, { onError: fail })) fail();
          }}
        >
          Nghe câu mẫu
        </button>
      )}
      {message && <p role="alert">{message}</p>}
      {!checked &&
        (stage === 0 ? (
          options.map((i) => (
            <button
              key={i.word}
              className="block w-full rounded-xl border border-rule hover:border-accent p-3 text-left"
              onClick={() => grade(i.translation)}
            >
              {i.translation}
            </button>
          ))
        ) : (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (answer.trim()) grade(answer);
            }}
          >
            {stage === 3 && (
              <Voice
                onText={(text) => {
                  setSpoken(true);
                  setAnswer(text);
                }}
              />
            )}
            <input
              className="studio-input w-full"
              placeholder="Nhập tiếng Đức"
              value={answer}
              onChange={(e) => {
                setSpoken(false);
                setAnswer(e.target.value);
              }}
            />
            <button className="studio-btn studio-btn-primary" disabled={!answer.trim()}>
              Kiểm tra
            </button>
          </form>
        ))}
      {checked && (
        <div className="space-y-3">
          <p>
            {score}% · {answer}
          </p>
          <strong>{item.sentence}</strong>
          <p>{item.translation}</p>
          <button className="studio-btn studio-btn-primary" onClick={next}>
            {stage < 3 ? 'Tiếp tục' : 'Hoàn thành'}
          </button>
        </div>
      )}
    </div>
  );
}
