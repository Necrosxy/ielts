'use client';

import { useState, useRef } from 'react';
import { LISTENING_DICTATION } from '@/data/listening_dictation';

export function ListeningPage() {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [voiceMode, setVoiceMode] = useState<'ai' | 'human'>('human');
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const item = LISTENING_DICTATION[idx % LISTENING_DICTATION.length];
  const audioFile = `/audio/listening_${String(idx % LISTENING_DICTATION.length).padStart(2, '0')}.mp3`;
  const hasHumanAudio = true; // 所有 40 题都有真人音频

  const play = () => {
    if (voiceMode === 'human' && hasHumanAudio) {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play();
        setPlaying(true);
      }
    } else {
      // Fallback to browser TTS
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(item.script);
        u.lang = 'en-US';
        u.rate = 0.85;
        u.pitch = 1;
        u.onend = () => setPlaying(false);
        window.speechSynthesis.speak(u);
        setPlaying(true);
      }
    }
  };

  const stop = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setPlaying(false);
  };

  const check = () => {
    stop();
    setChecked(true);
  };

  const next = () => {
    setIdx(i => i + 1);
    setAnswers([]);
    setChecked(false);
    setPlaying(false);
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.currentTime = 0; }
  };

  const scriptParts = item.script.split(' ');
  const blankPositions = new Set(item.blanks.map(b => b.pos));
  const correctCount = item.blanks.filter((b, i) =>
    (answers[i] || '').trim().toLowerCase() === b.answer.toLowerCase()
  ).length;

  return (
    <div>
      <div className="bg-[var(--bg-secondary)] rounded-[var(--radius-lg)] p-4 border border-[var(--border-primary)] mb-3">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold">🎧 听力填空 #{idx + 1} / {LISTENING_DICTATION.length}</h3>
          {/* Voice mode toggle */}
          <div className="flex items-center gap-1 bg-[var(--bg-primary)] rounded-full p-0.5">
            <button
              onClick={() => setVoiceMode('human')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                voiceMode === 'human' ? 'bg-[var(--brand-primary)] text-white' : 'text-[var(--text-secondary)]'
              }`}
            >
              🎙️ 真人
            </button>
            <button
              onClick={() => setVoiceMode('ai')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                voiceMode === 'ai' ? 'bg-[var(--brand-primary)] text-white' : 'text-[var(--text-secondary)]'
              }`}
            >
              🤖 合成
            </button>
          </div>
        </div>

        {/* Playback controls */}
        <div className="flex items-center gap-3 mb-3">
          <button
            onClick={play}
            disabled={checked}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--brand-primary)] text-white text-sm font-medium active:scale-95 transition-transform disabled:opacity-50"
          >
            {playing ? '⏸️ 暂停' : '▶️ 播放'}
          </button>
          {playing && (
            <button onClick={stop} className="text-xs text-[var(--text-secondary)]">
              停止
            </button>
          )}
          {voiceMode === 'human' && (
            <span className="text-xs text-[var(--color-success)] flex items-center gap-1">
              ✅ AI 真人语音
            </span>
          )}
          {/* Hidden audio element for human voice */}
          <audio
            ref={audioRef}
            src={audioFile}
            onEnded={() => setPlaying(false)}
            onError={() => setPlaying(false)}
            className="hidden"
          />
        </div>

        {/* Script with blanks */}
        <div className="text-sm leading-relaxed p-3 rounded-[var(--radius-md)] bg-[var(--bg-primary)]">
          {scriptParts.map((word, i) => (
            <span key={i}>
              {blankPositions.has(i) ? (
                <span
                  className={`inline-block min-w-[60px] border-b-2 border-dashed text-center font-medium mx-0.5 ${
                    checked
                      ? answers[item.blanks.findIndex(b => b.pos === i)]?.trim().toLowerCase() ===
                        item.blanks.find(b => b.pos === i)!.answer.toLowerCase()
                        ? 'border-[var(--color-success)] text-[var(--color-success)]'
                        : 'border-[var(--color-danger)] text-[var(--color-danger)]'
                      : 'border-indigo-400 text-[var(--brand-primary)]'
                  }`}
                >
                  {checked ? (answers[item.blanks.findIndex(b => b.pos === i)] || '?') : '_____'}
                </span>
              ) : (
                <span>{word} </span>
              )}
            </span>
          ))}
        </div>
      </div>

      {/* Answer inputs */}
      <div className="flex gap-2 flex-wrap mb-3">
        {item.blanks.map((b, i) => (
          <input
            key={i}
            type="text"
            value={answers[i] || ''}
            onChange={e => {
              const a = [...answers];
              a[i] = e.target.value;
              setAnswers(a);
            }}
            placeholder={b.answer.length > 5 ? `${b.answer.length} 个字符` : `___`}
            disabled={checked}
            className={`flex-1 min-w-[100px] p-2.5 rounded-[var(--radius-md)] border-2 text-sm bg-[var(--bg-primary)] text-[var(--text-primary)] ${
              checked
                ? answers[i]?.trim().toLowerCase() === b.answer.toLowerCase()
                  ? 'border-[var(--color-success)]'
                  : 'border-[var(--color-danger)]'
                : 'border-[var(--border-primary)] focus:border-indigo-400'
            }`}
          />
        ))}
      </div>

      {!checked ? (
        <button
          onClick={check}
          className="w-full py-2.5 rounded-[var(--radius-lg)] bg-[var(--brand-primary)] text-white font-medium text-sm active:scale-95"
        >
          提交 ✅
        </button>
      ) : (
        <div>
          <p className="text-center text-sm mb-2">
            {correctCount}/{item.blanks.length} 正确
            {correctCount === item.blanks.length ? ' 🎉' : ''}
          </p>
          <button
            onClick={next}
            className="w-full py-2.5 rounded-[var(--radius-lg)] bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-sm font-medium active:scale-95"
          >
            下一题 ⏭️
          </button>
        </div>
      )}

      {checked && (
        <div className="mt-3 p-3 rounded-[var(--radius-lg)] bg-[var(--bg-primary)] border">
          <p className="text-xs text-[var(--text-secondary)] mb-1">📝 正确答案：</p>
          {item.blanks.map((b, i) => (
            <p key={i} className="text-xs">
              {i + 1}. <span className="text-[var(--color-success)] font-medium">{b.answer}</span>
              {answers[i]?.trim().toLowerCase() !== b.answer.toLowerCase() && (
                <span className="text-[var(--color-danger)] ml-2">（你的答案: {answers[i] || '未填'}）</span>
              )}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
