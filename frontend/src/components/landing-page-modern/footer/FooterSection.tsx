import { useState } from 'react';
import { Github, Linkedin, Twitter, Sparkles, Send, CheckCircle2, ShieldCheck } from 'lucide-react';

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

        {/* Newsletter Signup Banner inside Footer */}
        <div className="bg-gradient-to-r from-indigo-900 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-10 mb-16 shadow-xl border border-indigo-500/30 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-3 border border-indigo-400/30">
              <span>DeepStudy Weekly Dispatch</span>
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold">
              Join 10,000+ Students & Deep Workers
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
              Get the latest AI study hacks, productivity insights, product updates, and exclusive Founder Pass discounts directly to your inbox.
            </p>
          </div>

          {subscribed ? (
            <div className="bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 px-6 py-3.5 rounded-2xl flex items-center gap-2 text-xs font-bold shrink-0">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>You're subscribed! Welcome to the squad.</span>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="w-full lg:w-auto flex flex-col sm:flex-row items-center gap-2.5 shrink-0">
              <input
                type="email"
                required
                placeholder="Enter your email address..."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full sm:w-72 px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white text-xs placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 transition-colors"
              />
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 shrink-0"
              >
                <span>Subscribe</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8 mb-16">

          {/* Brand & Mission */}
          <div className="lg:col-span-2 flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <img
                src="/dark_icon.png"
                alt="DeepStudy Logo"
                className="h-9 w-auto object-contain"
              />
              <span className="font-serif text-2xl font-bold tracking-tight text-slate-900">
                DeepStudy
              </span>
            </div>
            <p className="text-slate-500 text-xs sm:text-sm leading-relaxed max-w-sm">
              Elevate your productivity with our modern focus engine. Synchronized multiplayer rooms, AI schedule optimization, task management, and ambient soundscapes without context switching.
            </p>


            <div className="flex items-center gap-2.5 mt-1">
              <SocialLink
                href="https://twitter.com"
                icon={<Twitter className="w-4 h-4" />}
                label="Twitter"
              />
              <SocialLink
                href="https://github.com/codxbrexx"
                icon={<Github className="w-4 h-4" />}
                label="GitHub"
              />
              <SocialLink
                href="https://linkedin.com"
                icon={<Linkedin className="w-4 h-4" />}
                label="LinkedIn"
              />
            </div>
          </div>

          {/* Links - Product */}
          <div>
            <h4 className="text-slate-900 font-bold mb-5 tracking-wide uppercase text-xs">Product</h4>
            <ul className="space-y-3 text-xs sm:text-sm text-slate-500 font-medium">
              <li><a href="#features" className="hover:text-indigo-600 transition-colors">Focus Engine</a></li>
              <li><a href="#features" className="hover:text-indigo-600 transition-colors">Task Kanban</a></li>
              <li><a href="#features" className="hover:text-indigo-600 transition-colors">AI Study Companion</a></li>
              <li><a href="#compare" className="hover:text-indigo-600 transition-colors">Why DeepStudy</a></li>
              <li><a href="#roadmap" className="hover:text-indigo-600 transition-colors">Roadmap</a></li>
            </ul>
          </div>

          {/* Links - Community & Apps */}
          <div>
            <h4 className="text-slate-900 font-bold mb-5 tracking-wide uppercase text-xs">Community</h4>
            <ul className="space-y-3 text-xs sm:text-sm text-slate-500 font-medium">
              <li><a href="/rooms" className="hover:text-indigo-600 transition-colors">Multiplayer Rooms</a></li>
              <li><a href="/leaderboard" className="hover:text-indigo-600 transition-colors">XP Leaderboards</a></li>
              <li><a href="/study" className="hover:text-indigo-600 transition-colors">AI Study Hub</a></li>
              <li><a href="/plans" className="hover:text-indigo-600 transition-colors">Membership Tiers</a></li>
            </ul>
          </div>

          {/* Links - Plans & Legal */}
          <div>
            <h4 className="text-slate-900 font-bold mb-5 tracking-wide uppercase text-xs">Plans & Legal</h4>
            <ul className="space-y-3 text-xs sm:text-sm text-slate-500 font-medium">
              <li><a href="/plans" className="hover:text-indigo-600 transition-colors">Plus Scholar</a></li>
              <li><a href="/plans" className="hover:text-indigo-600 transition-colors">Premium AI</a></li>
              <li><a href="/plans" className="hover:text-indigo-600 transition-colors">Lifetime Pass</a></li>
              <li><a href="/privacy-policy" className="hover:text-indigo-600 transition-colors">Privacy Policy</a></li>
              <li><a href="/terms-of-service" className="hover:text-indigo-600 transition-colors">Terms of Service</a></li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-slate-200 my-8" />

        {/* Bottom Section */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-400 font-medium">
          <p>© {new Date().getFullYear()} DeepStudy Technologies Inc. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>End-to-end encrypted focus analytics & secure payments</span>
          </div>
          <p className="text-slate-400">
            Building the future of deep work & adaptive AI learning.
          </p>
        </div>
      </div>
    </footer>
  );
};

const SocialLink = ({
  href,
  icon,
  label,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
}) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={label}
    className="p-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50 transition-all duration-300 hover:-translate-y-0.5 shadow-sm"
  >
    {icon}
  </a>
);
