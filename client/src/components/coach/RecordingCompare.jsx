import {measure} from '../../utils/measure';
import { useEffect, useState } from 'react';
import { analyzeSpeechPhonetics } from '../../utils/speakingCoachEngine';

function archive(group, action = 'list', entry) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('polyglot-recordings', 1);
    request.onupgradeneeded = () => {
      request.result
        .createObjectStore('clips', { keyPath: 'id', autoIncrement: true })
        .createIndex('group', 'group');
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction('clips', action === 'list' ? 'readonly' : 'readwrite');
      const clips = tx.objectStore('clips');
      if (action === 'save') clips.add({ ...entry, group, time: Date.now() });
      if (action === 'delete') clips.delete(entry.id);
      const list = clips.index('group').getAll(group);
      tx.oncomplete = () => {
        db.close();
        resolve(list.result.reverse());
      };
      tx.onabort = () => {
        db.close();
        reject(tx.error);
      };
    };
  });
}

function Clip({ blob, text, label }) {
  const [url, setUrl] = useState('');
  const [stats, setStats] = useState(null);
  useEffect(() => {
    let live = true;
    setStats(null);
    const src = URL.createObjectURL(blob);
    setUrl(src);
    measure(blob)
      .then((s) => {
        if (live) setStats(s);
      })
      .catch(() => {
        if (live) setStats(false);
      });
    return () => {
      live = false;
      URL.revokeObjectURL(src);
    };
  }, [blob]);
  return (
    <div className="space-y-2">
      <b>{label}</b>
      {stats && (
        <>
          <div className="flex items-center gap-px h-12" aria-hidden="true">
            {stats.bars.map((n, i) => (
              <span
                key={i}
                className="flex-1 rounded-full bg-accent"
                style={{ height: Math.max(3, n * 100) + '%' }}
              />
            ))}
          </div>
          <p>
            {stats.duration.toFixed(1)} giây · {stats.pauses} khoảng nghỉ ≥ 0,3 giây
            {text && ' · ' + Math.round((text.trim().split(/\s+/).length * 60) / stats.duration) + ' từ/phút'}
          </p>
        </>
      )}
      {stats === false && <p>Không phân tích được định dạng âm thanh này.</p>}
      <audio controls className="w-full" src={url || undefined} />
    </div>
  );
}

export default function RecordingCompare({ username, videoId, sentence, language, audioBlob, recognizedText }) {
  const group = JSON.stringify([username, videoId, language, sentence]);
  const [clips, setClips] = useState([]);
  const [period, setPeriod] = useState(30);
  const [choice, setChoice] = useState(null);
  const [model, setModel] = useState(null);
  const [message, setMessage] = useState('');
  const [saved, setSaved] = useState(null);
  const [busy, setBusy] = useState(false);
  const storageError = 'Không thể truy cập kho bản thu trên thiết bị.';
  useEffect(() => {
    let live = true;
    archive(group)
      .then((list) => {
        if (live) setClips(list);
      })
      .catch(() => {
        if (live) setMessage(storageError);
      });
    return () => {
      live = false;
    };
  }, [group]);
  async function update(action, entry) {
    setBusy(true);
    setMessage('');
    try {
      const list = await archive(group, action, entry);
      setClips(list);
      if (action === 'save') setSaved(audioBlob);
      else setSaved(null);
    } catch {
      setMessage(storageError);
    } finally {
      setBusy(false);
    }
  }
  const options = clips.filter((c) => Date.now() - c.time <= period * 86400000);
  const old = options.find((c) => c.id === choice) || options.at(-1);
  const tips =
    language === 'de' && recognizedText
      ? analyzeSpeechPhonetics(sentence, recognizedText).words.filter((w) => w.score < 100)
      : [];
  if (!audioBlob && !clips.length && !message) return null;
  return (
    <div className="rounded-card border border-rule p-4 space-y-4 text-sm">
      <h3 className="font-bold">So sánh giọng đọc</h3>
      <p className="text-muted">
        Dạng sóng và khoảng nghỉ ước tính từ âm lượng. Tốc độ và gợi ý từng từ dựa vào văn bản nhận diện.
      </p>
      {audioBlob && (
        <>
          <Clip blob={audioBlob} text={recognizedText} label="Vừa thu" />
          {!recognizedText && <p>Chưa nhận diện được lời nói. Hãy nghe lại để tự đánh giá.</p>}
          {tips.map((w, i) => (
            <p key={i}>
              <b>{w.original}</b> · {w.score}% khớp · {w.phoneticTip?.mouthTip || 'Thử đọc chậm lại từng âm tiết.'}
            </p>
          ))}
          <button
            className="studio-btn"
            disabled={busy || saved === audioBlob}
            onClick={() => update('save', { blob: audioBlob, text: recognizedText })}
          >
            {saved === audioBlob ? 'Đã lưu' : 'Lưu trên thiết bị'}
          </button>
        </>
      )}
      {model ? (
        <Clip blob={model} text={sentence} label="Giọng tổng hợp" />
      ) : (
        sentence.length <= 200 && (
          <button
            className="studio-btn"
            onClick={async () => {
              setMessage('Đang tải…');
              try {
                const response = await fetch(
                  '/api/tts?' + new URLSearchParams({ text: sentence, lang: language }),
                );
                if (!response.ok || !response.headers.get('content-type')?.startsWith('audio')) throw new Error();
                setModel(await response.blob());
                setMessage('');
              } catch {
                setMessage('Chưa tải được giọng mẫu. Bạn vẫn có thể phát lại video.');
              }
            }}
          >
            Tải mẫu giọng tổng hợp
          </button>
        )
      )}
      {message && <p role="status">{message}</p>}
      {!!clips.length && (
        <>
          <div className="flex gap-2 flex-wrap">
            <select
              aria-label="Khoảng so sánh"
              className="bg-paper p-2 rounded-lg"
              value={period}
              onChange={(e) => setPeriod(+e.target.value)}
            >
              <option value={7}>7 ngày</option>
              <option value={30}>30 ngày</option>
              <option value={999999}>Tất cả</option>
            </select>
            {old ? (
              <select
                aria-label="Bản thu"
                className="bg-paper p-2 rounded-lg"
                value={old.id}
                onChange={(e) => setChoice(+e.target.value)}
              >
                {options.map((c) => (
                  <option key={c.id} value={c.id}>
                    {new Date(c.time).toLocaleString('vi-VN')}
                  </option>
                ))}
              </select>
            ) : (
              'Chưa có bản thu trong khoảng này.'
            )}
          </div>
          {old && (
            <>
              <Clip blob={old.blob} text={old.text} label="Đã lưu" />
              <button
                className="studio-btn"
                disabled={busy}
                onClick={() => {
                  if (confirm('Xóa bản thu đang chọn?')) update('delete', old);
                }}
              >
                Xóa bản thu
              </button>
            </>
          )}
        </>
      )}
    </div>
  );
}
