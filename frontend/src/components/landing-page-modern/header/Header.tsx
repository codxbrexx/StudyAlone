import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu, X } from 'lucide-react';
import { InteractiveHoverButton } from '@/components/ui/interactive-hover-button';
import { CLOUDINARY_ASSETS } from '@/constants/cloudinaryAssets';

const navLinks = [
  { href: '#features', label: 'Features' },
  { href: '#compare', label: 'Compare' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#roadmap', label: 'Roadmap' },
  { href: '#faq', label: 'FAQ' },
];

const Header = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileOpen(false);
    const el = document.getElementById(href.substring(1));
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-0 left-0 right-0 z-40 w-full max-w-full mx-auto flex items-center justify-between py-3 px-4 md:py-4 md:px-16 lg:px-24 bg-transparent md:bg-[#FAF9F5] md:border-b md:border-[#E6E4DF] md:shadow-xs pointer-events-none"
    >
      <div className="flex items-center justify-between w-full h-full">
        {/* ── Desktop Logo (Hidden on mobile per request: no top navbar on small devices) ── */}
        <a
          href="/"
          className="hidden md:flex items-center gap-0.5 transition-opacity hover:opacity-80 pointer-events-auto"
          style={{ textDecoration: 'none' }}
        >
          <img
            src={CLOUDINARY_ASSETS.iconDark}
            alt="StudyAlone"
            crossOrigin="anonymous"
            referrerPolicy="no-referrer"
            onError={(e) => { (e.currentTarget as HTMLImageElement).src = CLOUDINARY_ASSETS.iconDark; }}
            className="w-auto h-8 md:h-9 object-contain"
          />
          <span className="font-serif text-2xl font-bold tracking-tight text-[#191918]">
            StudyAlone
          </span>
        </a>

        {/* ── Center Nav (Desktop only) ── */}
        <nav className="hidden md:flex items-center gap-1.5 absolute left-1/2 -translate-x-1/2 pointer-events-auto">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => scrollToSection(e, link.href)}
              className="px-4 py-2 text-[13px] font-semibold text-slate-600 hover:text-slate-900 rounded-full transition-all duration-200 hover:bg-black/5"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* ── Right CTAs (Desktop only) ── */}
        <div className="hidden md:flex items-center gap-3 pointer-events-auto">
          <a
            href="/login"
            className="text-[13px] font-semibold text-slate-700 hover:text-slate-900 transition-colors px-4 py-2"
          >
            Log in
          </a>
          <InteractiveHoverButton
            onClick={() => window.location.href = '/register'}
            text="Sign Up"
            className="text-xs font-bold py-2 px-5 bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-600/20"
          />
        </div>

        {/* ── Mobile Menu (In the right for small devices) ── */}
        <div className="md:hidden ml-auto pointer-events-auto">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <button
                aria-label="Open navigation menu"
                className="flex items-center justify-center w-11 h-11 rounded-2xl bg-white/90 backdrop-blur-xl border border-slate-200/80 shadow-md text-slate-800 hover:bg-white active:scale-95 transition-all cursor-pointer"
              >
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-full sm:w-[320px] p-0 border-l border-slate-200 bg-[#FAF9F5]"
            >
              <div className="flex flex-col h-full p-8">
                {/* Mobile brand */}
                <a href="/" className="flex items-center gap-3 mb-8">
                  <img
                    src={CLOUDINARY_ASSETS.iconDark}
                    alt="StudyAlone"
                    crossOrigin="anonymous"
                    referrerPolicy="no-referrer"
                    onError={(e) => { (e.currentTarget as HTMLImageElement).src = CLOUDINARY_ASSETS.iconDark; }}
                    className="h-9 w-auto object-contain"
                  />
                  <span className="text-xl font-bold text-slate-900 tracking-tight font-serif">StudyAlone</span>
                </a>

                {/* Nav links */}
                <nav className="flex flex-col gap-2 mb-auto">
                  {navLinks.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={(e) => scrollToSection(e, link.href)}
                      className="px-4 py-3 text-sm font-semibold text-slate-700 hover:text-slate-900 hover:bg-black/5 rounded-xl transition-colors"
                    >
                      {link.label}
                    </a>
                  ))}
                </nav>

                {/* Auth buttons */}
                <div className="flex flex-col gap-3 pt-6 border-t border-slate-200">
                  <a
                    href="/login"
                    className="w-full text-center py-3 text-sm font-semibold text-slate-700 hover:text-slate-900 border border-slate-200 hover:border-slate-300 rounded-xl transition-all bg-white"
                  >
                    Log in
                  </a>
                  <a
                    href="/register"
                    className="w-full text-center py-3 text-sm font-bold text-white rounded-xl shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40 transition-all"
                    style={{
                      background: 'linear-gradient(135deg, #6D5EF9 0%, #8B7CF6 100%)',
                    }}
                  >
                    Sign Up Free
                  </a>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </motion.header>
  );
};

export default Header;
