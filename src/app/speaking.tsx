'use client';

import { useState, useRef, useEffect } from 'react';
import { SPEAKING_TOPICS } from '@/data/speaking_topics';

export function SpeakingPage() {
  const [selected, setSelected] = useState<number | null>(null);
  if (selected !== null) return <SpeakingPractice idx={selected} onBack={() => setSelected(null)} />;

  return (
    <div className="space-y-2">
      <h3 className="font-semibold mb-2">🗣️ 口语 Part 2 ({SPEAKING_TOPICS.length} 题)</h3>
      <p className="text-xs text-[var(--text-secondary)] mb-2">每道题均支持 🎧 真人朗读题目要求</p>
      {SPEAKING_TOPICS.map((t, i) => (
        <div key={i} onClick={() => setSelected(i)} className="bg-[var(--bg-secondary)] rounded-[var(--radius-lg)] p-3 border border-[var(--border-primary)] cursor-pointer active:scale-[0.98]">
          <h4 className="font-medium text-sm">{t.title}</h4>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">{t.duration} 秒 · 准备 60 秒</p>
        </div>
      ))}
    </div>
  );
}

function SpeakingPractice({ idx, onBack }: { idx: number; onBack: () => void }) {
  const topic = SPEAKING_TOPICS[idx];
  const [phase, setPhase] = useState<'prep' | 'speak' | 'done'>('prep');
  const [prepLeft, setPrepLeft] = useState(60);
  const [speakLeft, setSpeakLeft] = useState(topic.duration);
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [playingPrompt, setPlayingPrompt] = useState(false);
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const chunks = useRef<Blob[]>([]);
  const prepTimer = useRef<NodeJS.Timeout | null>(null);
  const speakTimer = useRef<NodeJS.Timeout | null>(null);
  const promptAudioRef = useRef<HTMLAudioElement | null>(null);

  const audioFile = `/audio/speaking/speaking_${String(idx).padStart(2, '0')}.mp3`;

  const playPrompt = () => {
    if (promptAudioRef.current) {
      promptAudioRef.current.play();
      setPlayingPrompt(true);
    }
  };

  useEffect(() => {
    prepTimer.current = setInterval(() => {
      setPrepLeft(p => {
        if (p <= 1) {
          clearInterval(prepTimer.current!);
          setPhase('speak');
          speakTimer.current = setInterval(() => {
            setSpeakLeft(s => {
              if (s <= 1) { clearInterval(speakTimer.current!); stopRecording(); setPhase('done'); return 0; }
              return s - 1;
            });
          }, 1000);
          return 0;
        }
        return p - 1;
      });
    }, 1000);
    return () => {
      if (prepTimer.current) clearInterval(prepTimer.current);
      if (speakTimer.current) clearInterval(speakTimer.current);
      stopRecording();
    };
  }, []);

  const startRecording = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.current = s;
      chunks.current = [];
      mediaRecorder.current = new MediaRecorder(s);
      mediaRecorder.current.ondataavailable = e => chunks.current.push(e.data);
      mediaRecorder.current.onstop = () => {
        const blob = new Blob(chunks.current, { type: 'audio/webm' });
        setAudioUrl(URL.createObjectURL(blob));
      };
      mediaRecorder.current.start();
      setRecording(true);
    } catch { alert('无法访问麦克风'); }
  };

  const stopRecording = () => {
    if (mediaRecorder.current?.state === 'recording') mediaRecorder.current.stop();
    setRecording(false);
    if (stream.current) { stream.current.getTracks().forEach(t => t.stop()); stream.current = null; }
  };

  const cleanUp = () => {
    if (prepTimer.current) clearInterval(prepTimer.current);
    if (speakTimer.current) clearInterval(speakTimer.current);
    stopRecording();
    onBack();
  };

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div>
      <button onClick={cleanUp} className="text-sm text-[var(--brand-primary)] mb-2 flex items-center gap-1">← 返回</button>
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold">{topic.title}</h3>
        <button
          onClick={playPrompt}
          className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-[var(--brand-primary)] text-white text-xs font-medium active:scale-95 transition-transform hover:bg-[var(--brand-primary-hover)]"
        >
          {playingPrompt ? '⏸️' : '🎧'} 听题
        </button>
        <audio
          ref={promptAudioRef}
          src={audioFile}
          onEnded={() => setPlayingPrompt(false)}
          className="hidden"
        />
      </div>

      <div className="text-sm leading-relaxed p-3 rounded-[var(--radius-md)] bg-[var(--bg-primary)] border mb-3 whitespace-pre-line">
        {topic.prompt}
      </div>

      <div className={`text-4xl font-bold text-center py-3 font-mono ${phase === 'prep' && prepLeft <= 10 ? 'text-[var(--color-danger)]' : ''} ${phase === 'speak' && speakLeft <= 20 ? 'text-[var(--color-danger)]' : ''}`}>
        {phase === 'prep' ? fmt(prepLeft) : fmt(speakLeft)}
      </div>
      <p className="text-center text-xs text-[var(--text-secondary)] mb-4">
        {phase === 'prep' ? '准备阶段 · 可点击 🎧 听题' : phase === 'speak' ? '录音阶段' : '完成！'}
      </p>

      {phase === 'speak' && (
        <div className="flex justify-center mb-3">
          <button
            onClick={() => recording ? stopRecording() : startRecording()}
            className={`w-16 h-16 rounded-full border-4 flex items-center justify-center transition-all active:scale-95 ${
              recording ? 'border-[var(--color-danger)] bg-red-400/20 animate-pulse-ring' : 'border-[var(--color-danger)]/50'
            }`}
          >
            <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current text-[var(--color-danger)]">
              <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
              <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
            </svg>
          </button>
        </div>
      )}
      <p className="text-center text-xs text-[var(--text-secondary)]">
        {recording ? '🔴 正在录音...' : phase === 'prep' ? '准备阶段结束后开始录音' : phase === 'done' ? '录音已结束' : '点击按钮开始录音'}
      </p>

      {audioUrl && (
        <div className="mt-3 p-3 rounded-[var(--radius-lg)] bg-[var(--bg-secondary)] border">
          <audio controls src={audioUrl} className="w-full mb-2" />
          <p className="text-xs text-[var(--text-secondary)] text-center">录音回放 (保存在本地)</p>
        </div>
      )}
    </div>
  );
}
