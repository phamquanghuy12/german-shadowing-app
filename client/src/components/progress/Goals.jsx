import { useState, useEffect } from 'react';
import { getGamificationData } from '../../utils/gamification';
import { datesEnding, events, retention } from '../../utils/insights';
import { readCoach, saveCoach } from '../../utils/coaching';
import { getLocalDateString } from '../../utils/timeFormat';
import { cities } from '../adventure/cities';
import { shuffle } from '../adventure/gameKit';

const steps = [7, 14, 30, 100];
const topics = ['Mua sắm', 'Đi lại', 'Công việc'];
const bonus = [
  [
    ['Wo ist die Kasse?', 'Quầy thanh toán ở đâu?', 'Giá bao nhiêu?'],
    ['Kann ich umtauschen?', 'Tôi đổi hàng được không?', 'Tôi có thể trả tiền mặt không?'],
  ],
  [
    ['Umsteigen', 'Đổi chuyến', 'Xuống xe'],
    ['Verspätung', 'Sự chậm trễ', 'Hủy chuyến'],
  ],
  [
    ['Bewerbung', 'Đơn ứng tuyển', 'Cuộc họp'],
    ['Probezeit', 'Thời gian thử việc', 'Nghỉ phép'],
  ],
];
export default function Goals({ username, award, day }) {
  const { streak, adventure } = getGamificationData(username);
  const [target, set] = useState(() => readCoach(username, 'target', 7));
  const [quiz, start] = useState(null);
  const [bonusIndex, open] = useState(-1);
  const rows = events(username);
  const days = new Set([
    ...streak.activityDates,
    ...rows.filter((r) => r.skill || r.voiced || r.card).map((r) => getLocalDateString(new Date(r.time))),
  ]);
  const history = readCoach(username, 'milestones', {});
  const count = Math.max(days.size, history.days || 0);
  const remembered = retention(rows).reduce((n, r) => n + r.correct, 0);
  const mastered = Math.max(
    history.mastered || 0,
    new Set(rows.filter((r) => r.remembered && r.gap >= 1).map((r) => r.card)).size,
  );
  useEffect(() => {
    saveCoach(username, 'milestones', { days: count, mastered });
  }, [username, count, mastered]);
  const badges = [
    ...steps.filter((n) => count >= n).map((n) => n + ' ngày học'),
    ...[3, 7, 15].filter((n) => mastered >= n).map((n) => n + ' từ nhớ lại'),
    ...(adventure?.passed || [])
      .filter((k) => k.startsWith('week-') && k.endsWith('-boss'))
      .map((k) => 'Boss ' + k.slice(5, 15)),
  ];
  const date = new Date();
  const week = datesEnding(date, 1 + ((date.getDay() + 6) % 7))[0];
  const weekend = [0, 6].includes(date.getDay());
  const [best, update] = useState(() => readCoach(username, 'boss-' + week, 0));
  function launch(i) {
    const pool =
      i >= 0
        ? bonus[i]
        : shuffle(cities.flatMap((c) => c.items))
            .slice(0, 10)
            .map((item) => [
              item.word,
              item.vi,
              shuffle(cities.flatMap((c) => c.items).filter((x) => x.vi !== item.vi))[0].vi,
            ]);
    open(i);
    start(pool.map(([word, answer, wrong]) => ({ word, answer, choices: shuffle([answer, wrong]) })));
  }
  if (quiz)
    return (
      <Round
        quiz={quiz}
        close={() => start(null)}
        finish={(correct) => {
          if (bonusIndex < 0 && weekend && correct > best) {
            saveCoach(username, 'boss-' + week, correct);
            update(correct);
          }
          award({
            type: 'game',
            id:
              bonusIndex >= 0
                ? 'extra-' + bonusIndex + '-vocabulary'
                : weekend
                  ? 'week-' + week + '-boss'
                  : 'practice-vocabulary',
            total: quiz.length,
            correct,
          });
        }}
      />
    );
  return (
    <>
      <div className="lab-note">
        <h2>
          {streak.currentStreak} ngày liên tiếp · {adventure?.coins || 0} xu
        </h2>
        <p>
          Bảo vệ chuỗi giữ số ngày đã học nếu bạn nghỉ đúng một ngày. Tự dùng ở lần học kế tiếp, tối đa một lượt dự
          trữ.
        </p>
        <button disabled={streak.freeze || (adventure?.coins || 0) < 25} onClick={() => award({ type: 'freeze' })}>
          {streak.freeze ? 'Đã trang bị' : 'Đổi 25 xu lấy bảo vệ chuỗi'}
        </button>
        {streak.protectedOn && <small>Lần dùng gần nhất · {streak.protectedOn}</small>}
      </div>
      <h2>Huy hiệu đã nhận · {badges.length}</h2>
      {badges.length ? (
        <div className="lab-line">
          {badges.map((b) => (
            <span className="lab-icon" key={b}>
              🏅 {b}
            </span>
          ))}
        </div>
      ) : (
        <p>Học 7 ngày, nhớ lại 3 từ hoặc vượt Boss để nhận huy hiệu đầu tiên.</p>
      )}
      <h2>Thử thách tích lũy ngày học</h2>
      <div className="lab-line">
        {steps.map((n) => (
          <button
            key={n}
            aria-pressed={n === target}
            onClick={() => {
              set(n);
              saveCoach(username, 'target', n);
            }}
          >
            {count >= n ? '🏅 ' : ''}
            {n} ngày
          </button>
        ))}
      </div>
      <progress className="accent-accent w-full" max={target} value={Math.min(count, target)} />
      <p>
        {count} ngày ghi nhận · {Math.max(0, target - count)} ngày còn lại
      </p>
      <h2>Bản đồ từ vựng · {mastered} từ nhớ lại</h2>
      <p>
        {remembered} lượt nhớ sau ít nhất một ngày ở các mốc 1, 7 và 30 ngày. Chủ đề mở theo số thẻ khác nhau đã nhớ
        sau ít nhất một ngày.
      </p>
      <div className="lab-line">
        {topics.map((t, i) => (
          <button key={t} disabled={mastered < [3, 7, 15][i]} onClick={() => launch(i)}>
            {t} · {[3, 7, 15][i]} từ
          </button>
        ))}
      </div>
      <div className="lab-note">
        <h2>Boss cuối tuần · {best}/10</h2>
        <p>Trả lời đúng ít nhất 7/10 vào thứ Bảy hoặc Chủ nhật để giành huy hiệu tuần và thưởng lần đầu.</p>
        {best >= 7 && <b>🏆 Đã vượt Boss · tuần {week}</b>}
        <button className="primary" onClick={() => launch(-1)}>
          {weekend ? 'Đấu Boss' : 'Đấu thử · không tính hạng'}
        </button>
      </div>
    </>
  );
}
function Round({ quiz, finish, close }) {
  const [answers, set] = useState([]);
  const row = quiz[answers.length];
  const score = answers.filter(Boolean).length;
  return (
    <>
      <h2>
        {score} đúng / {answers.length} đã làm
      </h2>
      {row ? (
        <>
          <strong>{row.word}</strong>
          {row.choices.map((c) => (
            <button
              key={c}
              onClick={() => {
                const next = [...answers, c === row.answer];
                set(next);
                if (next.length === quiz.length) finish(next.filter(Boolean).length);
              }}
            >
              {c}
            </button>
          ))}
        </>
      ) : (
        quiz.map((q, i) => (
          <p key={i}>
            {answers[i] ? '✓' : '✗'} {q.word} · {q.answer}
          </p>
        ))
      )}
      <button onClick={close}>Quay lại thử thách</button>
    </>
  );
}
