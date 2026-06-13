'use client';

import { useState, useRef } from 'react';
import { READING_PASSAGES } from '@/data/reading_passages';

export function ReadingPage() {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  if (selectedIdx !== null) {
    const passage = READING_PASSAGES[selectedIdx];
    const audioFile = `/audio/reading/reading_${String(selectedIdx).padStart(2, '0')}.mp3`;

    return (
      <div>
        <button onClick={() => { setSelectedIdx(null); setAnswers({}); setSubmitted(false); setPlaying(false); }} className="text-sm text-[var(--brand-primary)] mb-3 flex items-center gap-1">← 返回</button>

        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold">{passage.title}</h3>
          <div className="flex items-center gap-2">
            <audio ref={audioRef} src={audioFile} onEnded={() => setPlaying(false)} className="hidden" />
            <button
              onClick={() => {
                if (playing) {
                  audioRef.current?.pause();
                  setPlaying(false);
                } else {
                  audioRef.current?.play();
                  setPlaying(true);
                }
              }}
              className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-[var(--brand-primary)] text-white text-xs font-medium active:scale-95 transition-transform hover:bg-[var(--brand-primary-hover)]"
            >
              {playing ? '⏸️ 暂停' : '🎧 听朗读'}
            </button>
          </div>
        </div>

        <div className="text-sm leading-relaxed p-3 rounded-[var(--radius-md)] bg-[var(--bg-primary)] max-h-64 overflow-y-auto mb-3 border border-[var(--border-primary)]">
          {passage.text}
        </div>

        <div className="space-y-4">
          {passage.questions.map((q, qi) => (
            <div key={qi}>
              <p className="text-sm font-medium mb-1.5">{qi + 1}. {q.q}</p>
              <div className="space-y-1.5">
                {q.a.map((opt, ai) => (
                  <button
                    key={ai}
                    onClick={() => !submitted && setAnswers(a => ({ ...a, [qi]: ai }))}
                    disabled={submitted}
                    className={`w-full text-left p-2.5 rounded-[var(--radius-md)] border text-sm transition-all ${
                      submitted && ai === q.correct ? 'border-[var(--color-success)] bg-emerald-400/10 text-[var(--color-success)]' :
                      submitted && ai === answers[qi] && ai !== q.correct ? 'border-[var(--color-danger)] bg-red-400/10 text-[var(--color-danger)]' :
                      answers[qi] === ai ? 'border-indigo-400 bg-indigo-400/10' :
                      'border-[var(--border-primary)]'
                    }`}
                  >
                    {String.fromCharCode(65 + ai)}. {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {!submitted ? (
          <button onClick={() => setSubmitted(true)} className="w-full mt-3 py-2.5 rounded-[var(--radius-lg)] bg-[var(--brand-primary)] text-white font-medium text-sm active:scale-95">
            提交答案 ✅
          </button>
        ) : (
          <p className="text-center text-sm mt-3 font-medium">
            得分：{passage.questions.filter((q, qi) => answers[qi] === q.correct).length} / {passage.questions.length}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <h3 className="font-semibold mb-2">📖 阅读理解 ({READING_PASSAGES.length} 篇)</h3>
      <p className="text-xs text-[var(--text-secondary)] mb-2">每篇均支持 🎧 真人朗读</p>
      {READING_PASSAGES.map((p, i) => (
        <div key={i} onClick={() => setSelectedIdx(i)} className="bg-[var(--bg-secondary)] rounded-[var(--radius-lg)] p-3 border border-[var(--border-primary)] cursor-pointer active:scale-[0.98] transition-transform">
          <h4 className="font-medium text-sm">{p.title}</h4>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">{p.questions.length} 题 · 含真人朗读</p>
        </div>
      ))}
    </div>
  );
}
