import { useState, useEffect } from 'react';
import { readCoach } from '../../utils/coaching';
import { getMistakes } from '../../utils/mistakes';
import Recall from './Recall';
import { cities } from '../adventure/cities';

import Roleplay from './Roleplay';

const items = cities.flatMap((c) => c.items);
const day = 86400000;
const skills = {
  listening: 'Nghe hiểu',
  dictation: 'Chép chính tả',
  shadowing: 'Nói theo',
  pronunciation: 'Luyện nói',
  grammar: 'Ngữ pháp',
  gender: 'Der · die · das',
  reading: 'Đọc hiểu',
  vocabulary: 'Từ vựng',
  puzzle: 'Xếp câu',
  recall: 'Nhớ sau 24 giờ',
  boss: 'Thử thách',
};
export default function Coach({ username, resume, navigate, award }) {
  const [tab, setTab] = useState(0);
  const [period, setPeriod] = useState(7);
  const [now, refresh] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => refresh(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const events = readCoach(username, 'scores', []).filter((e) => e.time >= now - period * day);
  const stats = Object.entries(skills)
    .map(([id, label]) => {
      const group = events.filter((e) => e.skill === id);
      return {
        id,
        label,
        n: group.length,
        avg: Math.round(group.reduce((s, e) => s + e.score, 0) / group.length),
      };
    })
    .filter((s) => s.n)
    .sort((a, b) => a.avg - b.avg);
  const mistakes = getMistakes(username)
    .filter((m) => !m.resolved)
    .sort((a, b) => b.wrongCount - a.wrongCount);
  const weak = stats[0];
  const errors = new Map();
  events.flatMap((e) => e.errors || []).forEach((w) => errors.set(w, (errors.get(w) || 0) + 1));
  const due = readCoach(username, 'due', {});
  const pending = items.filter((i) => due[i.word]).sort((a, b) => due[a.word] - due[b.word]);
  const ready = pending.filter((i) => due[i.word] <= now);
  const easy = !weak || weak.avg < 80;
  const retry = events.find((e) => e.videoId && e.skill === weak?.id && e.score < 80);
  const route =
    weak?.id === 'pronunciation'
      ? 'speaking_coach'
      : ['grammar', 'reading', 'vocabulary'].includes(weak?.id)
        ? 'roadmap'
        : ['gender', 'puzzle', 'boss'].includes(weak?.id)
          ? 'journey'
          : null;
  return (
    <section className="max-w-3xl mx-auto space-y-5 text-ink">
      <h1 className="text-2xl font-bold">Phòng luyện tập</h1>
      <nav className="flex flex-wrap gap-2">
        {['Phân tích', 'Ghi nhớ chủ động', 'Hội thoại'].map((t, i) => (
          <button
            key={t}
            aria-pressed={tab === i}
            className={'studio-btn ' + (tab === i ? 'studio-btn-primary' : '')}
            onClick={() => setTab(i)}
          >
            {t}
          </button>
        ))}
      </nav>
      {tab === 0 && (
        <>
          <div className="rounded-card bg-accent-soft p-5 space-y-3">
            <h2 className="text-xl font-semibold">
              {ready.length
                ? ready.length + ' câu đến hạn ôn'
                : weak
                  ? 'Ưu tiên · ' + weak.label
                  : 'Bắt đầu với một câu ngắn'}
            </h2>
            <p>
              {weak
                ? weak.avg + '% trung bình qua ' + weak.n + ' lượt · ' + weak.label
                : 'Làm bài để xem gợi ý theo kết quả của bạn.'}
            </p>
            <button
              className="studio-btn studio-btn-primary"
              onClick={() =>
                ready.length
                  ? setTab(1)
                  : retry
                    ? resume({ ...retry, mode: retry.skill })
                    : route
                      ? navigate(route)
                      : setTab(1)
              }
            >
              {ready.length
                ? 'Ôn ngay'
                : retry
                  ? 'Luyện lại câu ' + (retry.position + 1)
                  : route === 'speaking_coach'
                    ? 'Luyện phát âm'
                    : route === 'journey'
                      ? 'Mở trò chơi'
                      : route
                        ? 'Mở lộ trình'
                        : easy
                          ? 'Luyện câu ngắn'
                          : 'Thử câu dài'}
            </button>
          </div>
          <div className="rounded-card bg-paper-hi border border-rule p-5 space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="font-bold">Kết quả gần đây</h2>
              <select
                className="bg-paper rounded-lg p-2"
                value={period}
                onChange={(e) => setPeriod(+e.target.value)}
              >
                <option value={7}>7 ngày</option>
                <option value={30}>30 ngày</option>
              </select>
            </div>
            {stats.map((s) => (
              <div key={s.id}>
                <div className="flex justify-between text-sm mb-2">
                  <span>
                    {s.label} · {s.n} lượt
                  </span>
                  <b>{s.avg}%</b>
                </div>
                <div className="h-2 bg-rule rounded-full">
                  <div className="bg-accent h-full rounded-full transition-all" style={{ width: s.avg + '%' }} />
                </div>
              </div>
            ))}
            <p className="text-sm text-muted">
              Tối đa 300 lượt gần nhất trên thiết bị này. Điểm nói dựa trên từ được nhận diện.
            </p>
            {!!errors.size && (
              <p>
                Từ hay sai ·{' '}
                {[...errors]
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 6)
                  .map(([w, n]) => w + ' ×' + n)
                  .join(' · ')}
              </p>
            )}
          </div>
          {!!mistakes.length && (
            <div className="space-y-2">
              <h2 className="font-bold">Câu cần sửa · mọi thời điểm</h2>
              {mistakes.slice(0, 4).map((m) => (
                <button
                  className="block w-full text-left rounded-card bg-paper-hi border border-rule p-4 hover:border-accent"
                  key={m.id}
                  onClick={() => (m.videoId ? resume({ ...m, mode: 'dictation' }) : navigate('errors'))}
                >
                  {m.expected} · {m.wrongCount} lần sai ↗
                </button>
              ))}
            </div>
          )}
        </>
      )}
      {tab === 1 && (
        <Recall
          {...{ username, award, due, pending, ready, easy, items, day }}
          refresh={() => refresh(Date.now())}
        />
      )}
      {tab === 2 && <Roleplay username={username} />}
    </section>
  );
}
