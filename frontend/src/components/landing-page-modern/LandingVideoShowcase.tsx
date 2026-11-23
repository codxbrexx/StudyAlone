import { ShieldCheck } from 'lucide-react';
import { CLOUDINARY_ASSETS } from '../../constants/cloudinaryAssets';

export const LandingVideoShowcase = () => {
  return (
    <section className="relative w-full py-16 md:py-24 px-4 sm:px-8 lg:px-16 max-w-7xl mx-auto">
      {/* Decorative ambient backdrop glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4/5 h-4/5 bg-gradient-to-r from-indigo-500/10 via-purple-500/15 to-indigo-500/10 rounded-full blur-3xl -z-10 pointer-events-none" />

      {/* Badge & Heading */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-xs font-bold uppercase tracking-wider mb-4">
          <span>Live Workspace Showcase</span>
        </span>
        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-slate-900">
          See StudyAlone in Action
        </h2>
        <p className="text-sm sm:text-base text-slate-600 mt-3 max-w-xl mx-auto">
          Immersive focus timers, live multiplayer study rooms, custom lofi soundscapes, and AI study tools combined into one seamless platform.
        </p>
      </div>

      {/* Browser Mockup Frame containing Cloudinary Video */}
      <div className="relative w-full max-w-5xl mx-auto rounded-3xl border border-slate-200/80 bg-white shadow-[0_25px_60px_-15px_rgba(109,94,249,0.18)] overflow-hidden group">
        {/* Top Browser Bar */}
        <div className="w-full bg-slate-100/90 backdrop-blur-sm border-b border-slate-200/80 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-rose-400" />
            <div className="w-3 h-3 rounded-full bg-amber-400" />
            <div className="w-3 h-3 rounded-full bg-emerald-400" />
          </div>

          <div className="hidden sm:flex items-center gap-2 bg-white px-4 py-1 rounded-full border border-slate-200 text-xs text-slate-500 font-mono shadow-2xs">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>app.studyalone.com/focus-room</span>
          </div>
        </div>

        {/* Video Player Container */}
        <div className="relative aspect-video w-full bg-slate-950 overflow-hidden flex items-center justify-center">
          <video
            src="https://res.cloudinary.com/deeqntusc/video/upload/v1788096465/login_video.mp4"
            poster={CLOUDINARY_ASSETS.deepWorkElements}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </section>
  );
};
