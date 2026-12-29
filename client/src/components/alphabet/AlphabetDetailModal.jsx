import React, { useState, useRef, useEffect } from 'react';
import {
  Volume2,
  Star,
  Sparkles,
  CheckCircle2,
  Mic,
  X,
  Lightbulb,
  AlertTriangle
} from 'lucide-react';
import { stopCurrentAudio } from '../../utils/pronunciationGuide';
import ModalVoiceTester from './ModalVoiceTester';

export default function AlphabetDetailModal({
  selectedLetter,
  onClose,
  safeHardLetters = [],
  onToggleStar,
  featured5Sounds = [],
  daily5Progress = {},
  onToggleSoundCompleted,
  playingAudioId,
  onPlayLetter,
  onPlayPhonics,
  onPlayWord,
  onOpenReview
}) {
  const [voiceFeedback, setVoiceFeedback] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingWord, setRecordingWord] = useState(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
      }
    };
  }, []);

  if (!selectedLetter) return null;

  const handleTestVoice = (targetWord) => {
    const SpeechRecognition = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SpeechRecognition) {
      setVoiceFeedback({
        status: 'unsupported',
        targetWord,
        message: 'Trình duyệt của bạn hiện chưa hỗ trợ Web Speech API nhận diện giọng nói. Bạn có thể bấm nút bên dưới để tự xác nhận đã đọc to.'
      });
      return;
    }

    if (isRecording) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
      setIsRecording(false);
      setRecordingWord(null);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'de-DE';

      recognition.onstart = () => {
        setIsRecording(true);
        setRecordingWord(targetWord);
        setVoiceFeedback({ status: 'listening', targetWord, message: `Đang nghe… Hãy đọc to từ “${targetWord}”!` });
      };

      recognition.onresult = (event) => {
        const spoken = event.results[0][0].transcript.toLowerCase().trim();
        const target = targetWord.toLowerCase().trim();
        const isMatch = spoken.includes(target) || target.includes(spoken);

        if (isMatch) {
          setVoiceFeedback({
            status: 'correct',
            targetWord,
            message: `Xuất sắc! Bạn đã đọc “${spoken}” chuẩn xác!`
          });
        } else {
          setVoiceFeedback({
            status: 'wrong',
            targetWord,
            message: `Trình duyệt nghe thấy: “${spoken}”. Hãy bấm loa nghe lại rồi thử lại nhé!`
          });
        }
      };

      recognition.onerror = (e) => {
        setIsRecording(false);
        setRecordingWord(null);
        if (e.error === 'not-allowed') {
          setVoiceFeedback({
            status: 'blocked',
            targetWord,
            message: 'Micro đang bị chặn bởi trình duyệt. Vui lòng cho phép quyền truy cập Micro trên thanh địa chỉ, hoặc bấm nút tự xác nhận bên dưới.'
          });
        } else {
          setVoiceFeedback({
            status: 'wrong',
            targetWord,
            message: 'Không thu được âm thanh rõ ràng. Bạn có thể thử lại ở nơi yên tĩnh hơn hoặc bấm tự xác nhận.'
          });
        }
      };

      recognition.onend = () => {
        setIsRecording(false);
        setRecordingWord(null);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      setIsRecording(false);
      setRecordingWord(null);
      setVoiceFeedback({
        status: 'wrong',
        targetWord,
        message: 'Không thể khởi động micro lúc này. Bạn có thể tự đọc to từ mẫu.'
      });
    }
  };

  const handleModalClose = () => {
    stopCurrentAudio();
    setVoiceFeedback(null);
    onClose();
  };

  const isStarred = safeHardLetters.includes(selectedLetter.id);
  const isFeatureItem = featured5Sounds.some(f => f.id === selectedLetter.id);
  const isCompleted = daily5Progress.completedSoundIds?.includes(selectedLetter.id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-scrim overflow-y-auto"
      onClick={handleModalClose}
    >
      <div
        className="studio-sheet p-6 max-w-xl w-full my-auto relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={handleModalClose}
          className="focus-ring absolute top-4 right-4 p-1.5 rounded-card text-muted hover:text-ink hover:bg-paper-2 transition-colors cursor-pointer"
          title="Đóng"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header: Letter, IPA, Star */}
        <div className="flex items-center gap-4 mb-4 pb-4 border-b border-rule">
          <div className="w-16 h-16 rounded-card bg-paper-2 flex items-center justify-center shrink-0">
            <span className="font-display font-normal tracking-tight text-3xl text-ink">
              {selectedLetter.letter.split(' ')[0]}
            </span>
          </div>

          <div className="flex-1 min-w-0 pr-8 sm:pr-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-display font-normal tracking-tight text-xl text-ink">
                Chữ “{selectedLetter.letter}”
              </h3>
              <button
                type="button"
                onClick={(e) => onToggleStar(e, selectedLetter.id)}
                className="focus-ring p-1 rounded-card cursor-pointer transition-colors"
                title={isStarred ? 'Bỏ gắn sao' : 'Gắn sao cần ôn'}
              >
                <Star className={`w-5 h-5 ${isStarred ? 'fill-accent text-accent' : 'text-muted hover:text-ink'}`} />
              </button>

              {isFeatureItem && (
                <button
                  type="button"
                  onClick={(e) => onToggleSoundCompleted(e, selectedLetter.id)}
                  className={`focus-ring px-2 py-1 rounded-card text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap transition-colors cursor-pointer ${
                    isCompleted
                      ? 'bg-success-bg text-success'
                      : 'bg-paper-2 text-ink-2 hover:bg-paper-3'
                  }`}
                  title={isCompleted ? 'Đã hoàn thành âm này hôm nay' : 'Đánh dấu đã hoàn thành'}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{isCompleted ? 'Đã ôn' : 'Đánh dấu ôn'}</span>
                </button>
              )}
            </div>

            <div className="text-xs text-ink-2 mt-1">
              Tên chữ cái: “{selectedLetter.name}”
            </div>
            <div className="text-xs text-muted tabular-nums">
              IPA: {selectedLetter.ipa}
            </div>
            <div className="text-xs text-muted">
              Phát âm tương đương: <strong className="text-ink font-medium">{selectedLetter.viApprox}</strong>
            </div>
          </div>
        </div>

        {/* Dual Audio Pronunciation Modes: Phonics Sound (Primary) vs Letter Name (Spelling) */}
        <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
          {/* Button 1: Phonics Sound (Primary) */}
          <button
            type="button"
            onClick={(e) => onPlayPhonics(e, selectedLetter)}
            className={`focus-ring p-3 rounded-card flex items-center justify-between gap-3 transition-colors cursor-pointer text-left ${
              playingAudioId === `phonics_${selectedLetter.id}` || playingAudioId === selectedLetter.id
                ? 'bg-accent-soft'
                : 'bg-paper-2 hover:bg-paper-3'
            }`}
            title="Nghe âm vị tự nhiên khi ghép vào từ vựng tiếng Đức (Phonics)"
          >
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-ink flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-ink-2 shrink-0" />
                <span className="truncate">Âm vị: {selectedLetter.phonicsSound || selectedLetter.ipa}</span>
              </div>
              <div className="text-[10px] text-muted mt-0.5">
                Khi đọc từ ({selectedLetter.phonicsViApprox || selectedLetter.viApprox})
              </div>
            </div>
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-sm bg-paper-hi text-ink-2 shrink-0">
              Phonics
            </span>
          </button>

          {/* Button 2: Spelling Name */}
          <button
            type="button"
            onClick={(e) => onPlayLetter(e, selectedLetter)}
            className={`focus-ring p-3 rounded-card flex items-center justify-between gap-3 transition-colors cursor-pointer text-left ${
              playingAudioId === `letter_${selectedLetter.id}`
                ? 'bg-accent-soft'
                : 'bg-paper-2 hover:bg-paper-3'
            }`}
            title="Nghe phát âm tên chữ cái khi đánh vần (VD: A, B, C, Ypsilon, Vau…)"
          >
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-ink flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-ink-2 shrink-0" />
                <span className="truncate">Tên chữ: “{selectedLetter.name}”</span>
              </div>
              <div className="text-[10px] text-muted mt-0.5">
                Đánh vần bảng chữ cái
              </div>
            </div>
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-sm bg-paper-hi text-ink-2 tabular-nums shrink-0">
              {selectedLetter.ipa}
            </span>
          </button>
        </div>

        {/* Phonics Pedagogical Note */}
        {selectedLetter.phonicsNote && (
          <div className="mb-3 p-3.5 rounded-card bg-paper-2">
            <div className="flex items-center gap-2 text-xs font-medium text-ink-2 mb-1">
              <Sparkles className="w-4 h-4 text-ink-2 shrink-0" />
              <span>Phân biệt tên chữ & âm vị khi đọc từ:</span>
            </div>
            <p className="text-xs text-ink-2 leading-relaxed">
              {selectedLetter.phonicsNote}
            </p>
          </div>
        )}

        {/* Mouth Position Guidance */}
        <div className="mb-3 p-3.5 rounded-card bg-paper-2">
          <div className="flex items-center gap-2 text-xs font-medium text-ink-2 mb-1">
            <Lightbulb className="w-4 h-4 text-ink-2 shrink-0" />
            <span>Mẹo khẩu hình miệng chuẩn:</span>
          </div>
          <p className="text-xs text-ink-2 leading-relaxed">
            {selectedLetter.mouthTip}
          </p>
        </div>

        {/* Common Mistakes */}
        {selectedLetter.commonMistake && (
          <div className="mb-3 p-3.5 rounded-card bg-warning-bg">
            <div className="flex items-center gap-2 text-xs font-medium text-warning mb-1">
              <AlertTriangle className="w-4 h-4 text-warning shrink-0" />
              <span>Lỗi người học hay gặp:</span>
            </div>
            <p className="text-xs text-ink-2 leading-relaxed">
              {selectedLetter.commonMistake}
            </p>
          </div>
        )}

        {/* Sample Words */}
        <div className="mb-4">
          <div className="text-xs font-medium text-ink mb-2">
            Từ vựng ví dụ thực tế:
          </div>
          <div className="studio-set">
            {selectedLetter.examples?.map((ex, i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-ink">{ex.de}</span>
                    <span className="text-xs text-muted tabular-nums">{ex.ipa}</span>
                  </div>
                  <div className="text-xs text-ink-2">
                    {ex.vi} <span className="text-muted italic">“{ex.phonetic}”</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => onPlayWord(e, ex.de)}
                    className={`focus-ring p-1.5 rounded-card transition-colors cursor-pointer ${
                      playingAudioId === ex.de
                        ? 'bg-accent text-accent-ink'
                        : 'bg-paper-2 hover:bg-paper-3 text-ink-2'
                    }`}
                    title="Nghe từ này"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTestVoice(ex.de)}
                    className={`focus-ring px-2.5 py-1.5 rounded-card text-xs font-medium flex items-center gap-1 whitespace-nowrap transition-colors cursor-pointer ${
                      isRecording && recordingWord === ex.de
                        ? 'bg-error-bg text-error'
                        : 'bg-paper-2 hover:bg-paper-3 text-ink-2'
                    }`}
                    title="Bấm để đọc thử từ này qua micro"
                  >
                    <Mic className="w-3.5 h-3.5" />
                    <span className="text-[11px]">{isRecording && recordingWord === ex.de ? 'Đang nghe…' : 'Đọc thử'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Voice feedback message with self-validation option */}
        <ModalVoiceTester
          voiceFeedback={voiceFeedback}
          setVoiceFeedback={setVoiceFeedback}
        />

        {/* Footer Buttons */}
        <div className="flex items-center justify-between gap-3 pt-3 border-t border-rule">
          <button
            type="button"
            onClick={(e) => onToggleStar(e, selectedLetter.id)}
            className="studio-btn focus-ring"
          >
            <Star className={`w-4 h-4 ${isStarred ? 'fill-accent text-accent' : ''}`} />
            <span>{isStarred ? 'Bỏ đánh dấu chữ khó' : 'Lưu vào bài ôn tập'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              handleModalClose();
              onOpenReview();
            }}
            className="studio-btn-primary focus-ring"
          >
            Vào ôn tập ngay (2p)
          </button>
        </div>
      </div>
    </div>
  );
}
