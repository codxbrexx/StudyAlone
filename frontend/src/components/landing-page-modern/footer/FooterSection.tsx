import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Send, CheckCircle2, ShieldCheck, Chrome, Smartphone, Bot } from 'lucide-react';
import { CLOUDINARY_ASSETS } from '../../../constants/cloudinaryAssets';

export const FooterSection = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
    }
  };

  return (
    <footer className="relative z-10 border-t border-slate-200 bg-white pt-20 pb-12 overflow-hidden">
      <div className="mx-auto max-w-6xl px-4 md:px-8 lg:px-16 relative">

        <div className="bg-gradient-to-r from-indigo-900 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-10 mb-16 shadow-xl border border-indigo-500/30 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="max-w-xl">
            <h3 className="font-serif text-2xl sm:text-3xl font-bold">
              Join 1000+ students & Deep Workers
            </h3>
            <p className="text-indigo-200 text-sm mt-2">
              Get our weekly deep work guide, science-backed focus routines, and new study room updates.
            </p>
          </div>
          <form onSubmit={handleSubscribe} className="w-full lg:w-auto flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your student or work email"
              required
              className="px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-slate-400 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-400 w-full sm:w-80"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white font-bold rounded-xl text-sm transition-colors flex items-center justify-center gap-2 shadow-lg shrink-0 cursor-pointer"
            >
              {subscribed ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  Subscribed!
                </>
              ) : (
                <>
                  Subscribe Free
                  <Send className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Navigation Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
          {/* Brand Info */}
          <div className="col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <img
                src={CLOUDINARY_ASSETS.iconDark}
                alt="StudyAlone"
                className="w-7 h-7 object-contain"
              />
              <span className="font-serif text-xl font-bold text-slate-900 tracking-tight">
                StudyAlone
              </span>
            </div>
            <p className="text-slate-500 text-xs sm:text-sm leading-relaxed max-w-sm mb-4">
              The multiplayer deep work & focus operating system. Built with modern cognitive science to make focus inevitable.
            </p>
          </div>

          {/* Links - Product */}
          <div>
            <h4 className="text-slate-900 font-bold mb-5 tracking-wide uppercase text-xs">Platform</h4>
            <ul className="space-y-3 text-xs sm:text-sm text-slate-500 font-medium">
              <li><Link to="/pomodoro-timer" className="hover:text-indigo-600 transition-colors">Pomodoro Timer</Link></li>
              <li><Link to="/study-rooms" className="hover:text-indigo-600 transition-colors">Multiplayer Rooms</Link></li>
              <li><Link to="/journal" className="hover:text-indigo-600 transition-colors">Learning Journal</Link></li>
              <li><Link to="/study" className="hover:text-indigo-600 transition-colors">AI Study Synthesizer</Link></li>
              <li><Link to="/analytics" className="hover:text-indigo-600 transition-colors">Focus Analytics</Link></li>
              <li><Link to="/plans" className="hover:text-indigo-600 transition-colors">Pricing & Plans</Link></li>
            </ul>
          </div>

          {/* Links - Company */}
          <div>
            <h4 className="text-slate-900 font-bold mb-5 tracking-wide uppercase text-xs">Community</h4>
            <ul className="space-y-3 text-xs sm:text-sm text-slate-500 font-medium">
              <li><Link to="/leaderboard" className="hover:text-indigo-600 transition-colors">Leaderboards</Link></li>
              <li><a href="/#faq" className="hover:text-indigo-600 transition-colors">FAQ</a></li>
              <li><Link to="/privacy-policy" className="hover:text-indigo-600 transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms-of-service" className="hover:text-indigo-600 transition-colors">Terms of Service</Link></li>
            </ul>
          </div>

          {/* Links - Apps & Extensions */}
          <div>
            <h4 className="text-slate-900 font-bold mb-5 tracking-wide uppercase text-xs">Get the Apps</h4>
            <ul className="space-y-3 text-xs sm:text-sm text-slate-500 font-medium">
              <li>
                <a href="/#download" className="hover:text-indigo-600 transition-colors flex items-center gap-2">
                  <Chrome className="w-4 h-4 text-slate-400 stroke-[1.75]" />
                  <span>Chrome Extension</span>
                </a>
              </li>
              <li>
                <a href="/#download" className="hover:text-indigo-600 transition-colors flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-slate-400 stroke-[1.75]" />
                  <span>iOS App</span>
                  <span className="text-[10px] text-amber-700 px-1.5 py-0.5 font-semibold ml-1">Soon</span>
                </a>
              </li>
              <li>
                <a href="/#download" className="hover:text-indigo-600 transition-colors flex items-center gap-2">
                  <Bot className="w-4 h-4 text-slate-400 stroke-[1.75]" />
                  <span>Android App</span>
                  <span className="text-[10px] text-amber-700 px-1.5 py-0.5 font-semibold ml-1">Soon</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-slate-200 my-8" />

        {/* Bottom Section */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-400 font-medium">
          <p>© {new Date().getFullYear()} StudyAlone Inc. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 stroke-[1.75]" />
            <span>End-to-end encrypted focus analytics & secure cloud sync</span>
          </div>
          <p className="text-slate-400">
            Building the future of deep work & adaptive AI learning.
          </p>
        </div>
      </div>
    </footer>
  );
};
