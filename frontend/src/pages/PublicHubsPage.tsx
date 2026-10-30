import { useParams, Link } from 'react-router-dom';
import { Laptop, Stethoscope, TrendingUp, Trophy, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { SEOHead } from '@/components/seo/SEOHead';
import Header from '@/components/landing-page-modern/header/Header';
import { FooterSection } from '@/components/landing-page-modern/footer/FooterSection';

interface StreamDetail {
  id: string;
  name: string;
  badge: string;
  icon: any;
  title: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  activeLearners: number;
  weeklyHours: number;
  goalHours: number;
  targetExam: string;
  focusRhythm: string;
  activeRooms: { name: string; participants: number; mode: string }[];
  keyStrategies: string[];
}

const STREAM_DETAILS: Record<string, StreamDetail> = {
  engineering: {
    id: 'engineering',
    name: 'Engineering & CS',
    badge: 'Code & Systems',
    icon: Laptop,
    title: 'Engineering Online Study Room & Coding Space',
    description: 'Join computer science, software, and engineering students in live focus rooms. Track collective coding hours, solve algorithms, and complete daily syllabus sprints.',
    metaTitle: 'Engineering Online Study Room & Coding Space | StudyAlone',
    metaDescription: 'Connect with computer science, software, and engineering students in live focus rooms. Track collective coding hours and complete daily syllabus sprints.',
    activeLearners: 142,
    weeklyHours: 890,
    goalHours: 1200,
    targetExam: 'LeetCode, GATE, System Design & University Finals',
    focusRhythm: '60/10 Sprint Cycles',
    activeRooms: [
      { name: 'CS Algorithms & LeetCode Sprint 💻', participants: 38, mode: '60/10 Focus' },
      { name: 'Full-Stack & Systems Architecture 🛠️', participants: 24, mode: '90-min Deep' },
    ],
    keyStrategies: [
      'Decompose large system projects into 45-minute modular build sprints',
      'Use rubber-duck debugging during 5-minute break intervals',
      'Track weekly commit and problem-solving consistency with XP streaks',
    ],
  },
  medical: {
    id: 'medical',
    name: 'Medical & Healthcare',
    badge: 'Anatomy & Clinical',
    icon: Stethoscope,
    title: 'Medical Online Study Room — NEET, MBBS & USMLE',
    description: 'Virtual study space for medical students and healthcare aspirants. Study long hours with silent peers, synchronized deep work intervals, and high-yield active recall.',
    metaTitle: 'Medical Online Study Room — NEET, MBBS & USMLE | StudyAlone',
    metaDescription: 'Virtual study space for medical students and aspirants. Study long hours with silent peers, synchronized deep work intervals, and active recall retention.',
    activeLearners: 215,
    weeklyHours: 1450,
    goalHours: 1800,
    targetExam: 'NEET PG/UG, USMLE Step 1/2, MBBS Professional Exams',
    focusRhythm: '50/10 Focus Cycles',
    activeRooms: [
      { name: 'USMLE Step 1 / NEET High-Yield 🩺', participants: 54, mode: '50/10 Focus' },
      { name: 'Anatomy & Pharmacology Active Recall 💊', participants: 41, mode: '25/5 Pomodoro' },
    ],
    keyStrategies: [
      'Pair Anki flashcard repetitions with 25-minute Pomodoro sprints',
      'Utilize active recall to explain physiological mechanisms without notes',
      'Protect cognitive stamina during 10-hour weekend study marathons with silent body doubling',
    ],
  },
  commerce: {
    id: 'commerce',
    name: 'Commerce & Finance',
    badge: 'Audit & Analysis',
    icon: TrendingUp,
    title: 'Commerce & CA Online Study Room',
    description: 'Virtual study space for CA, ACCA, CFA, and Commerce students. Study with synchronized focus blocks, daily targets, and silent peer accountability.',
    metaTitle: 'Commerce & CA Online Study Room | StudyAlone',
    metaDescription: 'Virtual study space for CA, ACCA, and Commerce students. Study with synchronized focus blocks, daily targets, and silent peer accountability.',
    activeLearners: 98,
    weeklyHours: 640,
    goalHours: 1000,
    targetExam: 'CA Foundation/Inter/Final, CFA Level 1-3, CPA, CS',
    focusRhythm: '50/10 Focus Cycles',
    activeRooms: [
      { name: 'Chartered Accountancy Deep Grind 📊', participants: 31, mode: '50/10 Focus' },
      { name: 'CFA Financial Modeling Sprint 📈', participants: 19, mode: '60/10 Sprint' },
    ],
    keyStrategies: [
      'Dedicate first morning Pomodoro blocks to numerical problem solving',
      'Review taxation amendments and case law during short recovery breaks',
      'Maintain daily consistency to master vast multi-paper professional exam syllabi',
    ],
  },
  competitive: {
    id: 'competitive',
    name: 'Competitive Exams',
    badge: 'Civil Services & Govt',
    icon: Trophy,
    title: 'Competitive Exam Study Room — UPSC, SSC & Civil Services',
    description: 'Online study room for competitive exam aspirants. Join 12-hour study sprints, daily consistency streaks, and camera-optional silent accountability.',
    metaTitle: 'Competitive Exam Study Room — UPSC, SSC & Civil Services | StudyAlone',
    metaDescription: 'Online study room for competitive exam aspirants. Join 12-hour study sprints, daily consistency streaks, and camera-optional silent accountability.',
    activeLearners: 180,
    weeklyHours: 1280,
    goalHours: 1600,
    targetExam: 'UPSC CSE, State PSC, SSC CGL, Banking PO/Clerk',
    focusRhythm: '90-min Deep Work Blocks',
    activeRooms: [
      { name: 'UPSC 12-Hour Silent Marathon 🏛️', participants: 62, mode: '90-min Blocks' },
      { name: 'Current Affairs & Answer Writing ✍️', participants: 35, mode: '45/10 Focus' },
    ],
    keyStrategies: [
      'Simulate actual examination hours with strict timed test writing',
      'Structure current affairs reading into morning 90-minute ultradian rhythms',
      'Study silently alongside fellow aspirants to prevent loneliness and mental burnout',
    ],
  },
};

export function PublicHubsPage() {
  const { streamId } = useParams();
  const currentStream = streamId && STREAM_DETAILS[streamId] ? STREAM_DETAILS[streamId] : null;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans">
      <SEOHead
        title={currentStream ? currentStream.metaTitle : 'Academic Study Cohorts & Online Hubs | StudyAlone'}
        description={currentStream ? currentStream.metaDescription : 'Connect with academic cohorts across Engineering, Medical, Commerce, and Competitive exams. Silent virtual study rooms and collective focus goals.'}
        canonicalUrl={currentStream ? `https://studyalone.app/hubs/${currentStream.id}` : 'https://studyalone.app/hubs'}
      />

      <Header />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-32 pb-20">
        {/* Stream Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 border-b border-slate-200 scrollbar-none">
          <Link
            to="/hubs"
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
              !currentStream ? 'bg-indigo-600 text-white shadow-xs' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            All Cohorts
          </Link>
          {Object.values(STREAM_DETAILS).map((stream) => (
            <Link
              key={stream.id}
              to={`/hubs/${stream.id}`}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap flex items-center gap-2 ${
                currentStream?.id === stream.id
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span>{stream.name}</span>
            </Link>
          ))}
        </div>

        {currentStream ? (
          /* Stream Detail View */
          <div className="space-y-12">
            {/* Hero Header */}
            <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-sm">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{currentStream.badge} Cohort</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
                {currentStream.title}
              </h1>
              <p className="mt-4 text-slate-600 text-base sm:text-lg max-w-2xl leading-relaxed">
                {currentStream.description}
              </p>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-8 border-t border-slate-100">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-xs text-slate-400 font-semibold uppercase">Active Today</span>
                  <p className="font-serif text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">{currentStream.activeLearners}</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-xs text-slate-400 font-semibold uppercase">Weekly Hours</span>
                  <p className="font-serif text-2xl sm:text-3xl font-extrabold text-indigo-600 mt-1">{currentStream.weeklyHours}h</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-xs text-slate-400 font-semibold uppercase">Focus Rhythm</span>
                  <p className="text-sm font-bold text-slate-900 mt-2">{currentStream.focusRhythm}</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-xs text-slate-400 font-semibold uppercase">Target Syllabus</span>
                  <p className="text-xs font-medium text-slate-700 mt-2 line-clamp-2">{currentStream.targetExam}</p>
                </div>
              </div>
            </div>

            {/* Active Rooms in this Cohort */}
            <div>
              <h2 className="font-serif text-2xl font-bold text-slate-900 mb-6">
                Live Study Rooms for {currentStream.name}
              </h2>
              <div className="grid sm:grid-cols-2 gap-6">
                {currentStream.activeRooms.map((room) => (
                  <div key={room.name} className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg">
                          {room.mode}
                        </span>
                        <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span>{room.participants} studying now</span>
                        </div>
                      </div>
                      <h3 className="font-serif font-bold text-lg text-slate-900 mb-2">{room.name}</h3>
                      <p className="text-xs text-slate-500">Camera-optional, synchronized lofi audio, zero distractions.</p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs text-slate-400">Free Access</span>
                      <Link
                        to="/login?redirect=/rooms"
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors"
                      >
                        <span>Enter Room</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* High-Yield Study Strategies */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
              <h2 className="font-serif text-2xl font-bold text-slate-900 mb-4">
                Recommended Study Habits for {currentStream.name}
              </h2>
              <ul className="space-y-3">
                {currentStream.keyStrategies.map((strat, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <span>{strat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          /* Hubs Directory View (All Cohorts) */
          <div className="space-y-12">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h1 className="font-serif text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
                Academic Study Cohorts
              </h1>
              <p className="mt-3 text-slate-600 text-base">
                Join dedicated virtual study spaces organized by academic stream. Study with peers tackling the same syllabus, exams, and milestones.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {Object.values(STREAM_DETAILS).map((stream) => {
                const Icon = stream.icon;
                return (
                  <Link
                    key={stream.id}
                    to={`/hubs/${stream.id}`}
                    className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100">
                          <Icon className="w-6 h-6" />
                        </div>
                        <span className="text-xs font-semibold text-emerald-600">
                          {stream.activeLearners} active today
                        </span>
                      </div>
                      <h2 className="font-serif text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                        {stream.name}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
                        {stream.description}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-indigo-600">
                      <span>Explore {stream.name} Hub</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </main>

      <FooterSection />
    </div>
  );
}
export default PublicHubsPage;
