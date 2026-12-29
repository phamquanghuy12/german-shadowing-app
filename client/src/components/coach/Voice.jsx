import { useEffect, useState, useRef } from 'react';

export default function Voice({ onText, onSpeech }) {
  const [status, setStatus] = useState('');
  const active = useRef(null);
  useEffect(
    () => () => {
      const mic = active.current;
      active.current = null;
      mic?.abort();
    },
    [],
  );
  function listen() {
    if (active.current) return active.current.stop();
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const failed = () => setStatus('Không nhận được tiếng nói. Bạn có thể gõ câu trả lời.');
    if (!Recognition) return failed();
    const mic = new Recognition();
    active.current = mic;
    mic.lang = 'de-DE';
    mic.onspeechstart = () => onSpeech?.();
    mic.onresult = (e) => {
      if (active.current === mic) onText(e.results[0][0].transcript);
    };
    mic.onerror = failed;
    mic.onend = () => {
      active.current = null;
      setStatus((s) => (s === 'Đang nghe…' ? '' : s));
    };
    setStatus('Đang nghe…');
    try {
      mic.start();
    } catch {
      active.current = null;
      failed();
    }
  }
  return (
    <div>
      <button type="button" className="studio-btn" onClick={listen}>
        {active.current ? 'Dừng nghe' : 'Nói tiếng Đức'}
      </button>{' '}
      <span role="status">{status}</span>
    </div>
  );
}
