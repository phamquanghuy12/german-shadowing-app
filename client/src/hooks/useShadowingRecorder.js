import { useState, useRef, useEffect, useCallback } from 'react';

import {measure} from '../utils/measure';
import {track,activeWords} from '../utils/insights';

export function useShadowingRecorder(language = 'de', username, free=false) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recognizedText, setRecognizedText] = useState('');
  const [isSpeechSupported, setIsSpeechSupported] = useState(true);

  const mediaRecorderRef = useRef(null);
  const url = useRef(null);
  const generation = useRef(0);
  const [audioBlob, setBlob] = useState(null);
  const timerRef = useRef(null);
  const recognitionRef = useRef(null);
  const isRecordingRef = useRef(false);
  const accumulatedTranscriptRef = useRef('');
  const retryCountRef = useRef(0);
  const retryTimeoutRef = useRef(null);

  // Speech Recognition initialization
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSpeechSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.lang = language === 'de' ? 'de-DE' : 'en-US';

    let prefix = '';
    recognition.onstart = () => {prefix=accumulatedTranscriptRef.current};
    recognition.onresult = (event) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = 0; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript + ' ';
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      const combined = (prefix + ' ' + finalTranscript + interimTranscript).trim();
      if (combined) {
        retryCountRef.current = 0;
        accumulatedTranscriptRef.current = combined;
        setRecognizedText(combined);
      }
    };

    recognition.onerror = (event) => {
      console.warn('Speech recognition status:', event.error);
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        retryCountRef.current = 3;
        return;
      }
      if (event.error === 'no-speech' && isRecordingRef.current && retryCountRef.current < 3) {
        retryCountRef.current += 1;
        clearTimeout(retryTimeoutRef.current);
        retryTimeoutRef.current = setTimeout(() => {
          if (isRecordingRef.current && recognitionRef.current) {
            try {
              recognitionRef.current.start();
            } catch (e) {}
          }
        }, 500);
      }
    };

    recognition.onend = () => {
      if (isRecordingRef.current && retryCountRef.current < 3) {
        retryCountRef.current += 1;
        clearTimeout(retryTimeoutRef.current);
        retryTimeoutRef.current = setTimeout(() => {
          if (isRecordingRef.current && recognitionRef.current) {
            try {
              recognitionRef.current.start();
            } catch (e) {}
          }
        }, 500);
      }
    };

    recognitionRef.current = recognition;
  }, [language]);

  const resetAudio = useCallback(() => {
    generation.current++;
    isRecordingRef.current = false;
    clearTimeout(retryTimeoutRef.current);
    clearInterval(timerRef.current);
    retryCountRef.current = 0;
    const recorder = mediaRecorderRef.current;
    if (recorder?.state === 'recording') recorder.stop();
    recorder?.stream.getTracks().forEach((track) => track.stop());
    recognitionRef.current?.abort();
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = null;
    setAudioUrl(null);
    setBlob(null);
    setRecognizedText('');
    accumulatedTranscriptRef.current = '';
    setRecordSeconds(0);
    setIsRecording(false);
  }, []);

  useEffect(() => resetAudio, [resetAudio, language]);

  const startRecording = useCallback(async () => {
    resetAudio();
    const id = generation.current;
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (id !== generation.current) {
        stream.getTracks().forEach((t) => t.stop());
        return false;
      }
      const chunks = [];
      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (id !== generation.current || !chunks.length) return;
        const blob = new Blob(chunks, { type: chunks[0].type || recorder.mimeType });
        if(username && language==='de')measure(blob).then(({voiced})=>{
          if(voiced>0)track(username,{voiced});
        }).catch(()=>{});
        setBlob(blob);
        url.current = URL.createObjectURL(blob);
        setAudioUrl(url.current);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      isRecordingRef.current = true;
      timerRef.current = setInterval(() => setRecordSeconds((n) => n + 1), 1000);
      try {
        recognitionRef.current?.start();
      } catch {}
      return true;
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      if (id === generation.current) alert('Không thể ghi âm. Hãy kiểm tra quyền micro và trình duyệt.');
      return false;
    }
  }, [resetAudio,username,language]);

  const stopRecording = useCallback((onSettled) => {
    if (!isRecordingRef.current) return;
    const id = generation.current;
    isRecordingRef.current = false;
    clearTimeout(retryTimeoutRef.current);
    clearInterval(timerRef.current);
    if (mediaRecorderRef.current?.state === 'recording') mediaRecorderRef.current.stop();
    setIsRecording(false);
    try {
      recognitionRef.current?.stop();
    } catch {}
    setTimeout(() => {
      if(id===generation.current && free) activeWords(username, accumulatedTranscriptRef.current);
      if (id === generation.current && typeof onSettled === 'function')
        onSettled(accumulatedTranscriptRef.current.trim());
    }, 400);
  }, [free,username]);

  return {
    audioBlob,
    isRecording,
    audioUrl,
    recordSeconds,
    recognizedText,
    isSpeechSupported,
    startRecording,
    stopRecording,
    resetAudio,
    accumulatedTranscriptRef,
  };
}
