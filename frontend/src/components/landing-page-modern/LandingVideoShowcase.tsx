import { Sparkles, Play, Volume2, ShieldCheck, Flame, Users, Zap } from 'lucide-react';

export const LandingVideoShowcase = () => {
  return (
    <section className="relative w-full py-16 md:py-24 px-4 sm:px-8 lg:px-16 max-w-7xl mx-auto">
      {/* Badge & Heading */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-slate-900">
          See DeepStudy in Action
        </h2>
        <p className="text-sm sm:text-base text-slate-600 mt-3 max-w-xl mx-auto">
          Immersive focus timers, live multiplayer study rooms, custom lofi soundscapes, and AI study tools combined into one seamless platform.
        </p>
      </div>

      {/* Browser Mockup Frame containing Cloudinary Video */}
      <div className="relative w-full max-w-5xl mx-auto rounded-3xl border border-slate-200/80 bg-white shadow-[0_25px_60px_-15px_rgba(109,94,249,0.18)] overflow-hidden group">
        {/* Top Browser Bar */}
        <div className="w-full bg-slate-100 border-b border-slate-200/80 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-rose-400" />
            <div className="w-3 h-3 rounded-full bg-amber-400" />
            <div className="w-3 h-3 rounded-full bg-emerald-400" />
          </div>

          <div className="hidden sm:flex items-center gap-2 bg-white px-4 py-1 rounded-full border border-slate-200 text-xs text-slate-500 font-mono">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>app.deepstudy.com/focus-room</span>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Live Session</span>
          </div>
        </div>

        {/* Video Player Container */}
        <div className="relative aspect-video w-full bg-slate-950 overflow-hidden flex items-center justify-center">
          <video
            src="https://res.cloudinary.com/deeqntusc/video/upload/v1788096465/login_video.mp4"
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
          />

          {/* Floating UI Overlays inside Video */}
          <div className="absolute top-4 left-4 sm:top-6 sm:left-6 bg-slate-900/80 backdrop-blur-md border border-white/10 text-white px-3.5 py-2 rounded-2xl flex items-center gap-3 text-xs shadow-lg select-none">
            <div className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold">25:00 Focus Sprint</div>
              <div className="text-[10px] text-white/60">Multiplayer Room #104</div>
            </div>
          </div>

          <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 bg-slate-900/80 backdrop-blur-md border border-white/10 text-white px-3.5 py-2 rounded-2xl flex items-center gap-3 text-xs shadow-lg select-none">
            <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold">14 Students Active</div>
              <div className="text-[10px] text-emerald-400">Synchronized Lofi Beats</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
