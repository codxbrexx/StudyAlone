import { useParams, Link } from 'react-router-dom';
import { BookOpen, ArrowRight, ArrowLeft } from 'lucide-react';
import { SEOHead } from '@/components/seo/SEOHead';
import Header from '@/components/landing-page-modern/header/Header';
import { FooterSection } from '@/components/landing-page-modern/footer/FooterSection';

interface GuideDetail {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  readingTime: string;
  category: string;
  summary: string;
  publishedDate: string;
  sections: { heading: string; body: string }[];
}

const GUIDES: Record<string, GuideDetail> = {
  'pomodoro-technique': {
    slug: 'pomodoro-technique',
    title: 'The Definitive Pomodoro Technique Guide for Deep Work & Exams',
    metaTitle: 'The Definitive Pomodoro Technique Guide for Deep Work & Exams | StudyAlone',
    metaDescription: 'Master the Pomodoro Technique. Discover optimal work/break ratios (25/5 vs 50/10), how to handle distractions, and achieve consistent 8-hour focus days.',
    readingTime: '6 min read',
    category: 'Productivity Science',
    publishedDate: 'October 2026',
    summary: 'The Pomodoro Technique is more than a 25-minute timer — it is a cognitive operating rhythm that eliminates decision fatigue, prevents attention fragmentation, and creates effortless momentum.',
    sections: [
      {
        heading: 'Why Standard Time Management Fails Students',
        body: 'When students sit down with an ambiguous goal like "study biology for 4 hours," Parkinson\'s Law takes hold: the task expands to fill the available time. Digital distractions, phone notifications, and wandering thoughts derail attention within minutes. The Pomodoro Technique solves this by imposing artificial urgency: 25 minutes of singular dedication with zero tolerance for task-switching.',
      },
      {
        heading: '25/5 Classic vs. 50/10 Ultradian Rhythm: Which Should You Use?',
        body: 'While 25-minute focus intervals work wonders for flashcard review, memorization, and high-cognitive friction tasks, complex analytical tasks (like coding, calculus, or legal writing) often benefit from 50-minute focus blocks with 10-minute pauses. Experiment with 25/5 during mornings and 50/10 during afternoon problem-solving.',
      },
      {
        heading: 'The Sacred Rule of Pomodoro Breaks',
        body: 'A Pomodoro break must never be spent scrolling social media or checking email. These activities consume dopamine and keep prefrontal circuits engaged. True cognitive recovery requires looking at distant objects, stretching, hydrating, or walking away from screens completely.',
      },
    ],
  },
  'study-long-hours-without-burnout': {
    slug: 'study-long-hours-without-burnout',
    title: 'How to Study 8–12 Hours Daily Without Burnout or Brain Fog',
    metaTitle: 'How to Study 8–12 Hours Daily Without Burnout or Brain Fog | StudyAlone',
    metaDescription: 'Evidence-based guide on studying long hours safely. Learn cognitive pacing, dopamine regulation, nutrition, and silent body doubling accountability.',
    readingTime: '8 min read',
    category: 'High-Stakes Exams',
    publishedDate: 'October 2026',
    summary: 'Sustaining 8–12 hours of productive studying daily is not about willpower — it is about nervous system regulation, circadian pacing, and social body doubling.',
    sections: [
      {
        heading: 'Understanding Cognitive Energy vs. Time',
        body: 'Time is finite, but cognitive stamina is renewable. You cannot demand intense creative focus for 10 consecutive hours. Elite performers divide long study days into three distinct 3-hour blocks separated by 90-minute restorative meals and physical movement.',
      },
      {
        heading: 'The Power of Virtual Body Doubling',
        body: 'Studying in complete isolation triggers mental fatigue quickly because the brain constantly questions its adherence. By joining a silent, camera-optional virtual study room on StudyAlone, social facilitation keeps your subconscious locked into work mode without social performance anxiety.',
      },
      {
        heading: 'Sleep, Hydration & Dopamine Fasting',
        body: 'High-volume studying collapses without 7–8 hours of uninterrupted slow-wave sleep, which consolidates memories formed throughout the day. Avoid high-dopamine video games or algorithmic feeds during exam months to keep baseline motivation sensitive to academic tasks.',
      },
    ],
  },
  'feynman-technique-active-recall': {
    slug: 'feynman-technique-active-recall',
    title: 'Feynman Technique & Active Recall: Master Complex Syllabi Faster',
    metaTitle: 'Feynman Technique & Active Recall: Master Complex Syllabi Faster | StudyAlone',
    metaDescription: 'Learn how to combine the Feynman Technique with active recall flashcards to understand difficult concepts deeply and pass high-stakes exams.',
    readingTime: '7 min read',
    category: 'Cognitive Learning',
    publishedDate: 'October 2026',
    summary: 'Passive re-reading is an illusion of competence. Combining Richard Feynman\'s simplification framework with active retrieval is the fastest path to exam mastery.',
    sections: [
      {
        heading: 'The Illusion of Competence in Modern Studying',
        body: 'Highlighting textbook pages and reading lecture slides creates fluency, but not retrieval strength. When tested under examination pressure, passive readers freeze. Active recall forces neural pathways to reconstruct knowledge from scratch, producing robust long-term potentiation.',
      },
      {
        heading: 'The 4 Steps of the Feynman Method',
        body: '1. Choose a concept and write its name at the top of a blank page. 2. Explain it in plain language as if teaching a 12-year-old. 3. Identify gaps where you relied on jargon or vague intuition. 4. Return to your source materials to simplify the mental model until crystal clear.',
      },
      {
        heading: 'Automating Recall With AI Study Copilots',
        body: 'StudyAlone integrates an AI study synthesizer that automatically breaks uploaded PDFs into Feynman prompts and active recall questions, giving you immediate diagnostic feedback without manual question creation.',
      },
    ],
  },
};

