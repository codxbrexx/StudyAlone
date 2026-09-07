import React, { useState, useEffect } from 'react';
import {
  Chrome,
  Smartphone,
  Check,
  ExternalLink,
  ShieldCheck,
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Plus,
  Lock,
  Clock,
  CheckSquare,
  BarChart3,
  Bell,
  MousePointerClick,
  Timer,
  Layout,
  Target,
  Headphones,
  Award,
  Sparkles,
  Globe,
  Bot,
} from 'lucide-react';
import { toast } from 'sonner';

const CHROME_EXTENSION_URL =
  'https://chromewebstore.google.com/detail/deepstudy-pomodoro-focus/placeholder-id';
const APP_STORE_URL = 'https://apps.apple.com/app/deepstudy-focus-rooms/placeholder-id';
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.deepstudy.app';

interface TaskItem {
  id: string;
  text: string;
  done: boolean;
}

export const DownloadSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'extension' | 'mobile'>('extension');

  // Simulated extension state
  const [extMode, setExtMode] = useState<'focus' | 'short' | 'long'>('focus');
  const [extTimeLeft, setExtTimeLeft] = useState(25 * 60);
  const [extIsRunning, setExtIsRunning] = useState(false);
  const [extTasks, setExtTasks] = useState<TaskItem[]>([
    { id: '1', text: 'Review Bio Lecture 04', done: true },
    { id: '2', text: 'Complete Problem Set 3', done: false },
    { id: '3', text: 'Draft literature review outline', done: false },
  ]);
  const [newTaskInput, setNewTaskInput] = useState('');

  // Mobile waitlist email state
  const [waitlistEmail, setWaitlistEmail] = useState('');
  const [isWaitlistSubmitted, setIsWaitlistSubmitted] = useState(false);

  // Live timer tick for realistic interactivity in the mockup
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (extIsRunning && extTimeLeft > 0) {
      interval = setInterval(() => {
        setExtTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (extTimeLeft === 0 && extIsRunning) {
      setExtIsRunning(false);
      toast.success('Extension timer finished!');
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [extIsRunning, extTimeLeft]);

  const handleExtModeChange = (mode: 'focus' | 'short' | 'long') => {
    setExtMode(mode);
    setExtIsRunning(false);
    if (mode === 'focus') setExtTimeLeft(25 * 60);
    if (mode === 'short') setExtTimeLeft(5 * 60);
    if (mode === 'long') setExtTimeLeft(15 * 60);
  };

  const handleExtReset = () => {
    setExtIsRunning(false);
    if (extMode === 'focus') setExtTimeLeft(25 * 60);
    if (extMode === 'short') setExtTimeLeft(5 * 60);
    if (extMode === 'long') setExtTimeLeft(15 * 60);
    toast.info('Timer reset');
  };

  const handleToggleTask = (id: string) => {
    setExtTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskInput.trim()) return;
    setExtTasks((prev) => [
      ...prev,
      { id: Date.now().toString(), text: newTaskInput.trim(), done: false },
    ]);
    setNewTaskInput('');
    toast.success('Task added to extension list');
  };

  const formatExtTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const totalExtSeconds =
    extMode === 'focus' ? 25 * 60 : extMode === 'short' ? 5 * 60 : 15 * 60;
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const progressOffset =
    circumference - (extTimeLeft / totalExtSeconds) * circumference;

  const handleWaitlistSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!waitlistEmail || !waitlistEmail.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }
    setIsWaitlistSubmitted(true);
    toast.success('You have been added to the DeepStudy Mobile VIP Beta!');
  };

  return (
    <section
      id="download"
      className="relative w-full bg-[#FAF9F5] border-t border-[#E6E4DF] py-20 sm:py-28 px-4 sm:px-6 lg:px-12 overflow-hidden text-slate-800"
    >
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-100/50 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-amber-50/60 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 border border-purple-100 text-[#6E36E4] text-xs font-bold uppercase tracking-wider mb-4 shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 stroke-[1.75]" />
            <span>Cross-Platform Ecosystem</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-black text-slate-900 tracking-tight leading-tight mb-4">
            Focus Without Boundaries
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
            Whether you&apos;re browsing the web on your laptop or reviewing flashcards on your phone,
            DeepStudy seamlessly synchronizes your timers, tasks, ambient audio, and XP across all
            your devices.
          </p>

          <div className="mt-8 inline-flex items-center p-1 rounded-2xl bg-white border border-[#E6E4DF] shadow-xs">
            <button
              type="button"
              onClick={() => setActiveTab('extension')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                activeTab === 'extension'
                  ? 'bg-[#6E36E4] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Chrome className="w-4 h-4 stroke-[1.75]" />
              <span>Chrome Extension</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('mobile')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                activeTab === 'mobile'
                  ? 'bg-[#6E36E4] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Smartphone className="w-4 h-4 stroke-[1.75]" />
              <span>Mobile App (iOS &amp; Android)</span>
            </button>
          </div>
        </div>

        {activeTab === 'extension' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 flex flex-col text-left">
              <div className="flex items-center gap-3.5 mb-6">

                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                    DeepStudy for Chrome
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium">
                    100% Free · Manifest V3 Certified · Zero Ads
                  </p>
                </div>
              </div>

              <div className="space-y-3 mb-8">
                {[
                  { icon: Clock, text: 'Pomodoro timer with live toolbar badge countdown' },
                  { icon: CheckSquare, text: 'Quick-add & toggle tasks without breaking your flow' },
                  { icon: BarChart3, text: 'Focus stats at a glance — streaks, sessions & XP' },
                  { icon: Bell, text: 'Native desktop notifications & chime on completion' },
                  { icon: MousePointerClick, text: 'Right-click highlighted text to capture any task' },
                  { icon: ShieldCheck, text: 'Seamless auto-sync with your DeepStudy web app' },
                ].map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-lg bg-slate-100/90 border border-slate-200/70 flex items-center justify-center shrink-0 text-slate-700">
                        <Icon className="w-3.5 h-3.5 stroke-[1.75]" />
                      </div>
                      <span className="text-sm text-slate-700 font-medium leading-snug">{item.text}</span>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                <a
                  href={CHROME_EXTENSION_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl font-bold text-sm text-white bg-[#6E36E4] hover:bg-[#5B2AC6] shadow-[0_8px_24px_rgba(110,54,228,0.3)] transition-colors cursor-pointer"
                >
                  <Chrome className="w-4.5 h-4.5 stroke-[1.75]" />
                  <span>Add to Chrome — Free</span>
                </a>

                <a
                  href="/dashboard"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm text-slate-700 bg-white hover:bg-slate-50 border border-[#E6E4DF] shadow-2xs hover:border-slate-300 transition-colors cursor-pointer"
                >
                  <ExternalLink className="w-4 h-4 text-slate-500 stroke-[1.75]" />
                  <span>Launch Web Studio</span>
                </a>
              </div>

              <div className="mt-5 flex items-center gap-2 text-xs text-slate-500 font-medium">
                <ShieldCheck className="w-4 h-4 text-emerald-600 stroke-[1.75] shrink-0" />
                <span>Open source · No data sold · Rated 4.9★ by students</span>
              </div>
            </div>

            <div className="lg:col-span-6 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[400px]">
                <div className="absolute -top-3 -left-3 z-30 bg-emerald-600 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-lg flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-white" />
                  <span>Free Forever</span>
                </div>

                <div className="rounded-2xl overflow-hidden bg-slate-900 border border-slate-300/80 shadow-[0_20px_60px_-10px_rgba(110,54,228,0.25)]">
                  <div className="bg-slate-800/95 px-4 py-2.5 flex items-center gap-3 border-b border-white/10 select-none">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-rose-500/90" />
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-500/90" />
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/90" />
                    </div>

                    <div className="flex-1 bg-slate-700/80 border border-white/5 rounded-md px-3 py-1 text-[11px] text-slate-300 font-mono text-center truncate flex items-center justify-center gap-1.5">
                      <Lock className="w-3 h-3 text-emerald-400 shrink-0 stroke-[1.75]" />
                      <span>deepstudy.app/dashboard</span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className="relative w-6 h-6 rounded-md bg-[#6E36E4] flex items-center justify-center text-white shadow-2xs">
                        <Timer className="w-3.5 h-3.5 stroke-[2]" />
                      </div>
                      <span className="bg-[#6E36E4] text-white text-[9px] font-mono font-bold px-1.5 py-0.5 rounded shadow-2xs">
                        {formatExtTime(extTimeLeft)}
                      </span>
                    </div>
                  </div>

                  <div className="relative bg-slate-950 p-4 sm:p-5 flex justify-end">
                    <div className="relative z-10 w-full max-w-[320px] rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden text-left">
                      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100 bg-white">
                        <div className="flex items-center gap-2">
                          <div className="w-5 h-5 rounded-md bg-[#6E36E4] flex items-center justify-center text-white shadow-2xs">
                            <Timer className="w-3 h-3 stroke-[2]" />
                          </div>
                          <span className="text-xs font-bold text-slate-900 tracking-tight">DeepStudy</span>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-slate-500 font-medium">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" />
                          <span>Connected</span>
                        </div>
                      </div>

                      <div className="px-3 pt-3">
                        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
                          {(['focus', 'short', 'long'] as const).map((m) => (
                            <button
                              key={m}
                              type="button"
                              onClick={() => handleExtModeChange(m)}
                              className={`flex-1 py-1 rounded-md text-[10px] font-bold transition-colors cursor-pointer text-center ${
                                extMode === m
                                    ? 'bg-white text-[#6E36E4] shadow-xs'
                                  : 'text-slate-500 hover:text-slate-900'
                              }`}
                            >
                              {m === 'focus' ? 'Focus' : m === 'short' ? 'Short Break' : 'Long Break'}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col items-center py-4">
                        <div className="relative w-28 h-28 flex items-center justify-center">
                          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 80 80">
                            <circle cx="40" cy="40" r={radius} stroke="#F1F5F9" strokeWidth="5" fill="none" />
                            <circle
                              cx="40"
                              cy="40"
                              r={radius}
                              stroke="#6E36E4"
                              strokeWidth="5"
                              fill="none"
                              strokeDasharray={circumference}
                              strokeDashoffset={progressOffset}
                              strokeLinecap="round"
                              className="transition-all duration-500"
                            />
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="font-mono text-2xl font-black text-slate-900 tracking-tight tabular-nums">
                              {formatExtTime(extTimeLeft)}
                            </span>
                            <span className="text-[9px] font-semibold text-slate-400 uppercase">
                              {extMode}
                            </span>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={handleExtReset}
                            title="Reset Timer"
                            className="w-7 h-7 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3 stroke-[1.75]" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setExtIsRunning(!extIsRunning)}
                            className="w-10 h-10 rounded-full bg-[#6E36E4] hover:bg-[#5B2AC6] text-white flex items-center justify-center shadow-[0_4px_12px_rgba(110,54,228,0.4)] transition-colors cursor-pointer"
                          >
                            {extIsRunning ? (
                              <Pause className="w-4 h-4 fill-white" />
                            ) : (
                              <Play className="w-4 h-4 fill-white ml-0.5" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              handleExtModeChange(extMode === 'focus' ? 'short' : 'focus');
                              toast.info('Session skipped');
                            }}
                            title="Skip Session"
                            className="w-7 h-7 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
                          >
                            <SkipForward className="w-3 h-3 stroke-[1.75]" />
                          </button>
                        </div>
                      </div>

                      <div className="px-4 pb-3 border-t border-slate-100 pt-2.5">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            Tasks
                          </span>
                        </div>
                        <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
                          {extTasks.map((t) => (
                            <div
                              key={t.id}
                              onClick={() => handleToggleTask(t.id)}
                              className="flex items-center gap-2 py-1 px-1 rounded-md hover:bg-slate-50 transition-colors cursor-pointer"
                            >
                              <div
                                className={`w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 transition-colors ${
                                  t.done ? 'bg-emerald-500 text-white' : 'border border-slate-300'
                                }`}
                              >
                                {t.done && <Check className="w-2.5 h-2.5" strokeWidth={3} />}
                              </div>
                              <span
                                className={`text-[11px] truncate ${
                                  t.done ? 'line-through text-slate-400' : 'text-slate-800 font-medium'
                                }`}
                              >
                                {t.text}
                              </span>
                            </div>
                          ))}
                        </div>

                        <form onSubmit={handleAddTask} className="mt-2 flex items-center gap-1.5">
                          <input
                            type="text"
                            placeholder="Add task & hit Enter..."
                            value={newTaskInput}
                            onChange={(e) => setNewTaskInput(e.target.value)}
                            className="flex-1 bg-slate-50 border border-slate-200 rounded-md px-2 py-1 text-[10px] text-slate-800 placeholder:text-slate-400 outline-hidden focus:border-[#6E36E4]"
                          />
                          <button
                            type="submit"
                            className="p-1 rounded-md bg-[#6E36E4] text-white hover:bg-[#5B2AC6] transition-colors cursor-pointer"
                            title="Add Task"
                          >
                            <Plus className="w-3 h-3 stroke-[2]" />
                          </button>
                        </form>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'mobile' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 flex flex-col text-left">
              <div className="flex items-center gap-3.5 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-purple-50 border border-purple-100/90 text-[#6E36E4] flex items-center justify-center shrink-0 shadow-2xs">
                  <Smartphone className="w-6 h-6 stroke-[1.75]" />
                </div>
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                    DeepStudy Mobile
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium">
                    Native iOS &amp; Android · Public Beta Launching Soon
                  </p>
                </div>
              </div>

              <div className="space-y-3 mb-8">
                {[
                  { icon: Layout, text: 'Full FocusCanvas studio optimized for pocket productivity' },
                  { icon: Target, text: 'Offline timer with seamless cloud synchronization' },
                  { icon: Headphones, text: 'Spatial ambient sound mixer & Spotify background integration' },
                  { icon: Award, text: 'Live leaderboards & XP streak unlocks wherever you are' },
                  { icon: Sparkles, text: 'Mobile AI study assistant for rapid flashcard & PDF review' },
                  { icon: Bell, text: 'Intelligent study reminders & gentle anti-procrastination nudges' },
                ].map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-lg bg-slate-100/90 border border-slate-200/70 flex items-center justify-center shrink-0 text-slate-700">
                        <Icon className="w-3.5 h-3.5 stroke-[1.75]" />
                      </div>
                      <span className="text-sm text-slate-700 font-medium leading-snug">{item.text}</span>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 mb-6">
                <a
                  href={APP_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl font-bold text-sm text-white bg-slate-900 hover:bg-slate-800 shadow-md transition-colors cursor-pointer"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
                  </svg>
                  <span>Download on App Store</span>
                </a>

                <a
                  href={PLAY_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl font-bold text-sm text-white bg-[#1a73e8] hover:bg-[#1557b0] shadow-md transition-colors cursor-pointer"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3 20.5v-17c0-.83.94-1.3 1.6-.8l14 8.5c.6.37.6 1.23 0 1.6l-14 8.5c-.66.5-1.6.03-1.6-.8z" />
                  </svg>
                  <span>Get it on Google Play</span>
                </a>
              </div>

              <div className="bg-purple-50/70 border border-purple-100 rounded-2xl p-4">
                <div className="text-xs font-bold text-purple-900 mb-1">
                  Want TestFlight or Google Play Early Beta access?
                </div>
                {isWaitlistSubmitted ? (
                  <div className="text-xs text-emerald-700 font-semibold flex items-center gap-1.5 py-1">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[2]" />
                    <span>You're on the list! We'll send an invite link shortly.</span>
                  </div>
                ) : (
                  <form onSubmit={handleWaitlistSubmit} className="flex items-center gap-2 mt-2">
                    <input
                      type="email"
                      placeholder="Enter your student or personal email..."
                      value={waitlistEmail}
                      onChange={(e) => setWaitlistEmail(e.target.value)}
                      className="flex-1 bg-white border border-[#E6E4DF] rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 outline-hidden focus:border-[#6E36E4]"
                      required
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#6E36E4] hover:bg-[#5B2AC6] text-white text-xs font-bold rounded-xl transition-colors shadow-xs cursor-pointer shrink-0"
                    >
                      Join Beta
                    </button>
                  </form>
                )}
              </div>
            </div>

            <div className="lg:col-span-6 flex justify-center lg:justify-end">
              <div className="relative">
                <div className="absolute -top-3 -right-3 z-30 bg-amber-500 text-slate-950 text-[11px] font-bold px-3 py-1 rounded-full shadow-lg">
                  Public Beta
                </div>
                <div
                  className="relative rounded-[48px] overflow-hidden bg-slate-950 p-2.5 shadow-[0_30px_80px_rgba(0,0,0,0.4)]"
                  style={{ width: '260px', height: '520px', border: '3px solid #334155' }}
                >
                  <div className="absolute top-4 left-1/2 -translate-x-1/2 w-24 h-6 rounded-full bg-black z-30 flex items-center justify-end px-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 animate-pulse" />
                  </div>
                  <div className="relative w-full h-full rounded-[38px] overflow-hidden bg-gradient-to-b from-slate-950 via-[#1a0f3c] to-slate-950 text-white flex flex-col justify-between pt-10 pb-6 px-4 select-none">
                    <div className="flex items-center justify-between text-[11px] text-slate-300 px-1 mb-3">
                      <div>
                        <div className="text-[9px] text-slate-400">Good morning</div>
                        <div className="text-xs font-bold text-white">Alex L.</div>
                      </div>
                      <div className="w-7 h-7 rounded-full bg-[#6E36E4] border border-white/20 flex items-center justify-center text-xs font-bold">
                        AL
                      </div>
                    </div>
                    <div className="relative w-36 h-36 mx-auto flex items-center justify-center my-2">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="42" stroke="rgba(255,255,255,0.1)" strokeWidth="6" fill="none" />
                        <circle cx="50" cy="50" r="42" stroke="#8B5CF6" strokeWidth="6" strokeDasharray="263.8" strokeDashoffset="65" strokeLinecap="round" fill="none" />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="font-mono text-2xl font-black text-white tabular-nums">18:47</span>
                        <span className="text-[9px] font-semibold text-purple-300">Focus Block</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-center gap-3 my-2">
                      <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-slate-300">
                        <RotateCcw className="w-3.5 h-3.5 stroke-[1.75]" />
                      </div>
                      <div className="w-12 h-12 rounded-full bg-[#6E36E4] flex items-center justify-center text-white shadow-lg">
                        <Pause className="w-5 h-5 fill-white" />
                      </div>
                      <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-slate-300">
                        <SkipForward className="w-3.5 h-3.5 stroke-[1.75]" />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 my-2">
                      {[
                        { val: '7d', lbl: 'Streak' },
                        { val: '3', lbl: 'Sessions' },
                        { val: '240 XP', lbl: 'Score' },
                      ].map((s) => (
                        <div key={s.lbl} className="bg-white/10 rounded-xl p-1.5 text-center">
                          <div className="text-xs font-bold text-white">{s.val}</div>
                          <div className="text-[8px] text-slate-400 uppercase">{s.lbl}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-16 sm:mt-20 pt-10 border-t border-[#E6E4DF] grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            {
              icon: Globe,
              title: 'Web Application',
              sub: 'deepstudy.app',
              tag: 'Production Live',
              tagColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
            },
            {
              icon: Chrome,
              title: 'Chrome Extension',
              sub: 'Manifest V3 Certified',
              tag: 'Free Forever',
              tagColor: 'bg-purple-50 text-[#6E36E4] border-purple-200',
            },
            {
              icon: Smartphone,
              title: 'iOS Mobile App',
              sub: 'iPhone & iPad',
              tag: 'Public Beta Q1',
              tagColor: 'bg-blue-50 text-blue-700 border-blue-200',
            },
            {
              icon: Bot,
              title: 'Android Mobile App',
              sub: 'Google Play Store',
              tag: 'Early Access',
              tagColor: 'bg-amber-50 text-amber-700 border-amber-200',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="bg-white border border-[#E6E4DF] rounded-2xl p-4 sm:p-5 flex flex-col justify-between text-left shadow-2xs hover:border-[#6E36E4]/40 transition-colors"
              >
                <div>
                  <div className="w-9 h-9 rounded-xl bg-slate-100/90 border border-slate-200/70 text-slate-700 flex items-center justify-center mb-3">
                    <Icon className="w-4.5 h-4.5 stroke-[1.75]" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 mb-0.5">{card.title}</h4>
                  <p className="text-xs text-slate-500 mb-3 font-medium">{card.sub}</p>
                </div>
                <span
                  className={`inline-block self-start text-[10px] font-bold px-2 py-0.5 rounded-full border ${card.tagColor}`}
                >
                  {card.tag}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
