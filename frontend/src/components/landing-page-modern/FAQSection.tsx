import { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Band, BandHeading } from './Band';

export const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqs = [
    {
      question: 'How does StudyAlone compare to traditional Pomodoro timers?',
      answer:
        'Standard timers only track time offline. StudyAlone combines real-time multiplayer focus rooms, synchronized lofi soundscapes, AI PDF study companions, task Kanban boards, and XP leaderboards into one seamless, distraction-free environment.',
    },
    {
      question: 'Is the Free tier genuinely free forever?',
      answer:
        'Yes! StudyAlone offers a robust permanent Free tier including full Pomodoro timer access, task Kanban management, custom lofi audio streams, and public focus room entry without any trial expiration.',
    },
    {
      question: 'What is included in the Plus Scholar vs Pro AI membership?',
      answer:
        'Plus Scholar unlocks unlimited private focus rooms, advanced analytics, custom ambient audio mixing, and priority badge customization. Pro AI includes everything in Plus, plus AI Exam Schedule Optimization, cognitive PDF study synthesis, Feynman active recall, and AI productivity diagnostic insights.',
    },
    {
      question: 'How do Multiplayer Focus Rooms and Synergy Multipliers work?',
      answer:
        'Multiplayer Focus Rooms allow you to study synchronously alongside peers with synchronized timers and ambient audio. When studying together, you unlock team synergy XP multipliers (up to 1.5x XP) and progress toward collective room targets that award +50 XP group celebration bonuses.',
    },
    {
      question: 'What is the Learning Journal and how does post-session debriefing work?',
      answer:
        'At the conclusion of each focus session, a structured debrief captures your reflections, energy rating (1-5), and focus depth (1-5). Sessions are organized chronologically at /journal with breakthrough milestone badges, turning daily study into an searchable personal knowledge archive.',
    },
    {
      question: 'Can I cancel or change my plan subscription at any time?',
      answer:
        'Absolutely. You can upgrade, downgrade, or cancel your subscription at any time with one click from your account settings. If you cancel, your Pro benefits remain active until the end of your billing cycle.',
    },
    {
      question: 'What is the Lifetime Founder Deal?',
      answer:
        'The Lifetime Founder Pass is a limited-edition one-time tier that grants you permanent access to all current and future Pro AI features, exclusive Founder profile badges, and direct input into our product roadmap.',
    },
  ];

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <Band tone="mint" id="faq">
      <div className="grid gap-4 lg:grid-cols-[1fr_1.7fr] lg:gap-16 lg:items-start">
        <div className="lg:sticky lg:top-28">
          <BandHeading
            stacked
            kicker="FAQ"
            title="Everything you need to know"
            description="Answers about features, plans and study rooms."
          />
        </div>

        {/* Accordion Container */}
        <div className="space-y-3 min-w-0">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <motion.div
                key={idx}
                initial={false}
                animate={{
                  borderColor: isOpen ? '#191918' : '#E6E4DF',
                  boxShadow: isOpen ? '0 8px 24px rgba(0,0,0,0.06)' : '0 1px 3px rgba(0,0,0,0.02)',
                }}
                transition={{ duration: 0.2 }}
                className="rounded-2xl border bg-white overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggleFAQ(idx)}
                  className="w-full py-5 px-6 sm:px-8 flex items-center justify-between text-left gap-4 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600 cursor-pointer group"
                >
                  <div className="flex items-start gap-3 sm:gap-4">
                    <span
                      className={`hidden sm:inline-block text-xs font-semibold tabular-nums mt-1 transition-colors ${
                        isOpen ? 'text-[#191918]' : 'text-[#B4B2AA] group-hover:text-[#75736C]'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={`font-semibold text-base sm:text-lg transition-colors ${
                        isOpen ? 'text-[#191918]' : 'text-[#44423D] group-hover:text-[#191918]'
                      }`}
                    >
                      {faq.question}
                    </span>
                  </div>

                  {/* Cool Animated Plus / Minus Icon Container */}
                  <motion.div
                    animate={{
                      backgroundColor: isOpen ? '#191918' : '#F4F4F0',
                      color: isOpen ? '#FFFFFF' : '#75736C',
                      rotate: isOpen ? 180 : 0,
                    }}
                    transition={{ duration: 0.25, ease: 'easeOut' }}
                    className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 group-hover:bg-[#EFECE6]"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={isOpen ? 'minus' : 'plus'}
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.6 }}
                        transition={{ duration: 0.15, ease: 'easeOut' }}
                      >
                        {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                      </motion.div>
                    </AnimatePresence>
                  </motion.div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="content"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 sm:px-8 pb-6 sm:pl-[52px] text-sm sm:text-[15px] text-[#666560] leading-relaxed border-t border-[#E6E4DF]/60 pt-4 font-normal break-words">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </Band>
  );
};
