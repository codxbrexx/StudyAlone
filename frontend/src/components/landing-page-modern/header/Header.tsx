import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowRight } from 'lucide-react';
import { InteractiveHoverButton } from '@/components/ui/interactive-hover-button';
import { CLOUDINARY_ASSETS } from '@/constants/cloudinaryAssets';

const navLinks = [
  { href: '#features', label: 'Features' },
  { href: '#compare', label: 'Compare' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#roadmap', label: 'Roadmap' },
  { href: '#faq', label: 'FAQ' },
];

const Header: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close on ESC and lock body scroll while open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };

    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen]);

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileOpen(false);
    const el = document.getElementById(href.substring(1));
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-0 left-0 right-0 z-40 w-full max-w-full mx-auto flex items-center justify-between py-3 px-4 md:py-4 md:px-16 lg:px-24 bg-transparent md:bg-[#FAF9F5] md:border-b md:border-[#E6E4DF] md:shadow-xs pointer-events-none"
      >
        <div className="flex items-center justify-between w-full h-full">
          {/* ── Logo: Matching glassmorphic pill on small devices with symmetric alignment ── */}
          <a
            href="/"
            className="flex items-center gap-2.5 h-11 px-3 sm:px-4 rounded-2xl bg-white/90 md:bg-transparent backdrop-blur-xl md:backdrop-blur-none border border-slate-200/80 md:border-none shadow-md md:shadow-none transition-all hover:opacity-90 active:scale-95 pointer-events-auto"
            style={{ textDecoration: 'none' }}
          >
            <img
              src={CLOUDINARY_ASSETS.iconDark}
              alt="StudyAlone"
              crossOrigin="anonymous"
              referrerPolicy="no-referrer"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = CLOUDINARY_ASSETS.iconDark;
              }}
              className="w-6 h-6 md:w-8 md:h-8 object-contain"
            />
            <span className="font-serif text-lg sm:text-xl md:text-2xl font-bold tracking-tight text-[#191918]">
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
              onClick={() => (window.location.href = '/register')}
              text="Sign Up"
              className="text-xs font-bold py-2 px-5 bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-600/20"
            />
          </div>

          {/* ── Mobile Menu Trigger (On the right for small devices) ── */}
          <div className="md:hidden ml-auto pointer-events-auto">
            <button
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="flex items-center justify-center w-11 h-11 rounded-2xl bg-white/90 backdrop-blur-xl border border-slate-200/80 shadow-md text-slate-800 hover:bg-white active:scale-95 transition-all cursor-pointer"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </motion.header>

      {/* ── Smooth Mobile Navigation Drawer ── */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex justify-end">
            {/* Backdrop with smooth fade */}
            <motion.div
              key="mobile-nav-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-xs cursor-pointer"
              aria-hidden="true"
            />

            {/* Slide-out drawer with butter-smooth spring transition */}
            <motion.aside
              key="mobile-nav-drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{
                type: 'spring',
                damping: 30,
                stiffness: 300,
                mass: 0.8,
              }}
              className="relative z-10 w-[85%] max-w-[340px] h-full bg-[#FAF9F5] border-l border-[#E6E4DF] shadow-2xl flex flex-col justify-between overflow-y-auto"
              aria-label="Mobile Navigation"
            >
              {/* Drawer Top Row */}
              <div className="p-6 pb-4 border-b border-[#E6E4DF]/70 flex items-center justify-between">
                <a
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5"
                >
                  <img
                    src={CLOUDINARY_ASSETS.iconDark}
                    alt="StudyAlone"
                    crossOrigin="anonymous"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = CLOUDINARY_ASSETS.iconDark;
                    }}
                    className="h-8 w-auto object-contain"
                  />
                  <span className="text-xl font-bold text-slate-900 tracking-tight font-serif">
                    StudyAlone
                  </span>
                </a>

                <button
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-center text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Navigation Links with subtle cascade */}
              <div className="flex-1 px-5 py-6 flex flex-col gap-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 px-3 mb-2">
                  Navigation
                </div>
                {navLinks.map((link, index) => (
                  <motion.a
                    key={link.href}
                    href={link.href}
                    initial={{ opacity: 0, x: 15 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.04 * (index + 1), duration: 0.2 }}
                    onClick={(e) => scrollToSection(e, link.href)}
                    className="flex items-center justify-between px-3.5 py-3 text-sm font-semibold text-slate-700 hover:text-indigo-600 hover:bg-indigo-50/60 rounded-xl transition-all"
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-600" />
                  </motion.a>
                ))}
              </div>

              {/* Drawer Bottom Actions */}
              <div className="p-6 border-t border-[#E6E4DF] bg-white/60 flex flex-col gap-3">
                <a
                  href="/login"
                  className="w-full text-center py-3 text-sm font-semibold text-slate-800 bg-white border border-slate-200/90 rounded-xl shadow-xs hover:bg-slate-50 transition-all"
                >
                  Log in
                </a>
                <a
                  href="/register"
                  className="w-full text-center py-3 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md shadow-indigo-600/20 transition-all"
                >
                  Sign Up Free
                </a>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Header;
