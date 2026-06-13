'use client';
import { useState, useEffect, useRef } from 'react';
import { WRITING_TASK2_TOPICS } from '@/data/writing_task2_topics';

export function WritingPage() {
  const [selected, setSelected] = useState<number | null>(null);

  if (selected !== null) return <WritingEditor idx={selected} onBack={() => setSelected(null)} />;

  return (
    <div className="space-y-2">
      <h3 className="font-semibold mb-2">✍️ 写作 Task 2 ({WRITING_TASK2_TOPICS.length} 题)</h3>
      {WRITING_TASK2_TOPICS.map((t, i) => (
        <div key={i} onClick={() => setSelected(i)} className="bg-[var(--bg-secondary)] rounded-[var(--radius-lg)] p-3 border border-[var(--border-primary)] cursor-pointer active:scale-[0.98]">
          <h4 className="font-medium text-sm">{t.title}</h4>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">最少 {t.minWords} 词</p>
        </div>
      ))}
    </div>
  );
}

function WritingEditor({ idx, onBack }: { idx: number; onBack: () => void }) {
  const topic = WRITING_TASK2_TOPICS[idx];
  const [text, setText] = useState('');
  const [feedback, setFeedback] = useState<string[]>([]);
  const [seconds, setSeconds] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [timerOn, setTimerOn] = useState(false);

  useEffect(() => {
    // Load saved draft
    try { setText(localStorage.getItem('writing_' + idx) || ''); } catch {}
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [idx]);

  const toggleTimer = () => {
    if (timerOn) {
      if (timerRef.current) clearInterval(timerRef.current);
      setTimerOn(false);
    } else {
      timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000);
      setTimerOn(true);
    }
  };

  const save = () => {
    localStorage.setItem('writing_' + idx, text);
  };

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const fmtTime = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

  const getFeedback = () => {
    if (wordCount < 20) return;
    const sentences = text.split(/[.!?]+/).filter(s => s.trim());
    const avg = sentences.length ? (wordCount / sentences.length).toFixed(1) : '0';
    const hasIntro = /^(In recent years|Nowadays|It is|Some people|There is|With the)/i.test(text.trim());
    const hasConn = /(however|therefore|furthermore|moreover|in addition|on the other|consequently|as a result|for instance|for example)/gi.test(text);
    const hasConc = /(in conclusion|to conclude|to sum up|overall|in summary|ultimately)/gi.test(text);
    const acVocab = text.match(/\b(significant|substantial|considerable|predominantly|consequently|nevertheless|furthermore|moreover|crucial|essential|fundamental|inevitable|controversial|detrimental|beneficial)\b/gi)?.length || 0;

    const items: string[] = [];
    const score = (hasIntro ? 1 : 0) + (hasConn ? 1 : 0) + (hasConc ? 1 : 0) + (acVocab >= 3 ? 1 : 0) + (Number(avg) > 15 && Number(avg) < 25 ? 1 : 0);
    items.push(`📊 预估分数: Band ${Math.min(9, 4 + score)} | 词数: ${wordCount} | 句数: ${sentences.length}`);
    if (hasIntro) items.push('✅ 有明确的引入段落'); else items.push('⚠️ 建议添加引入句');
    if (hasConn) items.push('✅ 使用了连接词增强连贯性'); else items.push('⚠️ 建议多使用连接词');
    if (hasConc) items.push('✅ 有结论段落'); else items.push('⚠️ 建议添加结论段');
    if (acVocab >= 3) items.push(`✅ 使用了 ${acVocab} 个学术词汇`); else items.push('💡 尝试使用学术词汇');
    if (Number(avg) > 15 && Number(avg) < 25) items.push(`✅ 平均句长合理 (~${avg} 词/句)`); else items.push(`⚠️ 平均句长 ${avg} 词/句`);
    setFeedback(items);
  };

  return (
    <div>
      <button onClick={() => { save(); if (timerRef.current) clearInterval(timerRef.current); onBack(); }} className="text-sm text-[var(--brand-primary)] mb-2 flex items-center gap-1">← 返回</button>
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-semibold">{topic.title}</h3>
        <span className={`text-sm font-mono ${seconds > 1200 ? 'text-[var(--color-danger)]' : ''}`}>
          {timerOn ? '🔴' : '⏸️'} {fmtTime}
        </span>
      </div>
      <p className="text-xs text-[var(--text-secondary)] mb-3 leading-relaxed">{topic.prompt}</p>
      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="在此输入你的作文..."
        className="w-full min-h-[200px] p-3 rounded-[var(--radius-lg)] border-2 border-[var(--border-primary)] bg-[var(--bg-primary)] text-sm resize-y focus:border-indigo-400 outline-none"
      />
      <div className="flex justify-between items-center mt-1 mb-2">
        <span className="text-xs text-[var(--text-secondary)]">{wordCount} / {topic.minWords} 词</span>
        <div className="flex gap-2">
          <button onClick={toggleTimer} className="px-3 py-1.5 rounded-[var(--radius-md)] bg-[var(--bg-secondary)] border text-xs">{timerOn ? '停止' : '⏱️ 计时'}</button>
          <button onClick={save} className="px-3 py-1.5 rounded-[var(--radius-md)] bg-[var(--brand-primary)] text-white text-xs active:scale-95 transition-transform hover:bg-[var(--brand-primary-hover)]">💾 保存</button>
        </div>
      </div>
      <button onClick={getFeedback} className="w-full py-2 mb-2 rounded-[var(--radius-lg)] bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-sm active:scale-95">
        🤖 AI 批改建议
      </button>
      {feedback.length > 1 && (
        <div className="p-3 rounded-[var(--radius-lg)] bg-[var(--bg-primary)] border space-y-1">
          {feedback.map((f, i) => (
            <p key={i} className="text-xs text-[var(--text-secondary)]" dangerouslySetInnerHTML={{ __html: f.replace(/✅/g, '<span class="text-[var(--color-success)]">✅</span>').replace(/⚠️/g, '<span class="text-[var(--color-warning)]">⚠️</span>').replace(/💡/g, '<span class="text-[var(--brand-primary)]">💡</span>') }} />
          ))}
        </div>
      )}
    </div>
  );
}
