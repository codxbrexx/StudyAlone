import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Play, Pause, RotateCcw, Maximize2, Minimize2, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import { SEOHead } from '@/components/seo/SEOHead';
import { trackSEOEvent } from '@/utils/seoAnalytics';
import Header from '@/components/landing-page-modern/header/Header';
import { FooterSection } from '@/components/landing-page-modern/footer/FooterSection';

type TimerMode = 'pomodoro' | 'short-break' | 'long-break';

const MODE_CONFIG: Record<TimerMode, { label: string; duration: number }> = {
  pomodoro: { label: 'Focus Session', duration: 25 * 60 },
  'short-break': { label: 'Short Break', duration: 5 * 60 },
  'long-break': { label: 'Long Break', duration: 15 * 60 },
};

export function PublicPomodoroTimerPage() {
  const [mode, setMode] = useState<TimerMode>('pomodoro');
  const [timeLeft, setTimeLeft] = useState<number>(MODE_CONFIG.pomodoro.duration);
  const [isActive, setIsActive] = useState<boolean>(false);
  const [isZenMode, setIsZenMode] = useState<boolean>(false);
  const [completedSessions, setCompletedSessions] = useState<number>(0);

  // Timer Tick Interval
  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (isActive && timeLeft === 0) {
      setIsActive(false);
      if (mode === 'pomodoro') {
        setCompletedSessions((prev) => prev + 1);
        setMode('short-break');
        setTimeLeft(MODE_CONFIG['short-break'].duration);
      } else {
        setMode('pomodoro');
        setTimeLeft(MODE_CONFIG.pomodoro.duration);
      }
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, mode]);

  const toggleTimer = () => {
    if (!isActive) {
      trackSEOEvent('timer_session_started', { mode });
    }
    setIsActive(!isActive);
  };

  const switchMode = (newMode: TimerMode) => {
    setMode(newMode);
    setIsActive(false);
    setTimeLeft(MODE_CONFIG[newMode].duration);
  };

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(MODE_CONFIG[mode].duration);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const progress = (MODE_CONFIG[mode].duration - timeLeft) / MODE_CONFIG[mode].duration;
  const circumference = 2 * Math.PI * 135;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className={`min-h-screen bg-[#F8FAFC] text-slate-900 font-sans ${isZenMode ? 'bg-[#0f172a] text-white' : ''}`}>
      <SEOHead
        title="Free Aesthetic Pomodoro Timer Online with Lofi | StudyAlone"
        description="Free online Pomodoro timer with customizable 25/5 and 50/10 intervals, stopwatch mode, ambient soundscapes, and full-screen Zen mode. Zero ads."
        canonicalUrl="https://studyalone.app/pomodoro-timer"
      />

      {!isZenMode && <Header />}

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-32 pb-16">
        {/* Hero & Title */}
        {!isZenMode && (
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100/80 text-indigo-700 text-xs font-semibold mb-4">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Distraction-Free Online Study Timer</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
              Aesthetic Pomodoro Timer
            </h1>
            <p className="mt-3 text-slate-600 text-sm sm:text-base">
              Synchronize intervals, block distractions, and conquer syllabus sprints with scientifically proven focus cycles.
            </p>
          </div>
        )}

        {/* Timer Canvas Card */}
        <div className={`relative max-w-lg mx-auto rounded-3xl p-6 sm:p-10 border transition-all duration-300 shadow-xl ${
          isZenMode
            ? 'bg-slate-900/90 border-slate-800 text-white shadow-2xl'
            : 'bg-white border-slate-200/80 text-slate-900 shadow-indigo-100/50'
        }`}>
          {/* Mode Tabs */}
          <div className="flex items-center justify-center gap-2 p-1 bg-slate-100 rounded-2xl mb-8 max-w-xs mx-auto border border-slate-200">
            {(['pomodoro', 'short-break', 'long-break'] as TimerMode[]).map((tabMode) => (
              <button
                key={tabMode}
                onClick={() => switchMode(tabMode)}
                className={`flex-1 py-1.5 px-3 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                  mode === tabMode
                    ? 'bg-white text-indigo-600 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {tabMode === 'pomodoro' ? 'Focus' : tabMode === 'short-break' ? 'Short' : 'Long'}
              </button>
            ))}
          </div>

          {/* Circular Timer Display */}
          <div className="relative flex items-center justify-center my-6">
            <svg className="w-72 h-72 transform -rotate-90">
              <circle
                cx="144"
                cy="144"
                r="135"
                className="stroke-slate-100"
                strokeWidth="10"
                fill="transparent"
              />
              <circle
                cx="144"
                cy="144"
                r="135"
                stroke="currentColor"
                strokeWidth="10"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="text-indigo-600 transition-all duration-1000 ease-linear"
              />
            </svg>

            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="font-serif font-bold text-6xl sm:text-7xl tabular-nums tracking-tighter">
                {formattedTime}
              </span>
              <span className="text-xs uppercase tracking-widest text-slate-400 font-semibold mt-2">
                {MODE_CONFIG[mode].label}
              </span>
            </div>
          </div>

          {/* Control Actions */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <button
              onClick={resetTimer}
              className="p-3 rounded-full hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors cursor-pointer border border-transparent hover:border-slate-200"
              title="Reset Timer"
            >
              <RotateCcw className="w-5 h-5" />
            </button>

            <button
              onClick={toggleTimer}
              className="px-8 py-3.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm tracking-wider uppercase flex items-center gap-2 shadow-lg shadow-indigo-600/25 transition-transform active:scale-95 cursor-pointer"
            >
              {isActive ? (
                <>
                  <Pause className="w-4 h-4 fill-current" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Start Focus</span>
                </>
              )}
            </button>

            <button
              onClick={() => setIsZenMode(!isZenMode)}
              className="p-3 rounded-full hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors cursor-pointer border border-transparent hover:border-slate-200"
              title={isZenMode ? 'Exit Zen Mode' : 'Zen Mode'}
            >
              {isZenMode ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
            </button>
          </div>

          {/* Session Progress Tally */}
          <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400 font-medium">
            <span>Completed Cycles: {completedSessions}</span>
            <div className="flex items-center gap-1.5 text-indigo-600 font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Target: 4 Cycles</span>
            </div>
          </div>
        </div>

        {/* Upgrade / Live Rooms Callout */}
        {!isZenMode && (
          <div className="mt-16 bg-gradient-to-r from-indigo-900 to-slate-900 text-white rounded-3xl p-8 sm:p-12 shadow-xl border border-indigo-500/20 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold">
                Want to Study Together With Live Peers?
              </h2>
              <p className="text-indigo-200 text-sm max-w-lg">
                Enter our synchronized virtual study rooms. Study alongside motivated students with synchronized lofi beats, XP leaderboards, and group accountability streaks.
              </p>
            </div>
            <Link
              to="/study-rooms"
              className="px-6 py-3.5 bg-white text-indigo-950 font-bold rounded-2xl text-sm hover:bg-indigo-50 transition-all flex items-center gap-2 shrink-0 shadow-lg"
            >
              <span>Explore Study Rooms</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {/* SEO Topical Authority & Guide Section */}
        {!isZenMode && (
          <section className="mt-20 prose prose-slate max-w-3xl mx-auto space-y-8">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
              How the Pomodoro Technique Supercharges Your Focus
            </h2>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              The <strong>Pomodoro Technique</strong> is a time management method developed by Francesco Cirillo in the late 1980s. By breaking work into 25-minute intervals separated by short 5-minute pauses, the technique prevents mental fatigue and trains your brain to enter a state of high-intensity cognitive flow.
            </p>

            <div className="grid sm:grid-cols-3 gap-4 not-prose my-6">
              <div className="p-4 rounded-2xl bg-white border border-slate-200">
                <h3 className="font-bold text-sm text-slate-900 mb-1">1. Choose One Task</h3>
                <p className="text-xs text-slate-500">Pick a clear, singular objective. Multitasking dilutes focus and degrades retention.</p>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200">
                <h3 className="font-bold text-sm text-slate-900 mb-1">2. 25-Min Sprint</h3>
                <p className="text-xs text-slate-500">Work with zero tabs open, zero notifications, and immersive audio until the timer sounds.</p>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200">
                <h3 className="font-bold text-sm text-slate-900 mb-1">3. Rest &amp; Repeat</h3>
                <p className="text-xs text-slate-500">Take a 5-minute break away from screens. After 4 cycles, reward yourself with 15–30 minutes.</p>
              </div>
            </div>
          </section>
        )}
      </main>

      {!isZenMode && <FooterSection />}
    </div>
  );
}
export default PublicPomodoroTimerPage;
