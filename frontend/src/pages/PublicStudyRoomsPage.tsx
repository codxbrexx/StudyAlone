import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Volume2, Clock, ShieldCheck, ArrowRight, Flame, Search } from 'lucide-react';
import { SEOHead } from '@/components/seo/SEOHead';
import { trackSEOEvent } from '@/utils/seoAnalytics';
import Header from '@/components/landing-page-modern/header/Header';
import { FooterSection } from '@/components/landing-page-modern/footer/FooterSection';

interface PreviewRoom {
  id: string;
  name: string;
  category: string;
  participants: number;
  maxParticipants: number;
  ambience: string;
  timerMode: string;
  multiplier: string;
  description: string;
}

const FEATURED_ROOMS: PreviewRoom[] = [
  {
    id: 'lofi-library',
    name: 'Midnight Lofi Library ☕',
    category: 'Silent Study',
    participants: 48,
    maxParticipants: 100,
    ambience: 'Coffeehouse Lofi',
    timerMode: '50/10 Focus Cycle',
    multiplier: '1.5x XP Synergy',
    description: 'Silent, camera-optional study room with warm rainy audio and synchronized deep work intervals.',
  },
  {
    id: 'engineering-lab',
    name: 'CS & Engineering Terminal 💻',
    category: 'Engineering',
    participants: 34,
    maxParticipants: 75,
    ambience: 'Synthwave & Coding Beats',
    timerMode: '60/10 Sprint Cycle',
    multiplier: '1.4x XP Synergy',
    description: 'Software engineers, computer science students, and self-taught coders crushing projects and LeetCode.',
  },
  {
    id: 'medical-sprint',
    name: 'Medical & USMLE / NEET Sprint 🩺',
    category: 'Medical',
    participants: 62,
    maxParticipants: 100,
    ambience: 'Gentle Alpha Waves',
    timerMode: '25/5 Classic Pomodoro',
    multiplier: '1.5x XP Synergy',
    description: 'High-yield flashcard retention, anatomy active recall, and marathon exam prep with silent accountability.',
  },
  {
    id: 'deep-work-zen',
    name: 'Zero Distraction Deep Work 🌿',
    category: 'Deep Work',
    participants: 29,
    maxParticipants: 50,
    ambience: 'Forest Rain & White Noise',
    timerMode: '90-min Ultradian Cycle',
    multiplier: '1.3x XP Synergy',
    description: 'Zero chatter, zero micro-distractions. Dedicated to pure analytical research, writing, and problem solving.',
  },
  {
    id: 'commerce-finance',
    name: 'Commerce, CA & Finance Hub 📊',
    category: 'Commerce',
    participants: 21,
    maxParticipants: 60,
    ambience: 'Chilled Ambient Piano',
    timerMode: '50/10 Focus Cycle',
    multiplier: '1.3x XP Synergy',
    description: 'Chartered accountancy, finance modeling, economics, and case-study analysis sprint rooms.',
  },
  {
    id: 'competitive-exams',
    name: 'Competitive Exam Focus Hall 🎯',
    category: 'Exam Prep',
    participants: 45,
    maxParticipants: 80,
    ambience: 'Binaural Focus 40Hz',
    timerMode: '25/5 Classic Pomodoro',
    multiplier: '1.4x XP Synergy',
    description: 'Rigorous daily study marathons for civil service, government examinations, and competitive admissions.',
  },
];

export function PublicStudyRoomsPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = ['All', 'Silent Study', 'Engineering', 'Medical', 'Commerce', 'Exam Prep', 'Deep Work'];

  const filteredRooms = FEATURED_ROOMS.filter((room) => {
    const matchesCategory = selectedCategory === 'All' || room.category === selectedCategory;
    const matchesSearch =
      room.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      room.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      room.ambience.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans">
      <SEOHead
        title="Online Study Rooms — Virtual Silent Co-Working | StudyAlone"
        description="Discover live online study rooms. Join silent, camera-optional study spaces with synchronized Pomodoro intervals, group focus streaks, and ambient audio."
        canonicalUrl="https://studyalone.app/study-rooms"
      />

      <Header />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-32 pb-20">
        {/* Header Hero */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100/80 text-indigo-700 text-xs font-semibold mb-4">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>24/7 Live Multiplayer Study Spaces</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            Virtual Online Study Rooms
          </h1>
          <p className="mt-3 text-slate-600 text-sm sm:text-base max-w-xl mx-auto">
            Study synchronously with motivated students worldwide. Camera-optional, zero ads, synchronized Pomodoro intervals, and ambient soundscapes.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search study rooms..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
            />
          </div>
        </div>

        {/* Room Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {filteredRooms.map((room) => (
            <div
              key={room.id}
              className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700">
                    {room.category}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>{room.participants} studying</span>
                  </div>
                </div>

                <h3 className="font-serif font-bold text-lg text-slate-900 group-hover:text-indigo-600 transition-colors">
                  {room.name}
                </h3>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                  {room.description}
                </p>

                <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600 font-medium">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{room.timerMode}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Volume2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>{room.ambience}</span>
                  </div>
                  <div className="flex items-center gap-2 text-amber-700">
                    <Flame className="w-3.5 h-3.5 text-amber-500" />
                    <span>{room.multiplier}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">Camera Optional</span>
                <Link
                  to={`/login?redirect=/rooms/${room.id}`}
                  onClick={() => trackSEOEvent('room_cta_clicked', { roomId: room.id, category: room.category })}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-xs"
                >
                  <span>Join Room</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Informational GEO Authority Block */}
        <section className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-sm space-y-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-wider mb-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Cognitive Science &amp; Focus Accountability</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
              Why Virtual Study Rooms Make Focus Inevitable
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed mt-2">
              Studying alone often leads to digital procrastination, social media drift, and cognitive fatigue. StudyAlone’s virtual study rooms leverage <strong>social facilitation</strong> and <strong>body doubling</strong> — psychological phenomena where the mere presence of others working silently dramatically elevates task adherence and dopamine regulation.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-6 pt-4">
            <div className="space-y-2">
              <h4 className="font-bold text-sm text-slate-900">Synchronized Intervals</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                When everyone takes breaks simultaneously, you are never tempted to break focus early. Shared cadence creates effortless momentum.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-bold text-sm text-slate-900">Zero Pressure &amp; Privacy</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Camera-optional and audio-muted by default. You receive all the psychological benefits of a quiet library without the social fatigue.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-bold text-sm text-slate-900">Team Synergy XP</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Earn team multipliers when rooms hit target focus thresholds. Elevate your streak, unlock badges, and stay motivated.
              </p>
            </div>
          </div>
        </section>
      </main>

      <FooterSection />
    </div>
  );
}
export default PublicStudyRoomsPage;
