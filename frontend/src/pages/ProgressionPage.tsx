import { useEffect, useState } from 'react';
import { useBadgeStore } from '@/store/useBadgeStore';
import { LEVEL_CONFIG, getLevelDef, getNextLevelDef, getRankColor, calculateDynamicSaturation, getRankTier } from '@/utils/levelUtils';
import { LevelBadge } from '@/components/gamification/LevelBadge';
import { BadgeGrid } from '@/components/gamification/BadgeGrid';
import { FrameOfTheDay } from '@/components/gamification/FrameOfTheDay';
import { ProfileFrame } from '@/components/gamification/ProfileFrame';
import { Trophy, Flame, Award, Sparkles, Check, Lock, ShieldCheck, MapPin } from 'lucide-react';

export function ProgressionPage() {
  const {
    xpSummary,
    badges,
    frames,
    equippedFrame,
    fetchXpSummary,
    fetchBadges,
    fetchFrames,
    fetchFrameOfTheDay,
    equipFrame,
    activateShield,
    isLoading,
  } = useBadgeStore();

  const [activeTab, setActiveTab] = useState<'badges' | 'frames' | 'roadmap'>('badges');

  useEffect(() => {
    fetchXpSummary();
    fetchBadges();
    fetchFrames();
    fetchFrameOfTheDay();
  }, [fetchXpSummary, fetchBadges, fetchFrames, fetchFrameOfTheDay]);

  const currentLevel = xpSummary?.level || 1;
  const currentDef = getLevelDef(currentLevel);
  const nextDef = getNextLevelDef(currentLevel);
  const totalXP = xpSummary?.totalXP || 0;
  const currentLevelXP = currentDef.minXP;
  const nextLevelXP = nextDef ? nextDef.minXP : currentLevelXP;
  const xpNeeded = Math.max(0, nextLevelXP - totalXP);
  const progressPercent = xpSummary?.progressPercent || 0;
  const currentRankColor = getRankColor(currentLevel, totalXP);
  const currentSaturation = calculateDynamicSaturation(currentLevel, totalXP);
  const rankTierInfo = getRankTier(currentLevel);

  return (
    <div className="max-w-7xl mx-auto space-y-8 pt-4 sm:pt-6 p-4 md:p-6 pb-24 font-sans text-white">
      {/* Hero Header: Level Status & XP Progress */}
      <div className="relative overflow-hidden rounded-3xl bg-[#0c0e14]/40 backdrop-blur-2xl border border-white/20 p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          {/* User Level Identity */}
          <div className="flex items-center gap-5 text-center md:text-left">
            <ProfileFrame frameId={equippedFrame} className="w-20 h-20 sm:w-24 sm:h-24 shrink-0">
              <div
                className="w-full h-full rounded-full flex items-center justify-center font-extrabold text-2xl transition-colors"
                style={{
                  backgroundColor: `${currentRankColor}20`,
                  color: currentRankColor,
                }}
              >
                L{currentDef.level}
              </div>
            </ProfileFrame>

            <div className="space-y-1.5">
              <div className="flex items-center justify-center md:justify-start gap-2 flex-wrap">
                <LevelBadge level={currentDef.level} size="md" showTitle />
                <span
                  className="text-xs font-semibold px-2.5 py-0.5 rounded-full border transition-colors"
                  style={{
                    backgroundColor: `${rankTierInfo.color}18`,
                    borderColor: `${rankTierInfo.color}40`,
                    color: rankTierInfo.color,
                  }}
                >
                  {rankTierInfo.name} · {currentSaturation}% Saturation
                </span>
                <span className="text-xs text-white/50 font-mono">
                  {totalXP.toLocaleString()} Total XP
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Rank: <span style={{ color: currentRankColor }}>{currentDef.title}</span>
              </h1>

              <p className="text-xs text-white/60 max-w-lg">
                Your username identity is proudly displayed in{' '}
                <span className="font-semibold" style={{ color: currentRankColor }}>
                  {currentDef.title} ({rankTierInfo.name})
                </span>{' '}
                coloring with dynamic{' '}
                <span className="font-mono text-white/90">{currentSaturation}%</span> saturation that increases as you gain XP towards the next level.
              </p>
            </div>
          </div>

          {/* Quick Metrics Badges */}
          <div className="flex items-center gap-3 shrink-0 flex-wrap justify-center">
            <div className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-center">
              <p className="text-[10px] text-white/40 uppercase font-bold tracking-wider">Today's XP</p>
              <p className="text-xl font-extrabold font-mono text-cyan-300 flex items-center justify-center gap-1">
                <span>{xpSummary?.dailyXP || 0}</span>
                <span className="text-xs text-white/40 font-normal">/ {xpSummary?.dailyXPCap || 500}</span>
              </p>
            </div>

            <div className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-center">
              <p className="text-[10px] text-white/40 uppercase font-bold tracking-wider">Current Streak</p>
              <p className="text-xl font-extrabold font-mono text-amber-300 flex items-center justify-center gap-1">
                <Flame className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span>{xpSummary?.currentStreak || 0}d</span>
              </p>
            </div>

            <div className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-center">
              <p className="text-[10px] text-white/40 uppercase font-bold tracking-wider">Badges Earned</p>
              <p className="text-xl font-extrabold font-mono text-purple-300 flex items-center justify-center gap-1">
                <Award className="w-4 h-4 text-purple-400" />
                <span>
                  {xpSummary?.earnedBadgesCount || 0} / {xpSummary?.totalBadgesCount || 21}
                </span>
              </p>
            </div>

            <button
              onClick={activateShield}
              disabled={xpSummary?.streakShield?.active}
              className={`px-4 py-3 rounded-2xl border text-center transition-all cursor-pointer ${
                xpSummary?.streakShield?.active
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                  : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:text-white'
              }`}
              title="Protects streak from breaking if you miss a study day"
            >
              <p className="text-[10px] uppercase font-bold tracking-wider opacity-60">Streak Shield</p>
              <p className="text-xs font-bold flex items-center justify-center gap-1 pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>{xpSummary?.streakShield?.active ? 'Protected' : 'Activate'}</span>
              </p>
            </button>
          </div>
        </div>

        {/* Progress Bar to Next Level */}
        {nextDef && (
          <div className="space-y-2 pt-2 border-t border-white/10">
            <div className="flex items-center justify-between text-xs font-mono text-white/70">
              <span>
                Progress to Level {nextDef.level} ({nextDef.title})
              </span>
              <span>
                {xpNeeded.toLocaleString()} XP remaining ({progressPercent}%)
              </span>
            </div>

            <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden relative">
              <div
                className="h-full rounded-full bg-gradient-to-r from-teal-400 via-indigo-400 to-pink-500 transition-all duration-700"
                style={{ width: `${Math.max(3, progressPercent)}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Frame of the Day Discovery Card */}
      <FrameOfTheDay />

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-3 overflow-x-auto">
        {[
          { id: 'badges', label: 'Badge Trophy Shelf', icon: Award },
          { id: 'frames', label: 'Avatar Frames Closet', icon: Sparkles },
          { id: 'roadmap', label: 'Level Progression Roadmap', icon: MapPin },
        ].map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
                isSelected
                  ? 'bg-white text-black shadow-md'
                  : 'bg-white/5 border border-white/10 text-white/60 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Badges */}
      {activeTab === 'badges' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-purple-400" />
              <span>Lifetime Study Achievements</span>
            </h2>
          </div>
          <BadgeGrid badges={badges} isLoading={isLoading} />
        </div>
      )}

      {/* Tab 2: Avatar Frames */}
      {activeTab === 'frames' && (
        <div className="space-y-6">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <span>Profile Frame Rings</span>
            </h2>
            <p className="text-xs text-white/50">
              Frames encircle your avatar in Focus Rooms and your profile identity. Equip any unlocked frame.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {frames.map((frame) => {
              const isEquipped = equippedFrame === frame.id;
              const isUnlocked = frame.unlocked;

              return (
                <div
                  key={frame.id}
                  className={`rounded-2xl border p-5 backdrop-blur-xl transition-all duration-300 flex flex-col justify-between ${
                    isEquipped
                      ? 'bg-purple-950/20 border-purple-400/50 shadow-[0_0_20px_rgba(168,85,247,0.2)]'
                      : isUnlocked
                      ? 'bg-white/5 border-white/10 hover:border-white/20'
                      : 'bg-white/[0.02] border-white/5 opacity-60'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    {/* Ring Preview */}
                    <ProfileFrame frameId={frame.id} className="w-14 h-14 shrink-0">
                      <div className="w-full h-full bg-white/10 flex items-center justify-center text-[10px] font-bold text-white">
                        {frame.name.charAt(0)}
                      </div>
                    </ProfileFrame>

                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-sm text-white truncate">
                          {frame.name}
                        </h4>
                        <span className="text-[9px] uppercase font-mono px-2 py-0.5 rounded-full bg-white/10 text-white/70">
                          {frame.tier}
                        </span>
                      </div>
                      <p className="text-xs text-white/60 leading-relaxed">
                        {frame.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 mt-2 border-t border-white/10 flex items-center justify-between">
                    {isUnlocked ? (
                      <button
                        onClick={() => equipFrame(frame.id)}
                        disabled={isEquipped}
                        className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                          isEquipped
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-default'
                            : 'bg-white text-black hover:bg-white/90 cursor-pointer'
                        }`}
                      >
                        {isEquipped ? (
                          <>
                            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                            <span>Equipped</span>
                          </>
                        ) : (
                          <span>Equip Frame</span>
                        )}
                      </button>
                    ) : (
                      <div className="w-full py-2 px-3 rounded-xl bg-white/5 border border-white/5 text-center text-xs text-white/40 flex items-center justify-center gap-1.5">
                        <Lock className="w-3.5 h-3.5" />
                        <span>Locked Perk</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 3: Level Progression Roadmap */}
      {activeTab === 'roadmap' && (
        <div className="space-y-6">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              <span>Full Level Progression Roadmap (Levels 1 — 15)</span>
            </h2>
            <p className="text-xs text-white/50">
              Levels require exponential study focus. Every rank milestone grants a distinct username color.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {LEVEL_CONFIG.map((lvl) => {
              const isCurrent = lvl.level === currentLevel;
              const isPast = lvl.level < currentLevel;

              return (
                <div
                  key={lvl.level}
                  className={`rounded-2xl border p-4 backdrop-blur-xl transition-all ${
                    isCurrent
                      ? 'bg-white/10 border-white/30 shadow-[0_0_20px_rgba(255,255,255,0.1)] ring-1 ring-white/30'
                      : isPast
                      ? 'bg-white/5 border-white/10 opacity-75'
                      : 'bg-white/[0.02] border-white/5 opacity-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <LevelBadge level={lvl.level} size="sm" />
                      <div>
                        <h4
                          className="font-bold text-sm"
                          style={{ color: lvl.accentHex }}
                        >
                          {lvl.title}
                        </h4>
                        <p className="text-[10px] text-white/40 font-mono">
                          {lvl.minXP.toLocaleString()} XP Required
                        </p>
                      </div>
                    </div>

                    {isCurrent ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400 text-black uppercase">
                        Current
                      </span>
                    ) : isPast ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center gap-1">
                        <Check className="w-3 h-3" /> Achieved
                      </span>
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-white/30" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
