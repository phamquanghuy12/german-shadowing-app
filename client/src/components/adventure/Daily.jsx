import { useRef, useState } from 'react';
import { getUserStorageKey } from '../../utils/userStorage';
import { getDueCards, reviewCard } from '../../utils/flashcards';
import { getMistakes, recordAttempt, resolveMistake } from '../../utils/mistakes';
import { getLocalDateString } from '../../utils/timeFormat';
import { compareSentence } from '../../utils/textDiff';
import Game from './Game';
import { cities } from './cities';
import { shuffle, useSpeech } from './gameKit';
import ShadowStage from './ShadowStage';

const labels = ['Ôn thẻ', 'Sửa lỗi', 'Nghe chép', 'Nói đuổi', 'Trò chơi'];
const lengths = {5: 1, 15: 3, 30: 6, 60: 12};
const pool = cities.flatMap(city => city.items);

function plan(minutes, username, savedWords) {
  const n = lengths[minutes];
  const deck = shuffle(pool);
  const cards = getDueCards(username, savedWords).slice(0, 2 * n);
  const mistakes = getMistakes(username).slice(0, n);
  const tasks = [];
  for (let i = 0; i < n * 2; i++) {
    tasks.push({stage: 0, card: cards[i], item: deck[i]});
  }
  for (let i = 0; i < n; i++) {
    tasks.push({stage: 1, mistake: mistakes[i], item: deck[i]});
  }
  for (const stage of [2, 3]) {
    for (let i = 0; i < n; i++) tasks.push({stage, item: deck[i + n], index: i});
  }
  tasks.push({stage: 4, items: deck.slice(0, Math.min(12, n + 3))});
  return {day: getLocalDateString(), minutes, tasks, index: 0, correct: 0, attempts: 0};
}

function readSession(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved?.day === getLocalDateString() && saved.tasks?.[saved.index]) return saved;
  } catch { /* The learner can start a fresh session. */ }
  return null;
}

function Exercise({ task, username, next, count }) {
  const { stage, item, card, mistake } = task;
  const [answer, setAnswer] = useState('');
  const [show, setShow] = useState(false);
  const [fallback, setFallback] = useState(false);
  const { speak, supported } = useSpeech();
  const expected = mistake?.expected || (stage === 1 ? item.word : item.sentence);
  const result = show && stage > 0 ? compareSentence(answer, expected, {language: mistake?.language || 'de'}) : null;

  if (stage === 3) return <ShadowStage item={item} index={task.index} target={count} onRate={next} />;
  if (stage === 0) {
    return <div className="space-y-5 text-center">
      <h2 className="text-3xl">{card?.word || item.word}</h2>
      {!show ? <button className="studio-btn-primary" onClick={() => setShow(true)}>Lật thẻ</button> :
        <div className="space-y-4 studio-hero-enter">
          <p>{card ? card.nounInfo?.vi || card.definition : item.gender + ' ' + item.word + ' · ' + item.vi}</p>
          <p className="text-ink-2">{card ? card.context : item.sentence}</p>
          <div className="flex justify-center flex-wrap gap-2">
            {Object.entries({again:'Học lại', hard:'Khó', good:'Nhớ', easy:'Dễ'}).map(([rating, label]) =>
              <button key={rating} className="studio-btn" onClick={() => {
                if (card) reviewCard(username, card, rating);
                next(rating !== 'again');
              }}>{label}</button>)}
          </div>
        </div>}
    </div>;
  }
  const correct = result?.score === 100;
  return <form className="space-y-4" onSubmit={event => {
    event.preventDefault();
    if (!answer.trim()) return;
    if (!show) return setShow(true);
    if (mistake && correct) resolveMistake(username, mistake.id);
    if (stage === 2) recordAttempt(username, { expected, answer, score: result.score, language: 'de', title: 'Nghe chép hằng ngày' });
    next(correct);
  }}>
    {stage === 1 ? <p>{mistake ? 'Viết lại cho đúng · ' + mistake.answer : 'Viết danh từ tiếng Đức · ' + item.vi}</p> :
      <button type="button" className="studio-btn" onClick={() => {
        if (!speak(expected, {onError: () => setFallback(true)})) setFallback(true);
      }}>Nghe câu mẫu</button>}
    <details open={fallback || !supported || show}><summary className="cursor-pointer text-sm text-muted">Xem gợi ý</summary>{expected}</details>
    <input className="studio-input w-full" aria-label="Câu trả lời" placeholder="Gõ câu trả lời…" value={answer} disabled={show} onChange={e => setAnswer(e.target.value)} />
    {show && <p role="status" className={correct ? 'text-success' : 'text-error'}>{correct ? 'Chính xác!' : 'Đáp án · ' + expected}</p>}
    <button className="studio-btn-primary" disabled={!answer.trim()}>{show ? 'Tiếp tục' : 'Kiểm tra'}</button>
  </form>;
}

