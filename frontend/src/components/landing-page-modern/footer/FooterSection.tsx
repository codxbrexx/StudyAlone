import { useState } from 'react';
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
                alt="DeepStudy"
                className="w-7 h-7 object-contain"
              />
              <span className="font-serif text-xl font-bold text-slate-900 tracking-tight">
                DeepStudy
              </span>
            </div>
            <p className="text-slate-500 text-xs sm:text-sm leading-relaxed max-w-sm mb-4">
              The multiplayer deep work & focus operating system. Built with modern cognitive science to make focus inevitable.
            </p>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                All Systems Normal
              </span>
            </div>
          </div>

          {/* Links - Product */}
          <div>
            <h4 className="text-slate-900 font-bold mb-5 tracking-wide uppercase text-xs">Platform</h4>
            <ul className="space-y-3 text-xs sm:text-sm text-slate-500 font-medium">
              <li><a href="/#features" className="hover:text-indigo-600 transition-colors">Pomodoro Timer</a></li>
              <li><a href="/rooms" className="hover:text-indigo-600 transition-colors">Multiplayer Rooms</a></li>
              <li><a href="/study" className="hover:text-indigo-600 transition-colors">AI Study Copilot</a></li>
              <li><a href="/analytics" className="hover:text-indigo-600 transition-colors">Focus Analytics</a></li>
              <li><a href="/pricing" className="hover:text-indigo-600 transition-colors">Pricing & Plans</a></li>
            </ul>
          </div>

          {/* Links - Company */}
          <div>
            <h4 className="text-slate-900 font-bold mb-5 tracking-wide uppercase text-xs">Community</h4>
            <ul className="space-y-3 text-xs sm:text-sm text-slate-500 font-medium">
              <li><a href="/leaderboard" className="hover:text-indigo-600 transition-colors">Leaderboards</a></li>
              <li><a href="/#faq" className="hover:text-indigo-600 transition-colors">FAQ</a></li>
              <li><a href="/privacy" className="hover:text-indigo-600 transition-colors">Privacy Policy</a></li>
              <li><a href="/terms" className="hover:text-indigo-600 transition-colors">Terms of Service</a></li>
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
                  <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full font-semibold ml-1">Soon</span>
                </a>
              </li>
              <li>
                <a href="/#download" className="hover:text-indigo-600 transition-colors flex items-center gap-2">
                  <Bot className="w-4 h-4 text-slate-400 stroke-[1.75]" />
                  <span>Android App</span>
                  <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full font-semibold ml-1">Soon</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-slate-200 my-8" />

        {/* Bottom Section */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-400 font-medium">
          <p>© {new Date().getFullYear()} DeepStudy Inc. All rights reserved.</p>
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
