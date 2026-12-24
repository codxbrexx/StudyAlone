import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const tones = {
  paper: 'bg-[#F8FAFC]',
  white: 'bg-white',
  mint: 'bg-brand-light',
  dark: 'bg-brand-dark',
};

interface BandProps {
  tone: keyof typeof tones;
  id?: string;
  label?: string;
  className?: string;
  children: ReactNode;
}

/** Full-width landing section whose rounded top overlaps the section above it. */
export const Band = ({ tone, id, label, className, children }: BandProps) => (
  <section
    id={id}
    aria-label={label}
    className={cn(
      'relative w-full -mt-8 md:-mt-12 rounded-t-[32px] md:rounded-t-[48px] px-4 sm:px-8 lg:px-16 pt-20 pb-28 md:pt-28 md:pb-36',
      tones[tone],
      className
    )}
  >
    <div className="mx-auto w-full max-w-6xl">{children}</div>
  </section>
);

interface BandHeadingProps {
  kicker: string;
  title: string;
  description: string;
  dark?: boolean;
  stacked?: boolean;
  children?: ReactNode;
}

/** Tag and title on the left, description (and optional action) on the right, or below when stacked. */
export const BandHeading = ({
  kicker,
  title,
  description,
  dark,
  stacked,
  children,
}: BandHeadingProps) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    className={cn(
      'grid gap-5',
      stacked ? 'mb-8' : 'mb-10 md:mb-14 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-16'
    )}
  >
    <div>
      <span
        className={cn(
          'inline-block rounded-md px-2.5 py-1 mb-4 font-mono text-[11px] font-semibold uppercase tracking-wider',
          dark ? 'bg-indigo-500 text-indigo-950' : 'bg-indigo-600 text-white'
        )}
      >
        {kicker}
      </span>
      <h2
        className={cn(
          'font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight leading-[1.1] text-balance',
          dark ? 'text-white' : 'text-[#191918]'
        )}
      >
        {title}
      </h2>
    </div>
    <div className="space-y-5">
      <p
        className={cn(
          'text-sm sm:text-base leading-relaxed',
          stacked && 'max-w-3xl',
          dark ? 'text-indigo-200' : 'text-slate-600'
        )}
      >
        {description}
      </p>
      {children}
    </div>
  </motion.div>
);
