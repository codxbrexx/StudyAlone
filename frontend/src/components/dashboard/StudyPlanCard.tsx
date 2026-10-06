import { useEffect } from 'react';
import { motion, type Variants } from 'framer-motion';
import { useAiStore } from '@/store/useAiStore';
import { BookOpen, RefreshCw, Calendar, Loader2, Settings, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

const activityColors: Record<string, string> = {
  Study: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  Revision: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Practice: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  'Mock Test': 'bg-purple-500/15 text-purple-300 border-purple-500/30',
};

export function StudyPlanCard() {
  const studyPlan = useAiStore((s) => s.studyPlan);
  const planLoading = useAiStore((s) => s.planLoading);
  const planError = useAiStore((s) => s.planError);
  const fetchStudyPlan = useAiStore((s) => s.fetchStudyPlan);
  const regenerateStudyPlan = useAiStore((s) => s.regenerateStudyPlan);
  const studyProfile = useAiStore((s) => s.studyProfile);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStudyPlan();
  }, [fetchStudyPlan]);

  const plan = studyPlan?.plan;
  const currentWeek = plan?.weeks?.[0];

  // No study profile set up
  if (!studyProfile?.stream && !studyProfile?.subjects?.length) {
    return (
      <motion.div variants={item}>
        <div className="bg-[#1e1e1f] border border-[#343435] rounded-2xl p-6 sm:p-8 shadow-2xl flex flex-col items-center text-center justify-center min-h-[250px] font-sans text-white space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-purple-500/20 text-purple-300 flex items-center justify-center border border-purple-500/30">
            <BookOpen className="h-7 w-7" />
          </div>

          <div className="space-y-1 max-w-md">
            <h3 className="text-xl font-bold tracking-tight text-white">Personalized AI Study Schedule</h3>
            <p className="text-xs text-neutral-400 font-medium">
              Configure your study stream and target subjects in settings to automatically generate an adaptive study schedule.
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#282829] text-neutral-300 text-xs font-semibold border border-[#343435]">
            <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
            <span>Profile Configuration Required</span>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={() => navigate('/settings?tab=study')}
              className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-6 py-2.5 rounded-xl text-xs shadow-md transition-colors flex items-center gap-2 cursor-pointer"
            >
              <Settings className="h-4 w-4" />
              <span>Set Up Profile</span>
            </button>
            <button
              onClick={() => navigate('/settings?tab=study')}
              className="bg-[#282829] border border-[#343435] hover:bg-[#343435] text-purple-300 font-bold px-6 py-2.5 rounded-xl text-xs transition-colors flex items-center gap-2 cursor-pointer"
            >
              <span>AI Quick Setup</span>
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div variants={item} className="font-sans text-white">
      <div className="bg-[#1e1e1f] border border-[#343435] rounded-2xl p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-[#343435] pb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-purple-400" />
            <h3 className="text-base font-bold text-white">Adaptive AI Study Plan</h3>
          </div>
          <button
            onClick={regenerateStudyPlan}
            disabled={planLoading}
            className="text-xs font-bold text-neutral-300 hover:text-white flex items-center gap-1.5 bg-[#282829] px-3 py-1.5 rounded-xl border border-[#343435] hover:bg-[#343435] transition-colors disabled:opacity-50 cursor-pointer"
          >
            {planLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            <span>{plan ? 'Regenerate Schedule' : 'Generate Schedule'}</span>
          </button>
        </div>

        {planLoading && !plan && (
          <div className="flex items-center justify-center py-8 gap-2 text-xs font-medium text-neutral-400">
            <Loader2 className="h-4 w-4 animate-spin text-purple-400" />
            Analyzing profile and constructing optimal study roadmap...
          </div>
        )}

        {planError && !plan && (
          <p className="text-xs text-neutral-400 text-center py-4">{planError}</p>
        )}

        {currentWeek && (
          <div className="space-y-3">
            {plan?.examDate && (
              <div className="flex items-center justify-between text-xs text-neutral-400 font-medium">
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-purple-400" />
                  <span>Exam Target Date: {new Date(plan.examDate).toLocaleDateString()}</span>
                </div>
                {currentWeek.theme && (
                  <span className="font-bold text-purple-300 bg-purple-500/15 border border-purple-500/30 px-2.5 py-0.5 rounded-full">
                    Week {currentWeek.weekNumber}: {currentWeek.theme}
                  </span>
                )}
              </div>
            )}

            <div className="space-y-2 pt-2">
              {currentWeek.dailyPlans?.slice(0, 5).map((dayPlan, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-[#282829] border border-[#343435]">
                  <span className="text-xs font-bold text-neutral-400 w-12 pt-0.5 shrink-0 uppercase tracking-wider">
                    {dayPlan.day?.slice(0, 3)}
                  </span>
                  <div className="flex flex-wrap gap-2 flex-1">
                    {dayPlan.subjects?.map((subject, j) => (
                      <span
                        key={j}
                        className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${
                          activityColors[subject.activity] || 'bg-[#1e1e1f] text-neutral-300 border-[#343435]'
                        }`}
                      >
                        {subject.name} · {subject.hours}h
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {plan && (plan.weeks?.length ?? 0) > 1 && (
              <p className="text-[11px] text-neutral-400 text-center pt-1 font-medium">
                {plan.totalWeeks || plan.weeks?.length} total weeks planned · Showing Week {currentWeek.weekNumber}
              </p>
            )}
          </div>
        )}

        {!planLoading && !plan && !planError && (
          <div className="text-center py-6">
            <button
              onClick={regenerateStudyPlan}
              className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-6 py-2.5 rounded-xl text-xs shadow-md transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Generate AI Study Schedule</span>
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
