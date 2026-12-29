import { useState, useEffect, lazy } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Brain,
  Headphones,
  Mic,
  PenTool,
  BookOpen,
  Zap,
  MessageCircle,
} from 'lucide-react';
import { readCoach, saveCoach } from '../../utils/coaching';
import { getDueCards } from '../../utils/flashcards';
import { bank } from './practice';
import { useTutor } from './shared';
import { Transform, Bank, Speed } from './Drills';
import { Think, Talk, Write } from './Output';
import Context from './Context';
import Roleplay from '../coach/Roleplay';
import './lab.css';

import { Life, Immersion } from './Alltag';
import Exam from './Exam';
import { useReminder } from '../progress/reminder';
const pages = {
  progress: ['Báo cáo học tập', lazy(() => import('../progress/Report')), Brain],
  goals: ['Chuỗi & Boss tuần', lazy(() => import('../progress/Goals')), Zap],
  device: ['Ngoại tuyến & đồng bộ', lazy(() => import('../progress/Devices')), BookOpen],
  life: ['Cuộc sống tại Đức', Life, MessageCircle],
  immerse: ['Deutsch pur', Immersion, Headphones],
  exam: ['Luyện thi Goethe / telc', Exam, BookOpen],
  think: ['Tư duy tiếng Đức', Think, Brain],
  transform: ['Biến đổi câu', Transform, PenTool],
  bank: ['Phân tích lỗi', Bank, BookOpen],
  speed: ['Phản xạ tốc độ', Speed, Zap],
  talk: ['Độc thoại tự do', Talk, Mic],
  write: ['Luyện viết', Write, PenTool],
  context: ['Từ theo ngữ cảnh', Context, BookOpen],
  role: ['Hội thoại AI', Roleplay, MessageCircle],
  review: ['Ôn flashcard', null, BookOpen],
  coach: ['Phòng luyện tập', null, Headphones],
};
function suggest({ username, savedWords, studyHistory }) {
  const errors = bank(username)
    .filter((g) => g.count)
    .map(({ id, count }) => ({ id, count }));
  const due = getDueCards(username, savedWords).length;
  const scores = readCoach(username, 'scores', []).slice(0, 40);
  const weak = scores.filter((e) => e.score < 80).map((e) => e.skill);
  const recent = Object.fromEntries([...new Set(weak)].map((k) => [k, weak.filter((x) => x === k).length]));
  const first = Object.keys(recent).sort((a, b) => recent[b] - recent[a])[0];
  const focus = {
    shadowing: 'talk',
    pronunciation: 'think',
    listening: 'coach',
    dictation: 'coach',
    grammar: 'transform',
    gender: 'speed',
    vocabulary: 'context',
  }[first];
  const ids = [
    ...new Set(
      [
        due ? 'review' : null,
        errors.length ? 'bank' : null,
        focus,
        'think',
        'transform',
        'talk',
        'write',
        'speed',
        'role',
        savedWords.length ? 'context' : null,
      ].filter(Boolean),
    ),
  ];
  return { ids, stats: { due, errors, recent, lessons: studyHistory.length, attempts: scores.length } };
}
export default function Lab(props) {
  const { username, day, tab, go } = props;
  useReminder(username);
  const [state, set] = useState(() => {
    const last = readCoach(username, 'session', {});
    return last.day === day ? last : { minutes: last.minutes || 15, done: [] };
  });
  const ai = useTutor(username);
  useEffect(() => {
    if (tab !== 'home') ai.reset();
  }, [tab]);
  const page = pages[tab],
    View = page?.[1];
  const home = tab === 'home';
  if (!home && !View && !state.ids?.includes(tab)) return null;
  const { ids, stats } = home ? suggest(props) : { ids: [] };
  const { minutes, done } = state;
  const order = state.ids || ids.slice(0, Math.min(6, minutes / 5));
  const next = order.find((id) => !done.includes(id));
  const active = state.ids?.includes(tab) && !done.includes(tab);
  const duration = (idx) => Math.floor(minutes / order.length) + (idx < minutes % order.length ? 1 : 0);
  const save = (patch) => {
    const value = { ...state, ...patch, day };
    const sessions = { ...state.sessions, [minutes]: { ids: state.ids, done, reason: state.reason } };
    if (patch.minutes) Object.assign(value, sessions[patch.minutes] || { ids: null, done: [], reason: null });
    value.sessions = sessions;
    saveCoach(username, 'session', value);
    set(value);
  };
  const open = (id) => {
    ai.reset();
    save({ ids: order });
    go(id);
  };
  const title = page?.[0];
  return (
    <section className="lab">
      {home ? (
        <>
          <header className="lab-hero">
            <div className="lab-line justify-between">
              <span className="lab-eyebrow">DEUTSCH · HÔM NAY</span>
              <span className="text-sm">
                {done.length} / {order.length} chặng
              </span>
            </div>
            <h1>Hallo, {username || 'du'}!</h1>
            <p>
              {stats.due} thẻ đến hạn · {stats.errors.reduce((a, b) => a + b.count, 0)} lỗi đã ghi nhận ·{' '}
              {stats.lessons} bài trong lịch sử
            </p>
            <div className="lab-line">
              {[5, 15, 30, 60].map((n) => (
                <button
                  key={n}
                  aria-pressed={minutes === n}
                  onClick={() => {
                    if (n !== minutes) {
                      ai.reset();
                      save({ minutes: n });
                    }
                  }}
                >
                  {n} phút
                </button>
              ))}
            </div>
            <div className="lab-track">
              {order.map((id) => (
                <span key={id} data-done={done.includes(id)} />
              ))}
            </div>
            <button
              className="primary"
              onClick={() => (next ? open(next) : save({ done: [], ids: null, reason: null }))}
            >
              {next ? 'Tiếp tục học hôm nay' : 'Đã hoàn thành · Lập kế hoạch mới'} <ArrowRight size={18} />
            </button>
          </header>
          <div className="lab-line justify-between">
            <h2>Lộ trình hôm nay</h2>
            <button
              disabled={ai.busy || !!done.length}
              onClick={async () => {
                const r = await ai.ask('plan', { minutes, activities: ids, stats });
                if (r)
                  save({
                    ids: [...new Set([...r.order.filter((id) => ids.includes(id)), ...ids])].slice(0, order.length),
                    reason: r.feedback,
                  });
              }}
            >
              Gia sư AI sắp xếp
            </button>
          </div>
          {state.reason && <div className="lab-note">{state.reason}</div>}
          {ai.status}
          <div className="lab-list">
            {order.map((id, i) => {
              const [name, , Icon] = pages[id];
              return (
                <button className="lab-step" key={id} onClick={() => open(id)}>
                  <span className="lab-icon">{done.includes(id) ? <CheckCircle2 /> : <Icon />}</span>
                  <span className="flex-1 text-left">
                    {name}
                    <small className="block text-muted">
                      {done.includes(id) ? 'Đã hoàn thành' : id === next ? 'Tiếp theo' : 'Chặng ' + (i + 1)}
                    </small>
                  </span>
                  <Clock size={14} />
                  {duration(i)} phút
                </button>
              );
            })}
          </div>
          <div className="lab-line">
            <button onClick={() => go('progress')}>Báo cáo tuần</button>
            <button onClick={() => go('overview')}>Tổng quan tiến bộ</button>
            <button onClick={() => go('lessons')}>Thư viện bài học</button>
          </div>
        </>
      ) : (
        <>
          <div className="lab-line justify-between">
            <button onClick={() => go('home')}>← Hôm nay</button>
            {active && (
              <StageClock
                key={minutes + tab}
                minutes={duration(order.indexOf(tab))}
                username={username}
                storageKey={'timer-' + day + '-' + minutes + tab}
              />
            )}
          </div>
          {View && (
            <div key={tab} className="lab-box">
              <h1>{title}</h1>
              <View {...props} />
            </div>
          )}
          {active && (
            <button
              className="primary"
              onClick={() => {
                const completed = [...done, tab];
                saveCoach(username, 'timer-' + day + '-' + minutes + tab, 0);
                save({ done: completed });
                go(order.find((id) => !completed.includes(id)) || 'home');
              }}
            >
              Xong chặng {duration(order.indexOf(tab))} phút · Tiếp tục
            </button>
          )}
        </>
      )}
    </section>
  );
}

function StageClock({ username, storageKey, minutes }) {
  const [elapsed, set] = useState(() => readCoach(username, storageKey, 0));
  const [paused, pause] = useState(false);
  const left = Math.max(0, minutes * 60 - elapsed);
  useEffect(() => {
    if (paused || !left) return;
    const timer = setInterval(() => {
      if (!document.hidden) set((t) => t + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [paused, !!left]);
  useEffect(() => {
    if (elapsed % 5 === 0) saveCoach(username, storageKey, elapsed);
  }, [elapsed]);
  return (
    <button
      onClick={() => pause(!paused)}
      disabled={!left}
      aria-label={paused ? 'Tiếp tục tính giờ' : 'Tạm dừng tính giờ'}
    >
      <Clock size={16} />
      {left
        ? (paused ? 'Tiếp tục · ' : '') + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0')
        : 'Đã đủ thời gian gợi ý'}
    </button>
  );
}
