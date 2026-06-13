'use client';

import { useState, useEffect } from 'react';
import { WORD_LISTS } from '@/data/word_lists';
import { ListeningPage } from './listening';
import { ReadingPage } from './reading';
import { WritingPage } from './writing';
import { SpeakingPage } from './speaking';

// SVG Icons as components
const Icon = {
  home: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  vocab: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg>,
  listen: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6"><path d="M3 18v-6a9 9 0 0118 0v6"/><path d="M21 19a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3zM3 19a2 2 0 002 2h1a2 2 0 002-2v-3a2 2 0 00-2-2H3z"/></svg>,
  read: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>,
  write: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6"><path d="M17 3a2.85 2.85 0 114 4L7.5 20.5 2 22l1.5-5.5z"/></svg>,
  speak: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6"><path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"/><path d="M19 10v2a7 7 0 01-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>,
};

type Page = 'home' | 'vocab' | 'listening' | 'reading' | 'writing' | 'speaking';

function loadState() {
  if (typeof window === 'undefined') return null;
  try { return JSON.parse(localStorage.getItem('ielts_v3') || 'null'); } catch { return null; }
}
function saveState(s: Record<string, unknown>) {
  localStorage.setItem('ielts_v3', JSON.stringify(s));
}

export default function HomePage() {
  const [page, setPage] = useState<Page>('home');
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const dark = document.documentElement.classList.contains('dark');
    setIsDark(dark);
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    try { localStorage.setItem('ielts-theme', next ? 'dark' : 'light'); } catch {}
  };
  const [streak, setStreak] = useState(0);
  const [vocabProgress, setVocabProgress] = useState<Record<string, { level: number; fav: boolean; lastReview: number | null }>>({});
  const [quizHistory, setQuizHistory] = useState<Array<{ date: number; score: number; total: number }>>([]);

  useEffect(() => {
    const saved = loadState();
    if (saved) {
      setStreak(saved.streak || 0);
      setVocabProgress(saved.vocabProgress || {});
      setQuizHistory(saved.quizHistory || []);
    }
    const today = new Date().toDateString();
    const last = saved?.lastVisit ? new Date(saved.lastVisit) : null;
    let newStreak = 1;
    if (last) {
      const diff = Math.floor((Date.now() - last.getTime()) / 86400000);
      if (diff === 1) newStreak = (saved.streak || 0) + 1;
      else if (diff > 1) newStreak = 1;
      else newStreak = saved.streak || 1;
    }
    setStreak(newStreak);
    saveState({ ...saved, lastVisit: today, streak: newStreak });
  }, []);

  const persist = (updates: Record<string, unknown>) => {
    const saved = loadState() || {};
    saveState({ ...saved, ...updates });
  };

  const totalWords = Object.keys(vocabProgress).length;
  const quizzes = quizHistory.slice(-10);
  const avgScore = quizzes.length ? Math.round(quizzes.reduce((s, q) => s + q.score / q.total, 0) / quizzes.length * 100) : 0;
  const allCats = Object.keys(WORD_LISTS);
  const completedCats = allCats.filter(cat => {
    const words = WORD_LISTS[cat as keyof typeof WORD_LISTS];
    return (words as Array<{ en: string }>).every(w => (vocabProgress[w.en]?.level || 0) >= 3);
  }).length;

  return (
    <div className="flex flex-col min-h-screen">
      <header className="px-4 py-3 border-b border-[var(--border-primary)] flex items-center justify-between sticky top-0 glass z-10">
        <h1 className="text-lg font-bold bg-gradient-to-r from-indigo-500 to-pink-500 bg-clip-text text-transparent">
          📚 Learn IELTS
        </h1>
        <div className="flex items-center gap-3">
        <button
          onClick={toggleTheme}
          className="w-8 h-8 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center text-sm active:scale-90 transition-transform"
          aria-label="切换主题"
        >
          {isDark ? '🌙' : '☀️'}
        </button>
        <span className="text-sm text-[var(--color-warning)] flex items-center gap-1">🔥 {streak} 天</span>
      </div>
      </header>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        {page === 'home' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <StatCard label="已学词汇" value={totalWords} color="text-[var(--brand-primary)]" />
              <StatCard label="测验正确率" value={`${avgScore}%`} color="text-teal-400" />
              <StatCard label="完成词表" value={`${completedCats}/${allCats.length}`} color="text-[var(--color-success)]" />
              <StatCard label="连续打卡" value={streak} color="text-[var(--color-warning)]" />
            </div>
            <Card onClick={() => setPage('vocab')}>
              <h3 className="font-semibold">📝 词汇学习</h3>
              <p className="text-sm text-[var(--text-secondary)] mt-1">闪卡记忆 + 测验模式，{totalWords} 个雅思核心词汇</p>
              <div className="mt-2 h-1.5 rounded-full bg-[var(--border-primary)]">
                <div className="h-full rounded-full bg-[var(--brand-primary)] transition-all" style={{ width: `${allCats.length ? completedCats / allCats.length * 100 : 0}%` }} />
              </div>
            </Card>
            <Card onClick={() => setPage('listening')}>
              <h3 className="font-semibold">🎧 听力填空</h3>
              <p className="text-sm text-[var(--text-secondary)] mt-1">40 道听写练习，训练关键词捕捉</p>
            </Card>
            <Card onClick={() => setPage('reading')}>
              <h3 className="font-semibold">📖 阅读理解</h3>
              <p className="text-sm text-[var(--text-secondary)] mt-1">21 篇雅思风格短文 + 选择题</p>
            </Card>
            <Card onClick={() => setPage('writing')}>
              <h3 className="font-semibold">✍️ 写作练习</h3>
              <p className="text-sm text-[var(--text-secondary)] mt-1">20 道 Task 2 大作文题目 + AI 评估</p>
            </Card>
            <Card onClick={() => setPage('speaking')}>
              <h3 className="font-semibold">🗣️ 口语练习</h3>
              <p className="text-sm text-[var(--text-secondary)] mt-1">30 个 Part 2 话题卡片 + 录音</p>
            </Card>
          </div>
        )}

        {page === 'vocab' && <VocabPage vocabProgress={vocabProgress} setVocabProgress={setVocabProgress} quizHistory={quizHistory} setQuizHistory={setQuizHistory} persist={persist} />}
        {page === 'listening' && <ListeningPage />}
        {page === 'reading' && <ReadingPage />}
        {page === 'writing' && <WritingPage />}
        {page === 'speaking' && <SpeakingPage />}
      </div>

      <nav className="border-t border-[var(--border-primary)] flex safe-bottom sticky bottom-0 glass z-10">
        {[
          { p: 'home' as Page, label: '首页', icon: Icon.home },
          { p: 'vocab' as Page, label: '词汇', icon: Icon.vocab },
          { p: 'listening' as Page, label: '听力', icon: Icon.listen },
          { p: 'reading' as Page, label: '阅读', icon: Icon.read },
          { p: 'writing' as Page, label: '写作', icon: Icon.write },
          { p: 'speaking' as Page, label: '口语', icon: Icon.speak },
        ].map(({ p, label, icon }) => (
          <button
            key={p}
            onClick={() => setPage(p)}
            className={`flex-1 flex flex-col items-center justify-center py-2 gap-0.5 text-xs transition-colors ${
              page === p ? 'text-[var(--brand-primary)]' : 'text-[var(--text-secondary)]'
            }`}
          >
            {icon}
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div className="bg-[var(--bg-secondary)] rounded-[var(--radius-lg)] p-3 text-center border border-[var(--border-primary)] animate-fade-in-up">
      <div className={`text-2xl font-extrabold ${color}`}>{value}</div>
      <div className="text-xs text-[var(--text-secondary)] mt-0.5">{label}</div>
    </div>
  );
}

function Card({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) {
  return (
    <div
      onClick={onClick}
      className={`bg-[var(--bg-secondary)] rounded-[var(--radius-lg)] p-4 border border-[var(--border-primary)] hover:border-[var(--brand-primary)]/20 transition-all duration-200 hover:shadow-[var(--shadow-md)] ${onClick ? 'cursor-pointer active:scale-[0.98]' : ''}`}
    >
      {children}
    </div>
  );
}

function VocabPage({
  vocabProgress, setVocabProgress, quizHistory, setQuizHistory, persist,
}: {
  vocabProgress: Record<string, { level: number; fav: boolean; lastReview: number | null }>;
  setVocabProgress: (v: Record<string, { level: number; fav: boolean; lastReview: number | null }>) => void;
  quizHistory: Array<{ date: number; score: number; total: number }>;
  setQuizHistory: (h: Array<{ date: number; score: number; total: number }>) => void;
  persist: (u: Record<string, unknown>) => void;
}) {
  const [tab, setTab] = useState<'lists' | 'flashcard' | 'quiz'>('lists');
  return (
    <div>
      <div className="flex gap-1 mb-3 bg-[var(--bg-secondary)] rounded-xl p-1">
        {(['lists', 'flashcard', 'quiz'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-2 rounded-[var(--radius-md)] text-sm font-medium transition-all duration-200 ${tab === t ? 'bg-[var(--brand-primary)] text-white' : 'text-[var(--text-secondary)]'}`}
          >
            {t === 'lists' ? '📋 词表' : t === 'flashcard' ? '🃏 闪卡' : '✅ 测验'}
          </button>
        ))}
      </div>
      {tab === 'lists' && <VocabLists vocabProgress={vocabProgress} setVocabProgress={setVocabProgress} persist={persist} />}
      {tab === 'flashcard' && <Flashcard vocabProgress={vocabProgress} setVocabProgress={setVocabProgress} persist={persist} />}
      {tab === 'quiz' && <VocabQuiz vocabProgress={vocabProgress} setVocabProgress={setVocabProgress} quizHistory={quizHistory} setQuizHistory={setQuizHistory} persist={persist} />}
    </div>
  );
}

function VocabLists({
  vocabProgress, setVocabProgress, persist,
}: {
  vocabProgress: Record<string, { level: number; fav: boolean; lastReview: number | null }>;
  setVocabProgress: (v: Record<string, { level: number; fav: boolean; lastReview: number | null }>) => void;
  persist: (u: Record<string, unknown>) => void;
}) {
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const cats = Object.keys(WORD_LISTS);

  if (selectedCat) {
    const words = WORD_LISTS[selectedCat as keyof typeof WORD_LISTS] as Array<{ en: string; zh: string; ipa: string; example: string }>;
    return (
      <div>
        <button onClick={() => setSelectedCat(null)} className="text-sm text-[var(--brand-primary)] mb-3 flex items-center gap-1">← 返回</button>
        <h3 className="font-semibold mb-2">{selectedCat} <span className="text-sm text-[var(--text-secondary)]">({words.length} 词)</span></h3>
        <div className="space-y-0.5">
          {words.map(w => {
            const p = vocabProgress[w.en] || { level: 0, fav: false };
            const lvls = ['○', '◐', '★'];
            return (
              <div key={w.en} className="flex justify-between items-center py-2 px-2 rounded-lg hover:bg-[var(--bg-primary)] transition-colors">
                <div>
                  <div className="flex items-center justify-between gap-2">
                  <div className="font-medium text-sm">{w.en}
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); playWord(w.en); }}
                    className="shrink-0 w-8 h-8 rounded-full bg-[var(--brand-primary)]/20 text-[var(--brand-primary)] text-sm flex items-center justify-center active:scale-90 hover:bg-[var(--brand-primary)]/30 transition-colors"
                    title="聆听发音"
                  >🔊</button> <span className="text-xs opacity-40">{lvls[Math.min(p.level, 5)]}</span></div>
                  <div className="text-xs text-[var(--text-secondary)]">{w.zh}</div>
                </div>
                <button onClick={() => {
                  const updated = { ...vocabProgress, [w.en]: { ...p, fav: !p.fav } };
                  setVocabProgress(updated);
                  persist({ vocabProgress: updated });
                }} className={`text-lg ${p.fav ? 'text-[var(--color-warning)]' : 'text-[var(--border-primary)]'}`}>
                  ★
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {cats.map(cat => {
        const words = WORD_LISTS[cat as keyof typeof WORD_LISTS] as Array<{ en: string }>;
        const learned = words.filter(w => (vocabProgress[w.en]?.level || 0) >= 3).length;
        const pct = Math.round(learned / words.length * 100);
        return (
          <div key={cat} onClick={() => setSelectedCat(cat)} className="bg-[var(--bg-secondary)] rounded-xl p-3 border border-[var(--border-primary)] cursor-pointer active:scale-[0.98]">
            <h3 className="font-semibold text-sm">📚 {cat}</h3>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">{words.length} 词 · 已掌握 {learned}</p>
            <div className="mt-1.5 h-1 rounded-full bg-[var(--border-primary)]">
              <div className="h-full rounded-full bg-[var(--brand-primary)] transition-all" style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}


function playWord(word: string) {
  const safe = word.replace(/[^a-zA-Z0-9_-]/g, '_');
  const a = new Audio(`/audio/vocab/${safe}.mp3`);
  a.play();
}

function Flashcard({
  vocabProgress, setVocabProgress, persist,
}: {
  vocabProgress: Record<string, { level: number; fav: boolean; lastReview: number | null }>;
  setVocabProgress: (v: Record<string, { level: number; fav: boolean; lastReview: number | null }>) => void;
  persist: (u: Record<string, unknown>) => void;
}) {
  const allWords = Object.values(WORD_LISTS).flat() as Array<{ en: string; zh: string; ipa: string; example: string }>;
  const unlearned = allWords.filter(w => (vocabProgress[w.en]?.level || 0) < 3);
  const pool = unlearned.length > 0 ? unlearned : allWords;
  const [idx, setIdx] = useState(() => Math.floor(Math.random() * pool.length));
  const [flipped, setFlipped] = useState(false);
  const word = pool[idx % pool.length];

  const rate = (level: number) => {
    const p = vocabProgress[word.en] || { level: 0, fav: false, lastReview: null };
    const updated = { ...vocabProgress, [word.en]: { ...p, level, lastReview: Date.now() } };
    setVocabProgress(updated);
    persist({ vocabProgress: updated });
    setFlipped(false);
    setIdx(Math.floor(Math.random() * pool.length));
  };

  return (
    <div>
      <div className="perspective-1000 h-56 mb-3" onClick={() => setFlipped(!flipped)}>
        <div className={`relative w-full h-full transition-transform duration-500 transform-style-3d cursor-pointer ${flipped ? 'rotate-y-180' : ''}`}>
          <div className="absolute inset-0 rounded-[var(--radius-xl)] bg-gradient-to-br from-[var(--brand-primary)] to-purple-400 flex items-center justify-center backface-hidden p-4" style={{boxShadow: 'var(--shadow-lg)'}}>
            <span className="text-3xl font-bold text-white text-center">{word.en}</span>
            <button
              onClick={(e) => { e.stopPropagation(); playWord(word.en); }}
              className="mt-3 px-3 py-1 rounded-full bg-white/20 text-white text-xs active:scale-95"
            >🔊 发音</button>
          </div>
          <div className="absolute inset-0 rounded-2xl bg-[var(--bg-secondary)] border-2 border-[var(--color-success)] flex flex-col items-center justify-center backface-hidden p-4 shadow-lg rotate-y-180">
            <span className="text-2xl font-bold text-[var(--color-success)]">{word.zh}</span>
            <span className="text-sm text-[var(--text-secondary)] mt-2">{word.ipa}</span>
            <span className="text-xs text-[var(--text-secondary)] mt-3 italic text-center">{word.example}</span>
          </div>
        </div>
      </div>
      <div className="flex gap-2">
        <button onClick={() => rate(1)} className="flex-1 py-2.5 rounded-xl bg-red-500/20 text-[var(--color-danger)] font-medium text-sm active:scale-95 transition-transform">😕 生词</button>
        <button onClick={() => rate(3)} className="flex-1 py-2.5 rounded-xl bg-slate-500/20 text-slate-300 font-medium text-sm active:scale-95 transition-transform">🤔 还行</button>
        <button onClick={() => rate(3)} className="flex-1 py-2.5 rounded-xl bg-emerald-500/20 text-[var(--color-success)] font-medium text-sm active:scale-95 transition-transform">😊 掌握</button>
      </div>
      <button onClick={() => { setFlipped(false); setIdx(Math.floor(Math.random() * pool.length)); }} className="w-full mt-2 py-2.5 rounded-[var(--radius-lg)] bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-sm font-medium active:scale-95 transition-all hover:border-[var(--brand-primary)]/30 hover:shadow-[var(--shadow-sm)]">下一个 ⏭️</button>
    </div>
  );
}

function VocabQuiz({
  vocabProgress, setVocabProgress, quizHistory, setQuizHistory, persist,
}: {
  vocabProgress: Record<string, { level: number; fav: boolean; lastReview: number | null }>;
  setVocabProgress: (v: Record<string, { level: number; fav: boolean; lastReview: number | null }>) => void;
  quizHistory: Array<{ date: number; score: number; total: number }>;
  setQuizHistory: (h: Array<{ date: number; score: number; total: number }>) => void;
  persist: (u: Record<string, unknown>) => void;
}) {
  const allWords = Object.values(WORD_LISTS).flat() as Array<{ en: string; zh: string; ipa: string; example: string }>;
  const [current, setCurrent] = useState(() => {
    const shuffled = [...allWords].sort(() => Math.random() - 0.5);
    const correct = shuffled[0];
    const wrongs = shuffled.slice(1).map(w => w.zh).filter((v, i, a) => a.indexOf(v) === i && v !== correct.zh).slice(0, 3);
    while (wrongs.length < 3) {
      const r = allWords[Math.floor(Math.random() * allWords.length)];
      if (r.zh !== correct.zh && !wrongs.includes(r.zh)) wrongs.push(r.zh);
    }
    const options = [correct.zh, ...wrongs].sort(() => Math.random() - 0.5);
    return { word: correct, options, correctIdx: options.indexOf(correct.zh), answered: false };
  });
  const [picked, setPicked] = useState<number | null>(null);

  const answer = (idx: number) => {
    if (current.answered) return;
    setPicked(idx);
    const isCorrect = idx === current.correctIdx;
    const p = vocabProgress[current.word.en] || { level: 0, fav: false, lastReview: null };
    const updated = { ...vocabProgress, [current.word.en]: { ...p, level: Math.min(3, p.level + (isCorrect ? 1 : 0)), lastReview: Date.now() } };
    setVocabProgress(updated);
    const newHistory = [...quizHistory.slice(-99), { date: Date.now(), score: isCorrect ? 1 : 0, total: 1 }];
    setQuizHistory(newHistory);
    persist({ vocabProgress: updated, quizHistory: newHistory });
    setTimeout(() => {
      const s = [...allWords].sort(() => Math.random() - 0.5);
      const c = s[0];
      const ws = s.slice(1).map(w => w.zh).filter((v, i, a) => a.indexOf(v) === i && v !== c.zh).slice(0, 3);
      while (ws.length < 3) {
        const r = allWords[Math.floor(Math.random() * allWords.length)];
        if (r.zh !== c.zh && !ws.includes(r.zh)) ws.push(r.zh);
      }
      const opts = [c.zh, ...ws].sort(() => Math.random() - 0.5);
      setCurrent({ word: c, options: opts, correctIdx: opts.indexOf(c.zh), answered: false });
      setPicked(null);
    }, 1000);
  };

  return (
    <div>
      <div className="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border-primary)]">
        <p className="text-xs text-[var(--text-secondary)] mb-2">选择正确的中文释义：</p>
        <p className="text-2xl font-bold text-center mb-3 text-[var(--brand-primary)]">{current.word.en}</p>
        <div className="space-y-2">
          {current.options.map((opt, i) => (
            <button
              key={i}
              onClick={() => answer(i)}
              disabled={current.answered}
              className={`w-full text-left p-3 rounded-[var(--radius-lg)] border-2 transition-all duration-200 text-sm ${
                current.answered && i === current.correctIdx ? 'border-[var(--color-success)] bg-emerald-400/10 text-[var(--color-success)]' :
                current.answered && i === picked && i !== current.correctIdx ? 'border-[var(--color-danger)] bg-red-400/10 text-[var(--color-danger)]' :
                'border-[var(--border-primary)] hover:border-indigo-400/50'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
      <button onClick={() => {
        const s = [...allWords].sort(() => Math.random() - 0.5);
        const c = s[0]; const ws = s.slice(1).map(w => w.zh).filter((v, i, a) => a.indexOf(v) === i && v !== c.zh).slice(0, 3);
        while (ws.length < 3) { const r = allWords[Math.floor(Math.random() * allWords.length)]; if (r.zh !== c.zh && !ws.includes(r.zh)) ws.push(r.zh); }
        const opts = [c.zh, ...ws].sort(() => Math.random() - 0.5);
        setCurrent({ word: c, options: opts, correctIdx: opts.indexOf(c.zh), answered: false });
        setPicked(null);
      }} className="w-full mt-2 py-2.5 rounded-[var(--radius-lg)] bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-sm font-medium active:scale-95 transition-all hover:border-[var(--brand-primary)]/30 hover:shadow-[var(--shadow-sm)]">
        下一题 ⏭️
      </button>
    </div>
  );
}
