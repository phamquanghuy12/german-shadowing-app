import { useState } from 'react';
import { aggregate, datesEnding, events, retention } from '../../utils/insights';
import { formatTime } from '../../utils/timeFormat';
import { getDueCards } from '../../utils/flashcards';
const skills = {
  dictation: 'Chép chính tả',
  listening: 'Nghe hiểu',
  reading: 'Đọc',
  vocabulary: 'Từ vựng',
  gender: 'Giống danh từ',
  grammar: 'Ngữ pháp',
  shadowing: 'Nói theo',
  pronunciation: 'Phát âm',
  puzzle: 'Xếp câu',
  recall: 'Nhớ sau 24 giờ',
  boss: 'Boss',
};
const destinations = {
  reading: 'exam',
  dictation: 'coach',
  listening: 'immerse',
  gender: 'speed',
  grammar: 'bank',
  puzzle: 'journey',
  shadowing: 'talk',
  pronunciation: 'speaking_coach',
  vocabulary: 'context',
  recall: 'coach',
};
export default function Report({ username, savedWords, go }) {
  const [length, period] = useState(7);
  const rows = events(username);
  const days = datesEnding(new Date(), length * 2);
  const now = aggregate(rows, days.slice(length)),
    before = aggregate(rows, days.slice(0, length));
  const groups = Object.keys(now.skills)
    .filter((k) => skills[k])
    .sort((a, b) => now.skills[a].avg - now.skills[b].avg);
  const weak = groups[0];
  const due = getDueCards(username, savedWords).length;
  const total = (s) => s.counts.reduce((a, b) => a + b, 0);
  const delta = total(now) - total(before);
  const rate = now.secondsToAnswer;
  return (
    <>
      <div className="lab-line">
        {[7, 30].map((n) => (
          <button key={n} aria-pressed={length === n} onClick={() => period(n)}>
            {n} ngày
          </button>
        ))}
      </div>
      <div className="lab-note">
        <strong>
          {length === 7 ? 'Báo cáo tuần' : 'Báo cáo 30 ngày'} · {days[length]} → {days.at(-1)}
        </strong>
        <h2>
          {total(now)} lượt chấm · {now.counts.filter(Boolean).length} ngày luyện
        </h2>
        <p>
          {delta > 0 ? '+' : ''}
          {delta} lượt so với {length} ngày trước.
        </p>
        <div className="flex h-24 items-end w-full gap-1">
          {now.counts.map((n, i) => (
            <div
              key={i}
              title={days[length + i] + ' · ' + n + ' lượt'}
              className="flex-1 rounded-t-md"
              style={{
                height: Math.max(3, (n * 100) / Math.max(1, ...now.counts)) + '%',
                background: n ? 'var(--color-accent)' : 'var(--color-rule)',
              }}
            />
          ))}
        </div>
        {weak && (
          <p>
            Ưu tiên {skills[weak].toLowerCase()} · {now.skills[weak].avg}% qua {now.skills[weak].n} lượt.
          </p>
        )}
        <button className="primary" onClick={() => go(due ? 'review' : destinations[weak] || 'think')}>
          {due ? 'Ôn ' + due + ' thẻ đến hạn' : 'Luyện ngay'}
        </button>
      </div>
      <div className="grid sm:grid-cols-2 w-full gap-3">
        {[
          [now.seconds ? formatTime(now.seconds) : '—', 'Có âm thanh trong bản thu'],
          [rate == null ? '—' : rate.toFixed(1) + ' giây', 'Phản xạ nói trung bình'],
          [now.speed ? now.speed.toFixed(2) + '×' : '—', 'Tốc độ nghe khi chép đạt ≥80%'],
          [now.used.length, 'Từ đã lưu dùng trong viết hoặc độc thoại'],
        ].map(([value, label]) => (
          <div className="lab-note" key={label}>
            <h2>{value}</h2>
            <small>{label}</small>
          </div>
        ))}
      </div>
      {!!now.used.length && (
        <details>
          <summary>Xem từ đã dùng</summary>
          {now.used.join(' · ')}
        </details>
      )}
      <h2>Tiến bộ theo kỹ năng</h2>
      {!groups.length && <p>Hoàn thành bài luyện có chấm điểm để bắt đầu theo dõi.</p>}
      {groups.map((k) => {
        const item = now.skills[k],
          prev = before.skills[k]?.avg;
        return (
          <div key={k} className="w-full">
            <div className="flex justify-between gap-2">
              <b>
                {skills[k]} · {item.n} lượt
              </b>
              <span>
                {prev != null ? prev + '% → ' : ''}
                {item.avg}%
              </span>
            </div>
            <progress className="w-full accent-accent" value={item.avg} max={100} />
          </div>
        );
      })}
      <h2>Ghi nhớ flashcard · toàn bộ dữ liệu hiện có</h2>
      <div className="grid sm:grid-cols-3 gap-2 w-full">
        {retention(rows).map((r) => (
          <div className="lab-note" key={r.day}>
            <strong>Sau {r.day} ngày</strong>
            <h2>{r.count ? r.pct + '%' : '—'}</h2>
            {r.count ? r.correct + '/' + r.count + ' lượt nhớ' : 'Chưa đủ dữ liệu'}
          </div>
        ))}
      </div>
      <small className="text-muted">
        Khoảng cách hai lần ôn làm tròn theo ngày. Lựa chọn “Lại” tính là chưa nhớ. Thời lượng nói ước tính từ âm
        lượng, có thể gồm tiếng ồn. Phản xạ tính từ lúc bắt đầu đến khi micro nhận tiếng. Từ đã dùng đối chiếu theo
        dạng viết chính xác. Tối đa 300 lượt chấm, 100 lượt phản xạ và 2.000 sự kiện bổ sung gần nhất trên thiết bị.
      </small>
    </>
  );
}
