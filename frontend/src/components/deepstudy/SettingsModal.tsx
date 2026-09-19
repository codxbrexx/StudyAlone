import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, Plus, Info } from 'lucide-react';
import { useSettingsStore } from '@/store/useSettingsStore';
import { FocusGuardianSettings } from '@/components/settings/FocusGuardianSettings';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// iOS-Style Toggle Switch matching reference screenshots
const ToggleSwitch = ({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
      checked ? 'bg-[#2080ff]' : 'bg-[#32383e]'
    }`}
    role="switch"
    aria-checked={checked}
  >
    <span
      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
        checked ? 'translate-x-5' : 'translate-x-0'
      }`}
    />
  </button>
);

const FONTS = [
  'Inter',
  'Poppins',
  'Roboto',
  'Open Sans',
  'Lato',
  'Montserrat',
  'Nunito',
  'Raleway',
  'Source Sans 3',
  'PT Sans',
  'Merriweather',
  'Playfair Display',
];

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { settings, updateSettings } = useSettingsStore();

  const [activeTab, setActiveTab] = useState<'timer' | 'audio' | 'theme' | 'other' | 'guardian'>('timer');
  const [fontSearch, setFontSearch] = useState('');
  const [newSite, setNewSite] = useState('');
  const [newQuote, setNewQuote] = useState('');

  if (!isOpen) return null;

  const filteredFonts = FONTS.filter((f) =>
    f.toLowerCase().includes(fontSearch.toLowerCase())
  );

  const handleAddSite = () => {
    if (!newSite.trim()) return;
    if (settings.deepFocusTab === 'allow') {
      updateSettings({ allowedSites: [...settings.allowedSites, newSite.trim()] });
    } else {
      updateSettings({ blockedSites: [...settings.blockedSites, newSite.trim()] });
    }
    setNewSite('');
  };

  const handleAddQuote = () => {
    if (!newQuote.trim()) return;
    updateSettings({ motivationQuotes: [...settings.motivationQuotes, newQuote.trim()] });
    setNewQuote('');
  };

  return (
    <AnimatePresence>
      <div onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop click (clean transparent, no dark shade) */}
        <div
          onClick={onClose}
          className="fixed inset-0 bg-transparent"
        />

        <motion.div
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="relative w-full max-w-3xl bg-[#0B0E14] border border-[#1E2430] rounded-2xl p-4 sm:p-6 md:p-8 shadow-2xl text-white font-sans select-none space-y-4 sm:space-y-5 max-h-[90vh] overflow-y-auto custom-scrollbar z-10"
        >
          {/* Top Bar: Title & Close Button */}
          <div className="flex items-center justify-between pb-1">
            <h2 className="text-xl font-extrabold text-white tracking-tight">Settings</h2>
            <button
              type="button"
              onClick={onClose}
              className="text-white/50 hover:text-white transition-colors p-1.5 rounded-xl hover:bg-white/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-3.5 sm:gap-6 border-b border-white/10 text-xs sm:text-sm font-semibold overflow-x-auto no-scrollbar whitespace-nowrap pb-1 sm:pb-0">
            {(['timer', 'audio', 'theme', 'other', 'guardian'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`pb-2 capitalize transition-colors relative cursor-pointer ${
                  activeTab === tab ? 'text-white font-bold' : 'text-white/50 hover:text-white/80'
                }`}
              >
                {tab}
                {activeTab === tab && (
                  <motion.div
                    layoutId="activeTabUnderline"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-white rounded-full"
                  />
                )}
              </button>
            ))}
          </div>

          {/* TAB CONTENT: TIMER */}
          {activeTab === 'timer' && (
            <div className="space-y-4 pt-1 text-sm">
              {/* Auto start break */}
              <div className="flex items-center justify-between py-1">
                <span className="font-semibold text-white/90">Auto start break</span>
                <ToggleSwitch
                  checked={settings.autoStartBreak}
                  onChange={(v) => updateSettings({ autoStartBreak: v })}
                />
              </div>

              {/* Auto start pomodoro */}
              <div className="flex items-center justify-between py-1">
                <span className="font-semibold text-white/90">Auto start pomodoro</span>
                <ToggleSwitch
                  checked={settings.autoStartPomodoro}
                  onChange={(v) => updateSettings({ autoStartPomodoro: v })}
                />
              </div>

              {/* Long-break interval */}
              <div className="flex items-center justify-between py-1">
                <span className="font-semibold text-white/90">Long-break interval</span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={settings.longBreakInterval}
                  onChange={(e) => updateSettings({ longBreakInterval: Number(e.target.value) })}
                  className="w-20 bg-[#000000] border border-white/20 rounded-xl px-3 py-1 text-center text-sm font-semibold text-white focus:outline-none focus:border-white/50"
                />
              </div>

              {/* Auto mini timer */}
              <div className="flex items-center justify-between py-1">
                <div>
                  <h4 className="font-semibold text-white/90">Auto mini timer</h4>
                  <p className="text-[11px] text-white/40">
                    Show the mini timer when you switch away from StudyFoc.us.
                  </p>
                </div>
                <ToggleSwitch
                  checked={settings.autoMiniTimer}
                  onChange={(v) => updateSettings({ autoMiniTimer: v })}
                />
              </div>

              {/* 24-Hour Clock */}
              <div className="flex items-center justify-between py-1">
                <div>
                  <h4 className="font-semibold text-white/90">24-Hour Clock</h4>
                  <p className="text-[11px] text-white/40">
                    Switches the clock between 12-hour and 24-hour format
                  </p>
                </div>
                <ToggleSwitch
                  checked={settings.use24HourClock}
                  onChange={(v) => updateSettings({ use24HourClock: v })}
                />
              </div>

              {/* Section Header: Prepare time */}
              <div className="pt-3 border-t border-white/10 space-y-3">
                <h3 className="text-sm font-bold text-white tracking-wide border-b border-white/10 pb-1.5">
                  Prepare time
                </h3>

                <div className="flex items-center justify-between py-1">
                  <div>
                    <h4 className="font-semibold text-white/90">Enable Prepare Time</h4>
                    <p className="text-[11px] text-white/40">
                      Take a few seconds to prepare your mind before deep focus.
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={settings.enablePrepareTime}
                    onChange={(v) => updateSettings({ enablePrepareTime: v })}
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: AUDIO */}
          {activeTab === 'audio' && (
            <div className="space-y-4 pt-1 text-sm">
              {/* Section Header: Ticking sound */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-white tracking-wide border-b border-white/10 pb-1.5">
                  Ticking sound
                </h3>

                <div className="flex items-center justify-between py-1">
                  <span className="font-semibold text-white/90">Ticking sound</span>
                  <ToggleSwitch
                    checked={settings.tickingSound}
                    onChange={(v) => updateSettings({ tickingSound: v })}
                  />
                </div>

                <div className="flex items-center justify-between py-1">
                  <span className="font-semibold text-white/90">Volume</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={settings.tickingVolume}
                    onChange={(e) => updateSettings({ tickingVolume: Number(e.target.value) })}
                    className="w-36 accent-white cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between py-1">
                  <span className="font-semibold text-white/90">Ticking speed</span>
                  <select
                    value={settings.tickingSpeed}
                    onChange={(e) => updateSettings({ tickingSpeed: e.target.value as any })}
                    className="bg-[#000000] border border-white/20 rounded-xl px-3 py-1.5 text-xs text-white font-semibold focus:outline-none focus:border-white/50 cursor-pointer"
                  >
                    <option value="Slow" className="bg-[#111418]">Slow</option>
                    <option value="Normal" className="bg-[#111418]">Normal</option>
                    <option value="Fast" className="bg-[#111418]">Fast</option>
                  </select>
                </div>
              </div>

              {/* Section Header: Alarm Sounds */}
              <div className="pt-3 border-t border-white/10 space-y-3">
                <h3 className="text-sm font-bold text-white tracking-wide border-b border-white/10 pb-1.5">
                  Alarm Sounds
                </h3>

                <div className="flex items-center justify-between py-1">
                  <span className="font-semibold text-white/90">Alarm enabled</span>
                  <ToggleSwitch
                    checked={settings.alarmEnabled}
                    onChange={(v) => updateSettings({ alarmEnabled: v })}
                  />
                </div>

                <div className="flex items-center justify-between py-1">
                  <span className="font-semibold text-white/90">Alarm Sounds</span>
                  <select
                    value={settings.alarmSound}
                    onChange={(e) => updateSettings({ alarmSound: e.target.value })}
                    className="bg-[#000000] border border-white/20 rounded-xl px-3 py-1.5 text-xs text-white font-semibold focus:outline-none focus:border-white/50 cursor-pointer"
                  >
                    <option value="Bell" className="bg-[#111418]">Bell</option>
                    <option value="Digital" className="bg-[#111418]">Digital</option>
                    <option value="Chime" className="bg-[#111418]">Chime</option>
                    <option value="Gentle" className="bg-[#111418]">Gentle</option>
                    <option value="Zen" className="bg-[#111418]">Zen</option>
                  </select>
                </div>

                <div className="flex items-center justify-between py-1">
                  <span className="font-semibold text-white/90">Volume</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={settings.alarmVolume}
                    onChange={(e) => updateSettings({ alarmVolume: Number(e.target.value) })}
                    className="w-36 accent-white cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between py-1">
                  <span className="font-semibold text-white/90">Repeat</span>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={settings.alarmRepeat}
                    onChange={(e) => updateSettings({ alarmRepeat: Number(e.target.value) })}
                    className="w-20 bg-[#000000] border border-white/20 rounded-xl px-3 py-1 text-center text-sm font-semibold text-white focus:outline-none focus:border-white/50"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: THEME */}
          {activeTab === 'theme' && (
            <div className="space-y-4 pt-1 text-sm">
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-white tracking-wide border-b border-white/10 pb-1.5">
                  Font
                </h3>

                <div className="flex items-center justify-between py-1">
                  <div>
                    <h4 className="font-semibold text-white/90">Current font</h4>
                    <p className="text-[11px] text-white/40">Applied to the entire app</p>
                  </div>
                  <span className="bg-white/10 border border-white/15 px-3 py-1 rounded-lg text-xs font-bold text-white">
                    {settings.font}
                  </span>
                </div>

                {/* Font Search input */}
                <div className="relative">
                  <Search className="w-4 h-4 text-white/40 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={fontSearch}
                    onChange={(e) => setFontSearch(e.target.value)}
                    placeholder="Search fonts..."
                    className="w-full bg-[#000000] border border-white/20 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-white/40 focus:outline-none focus:border-white/50 font-medium"
                  />
                </div>

                {/* Font Cards Grid */}
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  {filteredFonts.map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => updateSettings({ font: f })}
                      className={`p-3 rounded-xl border text-left text-xs font-semibold transition-all cursor-pointer ${
                        settings.font === f
                          ? 'bg-white/15 border-white/50 text-white ring-1 ring-white/30 shadow-md'
                          : 'bg-[#12161c] border-white/10 text-white/70 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: OTHER */}
          {activeTab === 'other' && (
            <div className="space-y-4 pt-1 text-sm">
              {/* Section Header: Deep Focus */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-white tracking-wide border-b border-white/10 pb-1.5 flex items-center justify-between">
                  <span>Deep Focus</span>
                </h3>

                <div className="flex items-center justify-between py-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs tracking-wider text-white">DEEP FOCUS MODE</span>
                    <span
                      className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                        settings.deepFocusMode
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-white/10 text-white/50 border border-white/10'
                      }`}
                    >
                      {settings.deepFocusMode ? 'ON' : 'OFF'}
                    </span>
                    <Info className="w-3.5 h-3.5 text-white/40 cursor-pointer hover:text-white" />
                  </div>
                  <ToggleSwitch
                    checked={settings.deepFocusMode}
                    onChange={(v) => updateSettings({ deepFocusMode: v })}
                  />
                </div>

                {/* Segmented Allow/Block Pill Toggle */}
                <div className="flex items-center bg-[#000000] border border-white/15 rounded-xl p-1">
                  <button
                    type="button"
                    onClick={() => updateSettings({ deepFocusTab: 'allow' })}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      settings.deepFocusTab === 'allow'
                        ? 'bg-white text-slate-900 shadow-md'
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    Allow List
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSettings({ deepFocusTab: 'block' })}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      settings.deepFocusTab === 'block'
                        ? 'bg-white text-slate-900 shadow-md'
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    Block List
                  </button>
                </div>

                <p className="text-[11px] text-white/50 pt-1">
                  Install our <span className="underline cursor-pointer text-white">Chrome extension</span> to block websites during your Pomodoro session
                </p>

                {/* Add site input */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newSite}
                    onChange={(e) => setNewSite(e.target.value)}
                    placeholder={settings.deepFocusTab === 'allow' ? 'Allow this site' : 'Block this site'}
                    className="flex-1 bg-[#000000] border border-white/20 rounded-xl px-3.5 py-2 text-xs text-white placeholder-white/40 focus:outline-none focus:border-white/50"
                  />
                  <button
                    type="button"
                    onClick={handleAddSite}
                    className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-xl border border-white/15 cursor-pointer transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Site List display */}
                <div className="space-y-1">
                  {(settings.deepFocusTab === 'allow' ? settings.allowedSites : settings.blockedSites).length === 0 ? (
                    <p className="text-center text-xs text-white/30 italic py-2">No websites added yet</p>
                  ) : (
                    (settings.deepFocusTab === 'allow' ? settings.allowedSites : settings.blockedSites).map((site) => (
                      <div key={site} className="flex items-center justify-between bg-white/5 px-3 py-1.5 rounded-lg text-xs">
                        <span>{site}</span>
                        <X
                          className="w-3.5 h-3.5 text-white/40 hover:text-white cursor-pointer"
                          onClick={() => {
                            if (settings.deepFocusTab === 'allow') {
                              updateSettings({ allowedSites: settings.allowedSites.filter((s) => s !== site) });
                            } else {
                              updateSettings({ blockedSites: settings.blockedSites.filter((s) => s !== site) });
                            }
                          }}
                        />
                      </div>
                    ))
                  )}
                </div>

                <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 text-center text-xs text-white/70">
                  These sites will be <span className="font-bold text-white">{settings.deepFocusTab === 'allow' ? 'allowed' : 'blocked'}</span> during your <span className="font-bold text-white">focus</span> session
                </div>
              </div>

              {/* Section Header: Motivation */}
              <div className="pt-3 border-t border-white/10 space-y-3">
                <h3 className="text-sm font-bold text-white tracking-wide border-b border-white/10 pb-1.5">
                  Motivation
                </h3>

                <div className="flex items-center justify-between py-1">
                  <span className="font-semibold text-white/90">Show Widget</span>
                  <ToggleSwitch
                    checked={settings.showWidget}
                    onChange={(v) => updateSettings({ showWidget: v })}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-white/90 text-xs">My motivation quotes</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newQuote}
                      onChange={(e) => setNewQuote(e.target.value)}
                      placeholder="Enter a quote..."
                      className="flex-1 bg-[#000000] border border-white/20 rounded-xl px-3.5 py-2 text-xs text-white placeholder-white/40 focus:outline-none focus:border-white/50"
                    />
                    <button
                      type="button"
                      onClick={handleAddQuote}
                      className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-xl border border-white/15 cursor-pointer transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: FOCUS GUARDIAN */}
          {activeTab === 'guardian' && (
            <div className="space-y-4 pt-1">
              <FocusGuardianSettings />
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
