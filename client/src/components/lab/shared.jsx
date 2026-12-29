import { useEffect, useState, useRef } from 'react';
import { getUserGeminiKey } from '../../utils/userStorage';
import { record } from './practice';
import { useSpeech } from '../adventure/gameKit';

export function useTutor(username) {
  const [result, set] = useState(null),
    [busy, loading] = useState(false),
    [error, warn] = useState('');
  const request = useRef(null);
  useEffect(() => () => request.current?.abort(), []);
  function reset() {
    request.current?.abort();
    request.current = null;
    set(null);
    warn('');
    loading(false);
  }
  async function ask(task, data) {
    reset();
    const controller = new AbortController();
    request.current = controller;
    loading(true);
    try {
      const key = getUserGeminiKey(username);
      const response = await fetch('/api/ai/tutor', {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json', ...(key ? { 'x-gemini-api-key': key } : {}) },
        body: JSON.stringify({ task, input: JSON.stringify(data) }),
      });
      if (!response.ok)
        throw Error(
          response.status === 503
            ? 'Cần khóa Gemini trong cài đặt hoặc trên máy chủ.'
            : 'Không nhận được phản hồi. Kiểm tra kết nối và khóa Gemini.',
        );
      const reply = await response.json();
      if (controller.signal.aborted) return;
      if (['write', 'talk', 'think', 'sentence'].includes(task))
        for (const kind of new Set(reply.errors)) record(username, kind, data.text || '', false);
      set(reply);
      return reply;
    } catch (e) {
      if (!controller.signal.aborted) warn(e.message);
    } finally {
      if (request.current === controller) loading(false);
    }
  }
  const status = (
    <div className="text-xs text-muted" role="status">
      {busy
        ? 'Đang phân tích…'
        : error || 'Khi dùng AI, nội dung bài làm được gửi đến Gemini qua máy chủ. Hãy dùng thông tin giả định.'}
    </div>
  );
  return { result, busy, ask, reset, status };
}
export function Listen({ text, label = 'Nghe mẫu', rate = 0.87, onEnd }) {
  const { speak } = useSpeech();
  const [failed, set] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => {
          set(false);
          const fail = () => {
            set(true);
            onEnd?.();
          };
          if (!speak(text, { rate, onEnd, onError: fail })) fail();
        }}
      >
        {label}
      </button>
      {failed && <small>Không có giọng đọc khả dụng.</small>}
    </>
  );
}
export function Feedback({ result }) {
  return (
    result && (
      <div className="lab-note whitespace-pre-wrap">
        <strong>Nhận xét · Gemini</strong>
        <p>{result.feedback}</p>
        {result.model && (
          <>
            <p lang="de" className="font-medium">
              {result.model}
            </p>
            <Listen text={result.model} />
          </>
        )}
      </div>
    )
  );
}
