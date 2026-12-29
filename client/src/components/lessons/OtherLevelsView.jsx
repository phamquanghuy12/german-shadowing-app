import React from 'react';
import { Award, GraduationCap, ArrowRight } from 'lucide-react';

export default function OtherLevelsView({
  activeLevel,
  onSelectLesson,
  setActiveLevel,
  a2PreviewLessons = [],
  englishLessons = []
}) {
  if (activeLevel === 'A2') {
    return (
      <div className="space-y-6">
        <div className="space-y-2 border-b border-rule pb-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-paper-2 px-2 py-0.5 text-[11px] font-medium text-ink-2">
              Trình độ A2
            </span>
            <h2 className="font-display font-normal tracking-tight text-ink text-xl sm:text-2xl">
              Nicos Weg A2: Giao tiếp nâng cao & Công sở
            </h2>
          </div>
          <p className="text-sm text-ink-2 max-w-3xl leading-relaxed">
            Trình độ A2 giúp bạn làm chủ các thì quá khứ (Perfekt, Präteritum), mệnh đề phụ (weil, dass, wenn), so sánh tính từ và hội thoại thường nhật tại Đức. Dưới đây là các bài học mẫu bạn có thể trải nghiệm ngay:
          </p>
        </div>

        {/* A2 Sample Lessons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {a2PreviewLessons.map((lesson) => (
            <button
              type="button"
              key={lesson.id}
              onClick={() => onSelectLesson && onSelectLesson({ videoId: lesson.videoId, language: 'de' })}
              className="group flex flex-col justify-between gap-2 rounded border border-rule bg-paper-hi p-4 text-left transition-colors hover:border-ink focus-ring cursor-pointer"
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="rounded bg-paper-2 px-2 py-0.5 text-[11px] font-medium text-ink-2">
                  DE, A2 chuẩn
                </span>
                <span className="text-xs text-muted font-medium tabular-nums">{lesson.sentencesCount} câu</span>
              </div>
              <h3 className="font-display font-normal tracking-tight text-ink text-lg leading-snug">
                {lesson.title}
              </h3>
              <p className="text-xs text-muted leading-relaxed">
                {lesson.description}
              </p>
              <div className="flex w-full items-center justify-between border-t border-rule pt-2 text-xs font-medium text-ink-2">
                <span>{lesson.author}</span>
                <span className="flex items-center gap-1 group-hover:text-ink transition-colors">
                  Luyện tập ngay
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (activeLevel === 'B1') {
    return (
      <div className="space-y-6">
        <div className="space-y-2 border-b border-rule pb-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-paper-2 px-2 py-0.5 text-[11px] font-medium text-ink-2">
              Trình độ B1
            </span>
            <h2 className="font-display font-normal tracking-tight text-ink text-xl sm:text-2xl">
              Nicos Weg B1 & Deutsch im Job
            </h2>
          </div>
          <p className="text-sm text-ink-2 max-w-3xl leading-relaxed">
            Trình độ B1 chuẩn bị cho bạn chứng chỉ Goethe-Zertifikat B1 hoặc telc Deutsch B1 để xin việc, học nghề (Ausbildung) và định cư tại Đức.
          </p>
        </div>

        <div className="space-y-3 rounded border border-rule bg-paper-2 p-8 text-center">
          <Award className="w-8 h-8 text-muted mx-auto" aria-hidden="true" />
          <h3 className="font-display font-normal tracking-tight text-ink text-lg">Cấp độ B1 đang trong kế hoạch phát hành</h3>
          <p className="text-sm text-muted max-w-md mx-auto">
            Hãy hoàn thành thật tốt 76 tập cấp độ A1 để xây dựng nền tảng từ vựng và ngữ pháp vững chắc trước khi tiến lên B1 nhé!
          </p>
          <button
            type="button"
            onClick={() => setActiveLevel && setActiveLevel('A1')}
            className="studio-btn focus-ring"
          >
            <GraduationCap className="w-4 h-4" aria-hidden="true" />
            <span>Chuyển về học Trình độ A1</span>
          </button>
        </div>
      </div>
    );
  }

  if (activeLevel === 'EN') {
    return (
      <div className="space-y-6">
        <div className="space-y-2 border-b border-rule pb-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-paper-2 px-2 py-0.5 text-[11px] font-medium text-ink-2">
              English Daily
            </span>
            <h2 className="font-display font-normal tracking-tight text-ink text-xl sm:text-2xl">
              Luyện nói đuổi & Nghe chép Tiếng Anh thực tế
            </h2>
          </div>
          <p className="text-sm text-ink-2 max-w-3xl leading-relaxed">
            Các bài học đàm thoại tiếng Anh bản xứ với ngữ điệu chuẩn Anh/Mỹ, phù hợp luyện shadowing và dictation hàng ngày.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {englishLessons.map((lesson) => (
            <button
              type="button"
              key={lesson.id}
              onClick={() => onSelectLesson && onSelectLesson({ videoId: lesson.videoId, language: 'en' })}
              className="group flex flex-col justify-between gap-2 rounded border border-rule bg-paper-hi p-4 text-left transition-colors hover:border-ink focus-ring cursor-pointer"
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="rounded bg-paper-2 px-2 py-0.5 text-[11px] font-medium text-ink-2">
                  EN, English Daily
                </span>
                <span className="text-xs text-muted font-medium tabular-nums">{lesson.sentencesCount} câu</span>
              </div>
              <h3 className="font-display font-normal tracking-tight text-ink text-lg leading-snug">
                {lesson.title}
              </h3>
              <p className="text-xs text-muted leading-relaxed">
                {lesson.description}
              </p>
              <div className="flex w-full items-center justify-between border-t border-rule pt-2 text-xs font-medium text-ink-2">
                <span>{lesson.author}</span>
                <span className="flex items-center gap-1 group-hover:text-ink transition-colors">
                  Luyện tập ngay
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return null;
}
