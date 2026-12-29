import { useState, useEffect } from 'react';
import { installPrompt, installApp } from '../../utils/pwa';
import { readCoach, saveCoach } from '../../utils/coaching';
import { sendProgress, receiveProgress, mergeProgress } from '../../utils/pair';
import { calendar } from './reminder';
import { Listen } from '../lab/shared';

export default function Devices({ username, studyHistory, go }) {
  const [ready, set] = useState(false),
    [available, offer] = useState(Boolean(installPrompt)),
    [online, status] = useState(navigator.onLine);
  const [alarm, update] = useState(() => readCoach(username, 'alarm', ''));
  const [time, change] = useState(alarm || '19:00'),
    [notice, show] = useState('');
  const [lesson, select] = useState('');
  const lessons = studyHistory.filter((h) => h.customLesson?.sentences?.length && h.language === 'de');
  const chosen = lessons.find((h) => h.videoId === lesson);
  useEffect(() => {
    let live = true;
    const refresh = () => {
      offer(Boolean(installPrompt));
      status(navigator.onLine);
    };
    if (import.meta.env.PROD)
      navigator.serviceWorker?.ready.then(() => {
        if (live) set(true);
      });
    const names = ['offline', 'online', 'install-ready', 'appinstalled'];
    names.forEach((name) => window.addEventListener(name, refresh));
    return () => {
      live = false;
      names.forEach((name) => window.removeEventListener(name, refresh));
    };
  }, []);
  async function remind() {
    if (!('Notification' in window) || (await Notification.requestPermission()) !== 'granted')
      return show('Chưa được cấp quyền. Bạn có thể tải lịch bên dưới.');
    saveCoach(username, 'alarm', time);
    update(time);
    show('Đã đặt lời nhắc.');
  }
  return (
    <>
      <div className="lab-note">
        <h2>{online ? 'Đang trực tuyến' : 'Đang ngoại tuyến'}</h2>
        <strong>
          {ready
            ? 'Đã lưu ứng dụng trên thiết bị'
            : import.meta.env.PROD
              ? 'Chờ trình duyệt lưu ứng dụng…'
              : 'Bản phát triển · hãy dùng bản production để cài và lưu ngoại tuyến.'}
        </strong>
        <p>
          Mở ứng dụng một lần khi có mạng. Flashcard, đề luyện, bài ngữ pháp và hội thoại mẫu có thể dùng ngoại tuyến.
          YouTube, AI và nhận diện giọng nói có thể cần mạng. Đọc mẫu cần giọng Đức có sẵn trên thiết bị.
        </p>
        {available ? (
          <button
            onClick={async () => {
              await installApp();
              offer(false);
            }}
          >
            Cài ứng dụng
          </button>
        ) : (
          <small>Nếu trình duyệt hỗ trợ, chọn Cài đặt ứng dụng hoặc Chia sẻ → Thêm vào màn hình chính.</small>
        )}
        <div className="lab-line">
          <button onClick={() => go('review')}>Ôn flashcard</button>
          <button onClick={() => go('transform')}>Biến đổi câu</button>
          <button onClick={() => go('life')}>Hội thoại mẫu</button>
        </div>
      </div>
      <h2>Bản chép cá nhân</h2>
      <p>Các bài có bản chép tiếng Đức bạn tự nhập đã được lưu cùng lịch sử. Không tải video YouTube.</p>
      {lessons.length > 0 && (
        <select value={lesson} aria-label="Bản chép" onChange={(e) => select(e.target.value)}>
          <option value="">Chọn bài</option>
          {lessons.map((h) => (
            <option key={h.videoId} value={h.videoId}>
              {h.title}
            </option>
          ))}
        </select>
      )}
      {chosen && (
        <div className="lab-note max-h-72 overflow-auto">
          {chosen.customLesson.sentences.map((s, i) => (
            <div key={i}>
              {s.text} <Listen text={s.text} />
            </div>
          ))}
        </div>
      )}
      <h2>Nhắc học hằng ngày</h2>
      <div className="lab-line">
        <input type="time" aria-label="Giờ nhắc" value={time} onChange={(e) => change(e.target.value)} />
        <button disabled={!time} onClick={remind}>
          Bật nhắc học
        </button>
        {alarm && (
          <button
            onClick={() => {
              saveCoach(username, 'alarm', '');
              update('');
              show('Đã tắt lời nhắc.');
            }}
          >
            Tắt nhắc lúc {alarm}
          </button>
        )}
      </div>
      <small role="status">{notice}</small>
      <p>
        Thông báo trình duyệt cần ứng dụng đang chạy. Để nhận lời nhắc khi đóng ứng dụng, nhập tệp này vào lịch trên
        máy.
      </p>
      {time && (
        <a className="text-accent underline" download="deutsch.ics" href={calendar(time)}>
          Tải lịch hằng ngày lúc {time}
        </a>
      )}
      <Transfer username={username} />
    </>
  );
}
function Transfer({ username }) {
  const [code, set] = useState(''),
    [input, type] = useState(''),
    [preview, view] = useState(null),
    [error, warn] = useState(''),
    [busy, wait] = useState(false);
  async function run(fn) {
    wait(true);
    warn('');
    try {
      await fn();
    } catch (e) {
      warn(e.message);
    } finally {
      wait(false);
    }
  }
  return (
    <div className="lab-note">
      <h2>Đồng bộ giữa hai thiết bị</h2>
      <p>
        Mở cùng máy chủ Node qua HTTPS trên hai thiết bị. Gửi từ máy đang học rồi nhập mã ở máy kia. Đổi vai để đồng
        bộ ngược. Mã dùng một lần, hết hạn sau 5 phút. Chỉ chia sẻ với thiết bị của bạn.
      </p>
      <small>
        Gộp từ vựng, lịch ôn, tiến độ video thường và số liệu học tập. Giữ lượt ôn mới nhất. Không gửi khóa API, bản
        ghi âm, bản chép riêng, bản nháp hoặc ví xu. Gói mã hóa tối đa 1 MB, lưu tạm trong bộ nhớ máy chủ.
      </small>
      {!crypto.subtle || !username ? (
        <p>Hãy đăng nhập và mở qua HTTPS hoặc localhost.</p>
      ) : (
        <>
          <button disabled={busy} onClick={() => run(async () => set(await sendProgress(username)))}>
            Tạo mã chuyển
          </button>
          {code && <code className="break-all select-all text-lg">{code}</code>}
          <div className="lab-line">
            <input
              autoComplete="off"
              aria-label="Mã chuyển"
              placeholder="Mã từ máy kia"
              value={input}
              onChange={(e) => type(e.target.value.trim())}
            />
            <button
              disabled={busy || !input || !!preview}
              onClick={() => run(async () => view(await receiveProgress(input)))}
            >
              Xem trước
            </button>
          </div>
          {preview && (
            <>
              <p>
                {preview.vocab.length} từ · {preview.history.length} bài · {Object.keys(preview.cards).length} lịch
                ôn. Sau khi gộp, ứng dụng tải lại.
              </p>
              <div className="lab-line">
                <button
                  disabled={busy}
                  onClick={() =>
                    run(() => {
                      mergeProgress(username, preview);
                      location.reload();
                    })
                  }
                >
                  Gộp vào {username}
                </button>
                <button onClick={() => view(null)}>Hủy</button>
              </div>
            </>
          )}
          <p role="status">{error}</p>
        </>
      )}
    </div>
  );
}