export function PublicGuidesPage() {
  const { slug } = useParams();
  const currentGuide = slug && GUIDES[slug] ? GUIDES[slug] : null;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans">
      <SEOHead
        title={currentGuide ? currentGuide.metaTitle : 'Deep Work & Study Guides | StudyAlone Knowledge Base'}
        description={currentGuide ? currentGuide.metaDescription : 'Master deep work, the Pomodoro Technique, active recall, and long-hour study habits with evidence-based guides.'}
        canonicalUrl={currentGuide ? `https://studyalone.app/guides/${currentGuide.slug}` : 'https://studyalone.app/guides'}
      />

      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-32 pb-20">
        {currentGuide ? (
          /* Guide Article Detail View */
          <article className="space-y-8">
            <Link
              to="/guides"
              className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to all guides</span>
            </Link>

            <header className="space-y-4">
              <div className="flex items-center gap-3 text-xs text-slate-400 font-semibold">
                <span className="px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700">{currentGuide.category}</span>
                <span>•</span>
                <span>{currentGuide.readingTime}</span>
                <span>•</span>
                <span>Updated {currentGuide.publishedDate}</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
                {currentGuide.title}
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal bg-white p-6 rounded-2xl border border-slate-200">
                {currentGuide.summary}
              </p>
            </header>

            {/* Content Sections */}
            <div className="space-y-8 pt-4">
              {currentGuide.sections.map((section, idx) => (
                <section key={idx} className="space-y-3">
                  <h2 className="font-serif text-2xl font-bold text-slate-900">
                    {section.heading}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                    {section.body}
                  </p>
                </section>
              ))}
            </div>

            {/* Embedded Action Widget */}
            <div className="mt-12 bg-gradient-to-r from-indigo-900 to-slate-900 text-white rounded-3xl p-8 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="space-y-1 text-center sm:text-left">
                <h3 className="font-serif text-xl font-bold">Ready to Put This Into Practice?</h3>
                <p className="text-xs text-indigo-200">Launch a free Pomodoro session or join a live silent study room right now.</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <Link
                  to="/pomodoro-timer"
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors"
                >
                  Start Timer
                </Link>
                <Link
                  to="/study-rooms"
                  className="px-4 py-2.5 bg-white text-indigo-950 font-bold text-xs rounded-xl hover:bg-slate-100 transition-colors"
                >
                  Join Study Room
                </Link>
              </div>
            </div>
          </article>
        ) : (
          /* Guides Directory View */
          <div className="space-y-12">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold mb-4">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Deep Work &amp; Focus Science</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
                StudyAlone Learning Guides
              </h1>
              <p className="mt-3 text-slate-600 text-base">
                Evidence-based frameworks, focus habits, and memory retention strategies designed for high-performing students.
              </p>
            </div>

            <div className="space-y-6">
              {Object.values(GUIDES).map((guide) => (
                <Link
                  key={guide.slug}
                  to={`/guides/${guide.slug}`}
                  className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all group block space-y-3"
                >
                  <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
                    <span className="px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700">{guide.category}</span>
                    <span>{guide.readingTime}</span>
                  </div>
                  <h2 className="font-serif text-2xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {guide.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-normal">
                    {guide.summary}
                  </p>
                  <div className="pt-2 flex items-center gap-1.5 text-xs font-bold text-indigo-600">
                    <span>Read full guide</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>

      <FooterSection />
    </div>
  );
}
export default PublicGuidesPage;
