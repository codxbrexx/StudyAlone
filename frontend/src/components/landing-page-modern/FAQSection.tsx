import { useState } from 'react';
import { HelpCircle, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      question: 'How does DeepStudy compare to traditional Pomodoro timers?',
      answer:
        'Standard timers only track time offline. DeepStudy combines real-time multiplayer focus rooms, synchronized lofi soundscapes, AI PDF study companions, task Kanban boards, and XP leaderboards into one seamless, distraction-free environment.',
    },
    {
      question: 'Is the Free tier genuinely free forever?',
      answer:
        'Yes! DeepStudy offers a robust permanent Free tier including full Pomodoro timer access, task Kanban management, custom lofi audio streams, and public focus room entry without any trial expiration.',
    },
    {
      question: 'What is included in the Plus Scholar vs Premium AI membership?',
      answer:
        'Plus Scholar ($1.99/mo) unlocks unlimited private focus rooms, advanced analytics, custom ambient audio mixing, and priority badge customization. Premium AI ($3.99/mo) includes everything in Plus, plus AI Exam Schedule Optimization, PDF document quizzing, and AI focus pattern insights.',
    },
    {
      question: 'How do Multiplayer Focus Rooms work and are they private?',
      answer:
        'Multiplayer Focus Rooms allow you to study synchronously alongside peers. You can create public open rooms or password-protected private rooms for your study group or class. All session timers are synchronized in real time via WebSockets.',
    },
    {
      question: 'Can I cancel or change my plan subscription at any time?',
      answer:
        'Absolutely. You can upgrade, downgrade, or cancel your subscription at any time with one click from your account settings. If you cancel, your premium benefits remain active until the end of your billing cycle.',
    },
    {
      question: 'What is the Lifetime Founder Deal?',
      answer:
        'The Lifetime Founder Pass is a limited-edition $19.99 one-time payment that grants you permanent access to all current and future Premium AI features, exclusive Founder profile badges, and direct input into our product roadmap.',
    },
  ];

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="relative w-full py-16 md:py-24 px-4 sm:px-8 lg:px-16 max-w-5xl mx-auto" id="faq">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-slate-900">
          Everything You Need to Know
        </h2>
        <p className="text-sm sm:text-base text-slate-600 mt-3 max-w-xl mx-auto">
          Have questions about DeepStudy features, pricing, or multiplayer rooms? We've got answers.
        </p>
      </div>

      {/* Accordion Container */}
      <div className="space-y-4">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className={`rounded-2xl border overflow-hidden transition-colors duration-300 ${
                isOpen
                  ? 'bg-white border-indigo-200 shadow-[0_8px_30px_rgba(99,102,241,0.06)]'
                  : 'bg-white/80 border-slate-200 hover:border-slate-300'
              }`}
            >
              <button
                onClick={() => toggleFAQ(idx)}
                className="w-full py-5 px-6 sm:px-8 flex items-center justify-between text-left gap-4 focus:outline-none"
              >
                <span className="font-bold text-base sm:text-lg text-slate-900">
                  {faq.question}
                </span>
                <motion.div
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                  className={`p-2 rounded-full shrink-0 ${
                    isOpen ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <ChevronDown className="w-4 h-4" />
                </motion.div>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    key="content"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.04, 0.62, 0.23, 0.98] }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 sm:px-8 pb-6 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-4">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
};