export default function Daily({ username, savedWords, profile, award, onBack }) {
  const key = getUserStorageKey(username, 'daily_session');
  const [session, setSession] = useState(() => readSession(key));
  const [minutes, setMinutes] = useState(15);
  const finalAnswer = useRef(false);
  const [warning, setWarning] = useState(false);
  const task = session?.tasks[session.index];
  function save(value) {
    if (!value) {
      setResumeIndex(0);
      setPriorCorrect(0);
    }
    setSession(value);
    try {
      if (value?.tasks[value.index]) localStorage.setItem(key, JSON.stringify(value));
      else localStorage.removeItem(key);
    } catch { setWarning(true); }
  }
  function advance(correct, total = 1) {
    if (task.stage !== 4) award({type:'answer', correct});
    else {
      award({type:'answer', correct: finalAnswer.current});
      correct += priorCorrect;
      total += resumeIndex;
    }
    const updated = {...session, index: session.index + 1, correct: session.correct + Number(correct), attempts: session.attempts + total};
    if (updated.index === session.tasks.length) {
      award({type:'game', id:'daily-gender', correct, total});
      updated.bonus = award({type:'session', minutes: session.minutes})?.xp;
    }
    save(updated);
  }
  const [priorCorrect, setPriorCorrect] = useState(session?.gameCorrect || 0);
  const [resumeIndex, setResumeIndex] = useState(session?.gameIndex || 0);
  function checkpoint(correct) {
    const gameIndex = (session.gameIndex || 0) + 1;
    if (gameIndex === task.items.length) {
      finalAnswer.current = correct;
    } else {
      award({type:'answer', correct});
      save({...session, gameIndex, gameCorrect: (session.gameCorrect || 0) + Number(correct)});
    }
  }
  return <section className="mx-auto max-w-3xl space-y-5">
    <div className="flex justify-between flex-wrap items-center gap-2">
      <h1>Học hôm nay</h1>
      <button className="studio-btn" onClick={onBack}>{task ? 'Tạm dừng' : 'Trang chủ'}</button>
    </div>
    {warning && <p role="alert">Không lưu được phiên học trên thiết bị này.</p>}
    {!session ? <div className="studio-hero p-6 border border-rule rounded-card space-y-5">
      <h2>Bạn có bao nhiêu thời gian?</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {Object.keys(lengths).map(value => <button key={value} type="button" aria-pressed={minutes === +value}
          className={minutes === +value ? 'studio-btn-primary' : 'studio-btn'} onClick={() => setMinutes(+value)}>{value} phút</button>)}
      </div>
      <p className="text-ink-2 text-sm">{labels.join(' → ')}</p>
      <p className="text-sm">{lengths[minutes] * 5} lượt luyện và một trò chơi. Thời lượng ước tính theo tốc độ học.</p>
      <button className="studio-btn-primary" onClick={() => save(plan(minutes, username, savedWords))}>Bắt đầu học</button>
    </div> : !task ? <div className="studio-hero rounded-card border border-rule p-6 space-y-4">
      <h2>Đã hoàn thành phiên {session.minutes} phút</h2>
      <p>{session.correct}/{session.attempts} lượt đạt, gồm cả phần tự đánh giá.</p>
      <p>{session.bonus ? '+30 XP · +15 xu thưởng phiên đầu ngày' : 'Bạn đã nhận thưởng phiên học hôm nay.'}</p>
      <button className="studio-btn" onClick={() => save(null)}>Học thêm</button>
    </div> : <>
      <div className="flex justify-between text-sm"><strong>{labels[task.stage]}</strong><span>{session.index + 1}/{session.tasks.length} · Combo ×{profile.combo}</span></div>
      <progress className="w-full accent-accent" max={session.tasks.length} value={session.index} />
      {task.stage === 4 ? <Game kind="gender" items={task.items.slice(resumeIndex)} onAnswer={checkpoint}
        onFinish={({correct,total}) => advance(correct,total)} onExit={onBack} /> :
        <div className="rounded-card border border-rule bg-paper-hi p-5">
          <Exercise key={session.index} task={task} username={username} next={advance} count={lengths[session.minutes]} />
        </div>}
    </>}
  </section>;
}
