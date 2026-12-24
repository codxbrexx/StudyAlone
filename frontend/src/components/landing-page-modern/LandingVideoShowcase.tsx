import { ShieldCheck } from 'lucide-react';
import { CLOUDINARY_ASSETS } from '../../constants/cloudinaryAssets';
import { Band, BandHeading } from './Band';

export const LandingVideoShowcase = () => {
  return (
    <Band tone="white">
      <BandHeading
        kicker="Live workspace"
        title="See StudyAlone in action"
        description="Focus timers, live study rooms, lofi soundscapes and AI study tools, all in one browser tab."
      />

      {/* Browser Mockup Frame containing Cloudinary Video */}
      <div className="relative w-full rounded-2xl border border-slate-200/80 bg-white shadow-[0_25px_60px_-15px_rgba(43,122,120,0.18)] overflow-hidden group">
        {/* Top Browser Bar */}
        <div className="w-full bg-slate-100/90 backdrop-blur-sm border-b border-slate-200/80 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-rose-400" />
            <div className="w-3 h-3 rounded-full bg-amber-400" />
            <div className="w-3 h-3 rounded-full bg-emerald-400" />
          </div>

          <div className="hidden sm:flex items-center gap-2 bg-white px-4 py-1 rounded-xl border border-slate-200 text-xs text-slate-500 font-mono shadow-2xs">
            <ShieldCheck className="w-3.5 h-3.5 text-[#2B7A78]" />
            <span>app.studyalone.com/focus-room</span>
          </div>
        </div>

        {/* Video Player Container */}
        <div className="relative aspect-video w-full bg-slate-950 overflow-hidden flex items-center justify-center">
          <iframe
            src={CLOUDINARY_ASSETS.landingVideoEmbed}
            width="100%"
            height="100%"
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
            loading="lazy"
            title="StudyAlone Immersive Focus Workspace Showcase"
          />
        </div>
      </div>
    </Band>
  );
};
