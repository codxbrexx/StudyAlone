import React, { useMemo, useState } from 'react';
import { SceneBackground } from './SceneBackground';
import { RoomHeader } from './RoomHeader';
import { ParticipantRail } from './ParticipantRail';
import { RightUtilityStack } from './RightUtilityStack';
import { RoomControlBar } from './RoomControlBar';
import { ParticipantProfileModal } from './ParticipantProfileModal';
import { resolveRoomScene } from './roomScenes';
import { DEFAULT_FOCUS_SCENES, type FocusScene } from '@/styles/DeepStudyTokens';
import { useRoomStore, type FocusRoom, type Participant } from '@/store/useRoomStore';
import { WhiteNoisesModal } from '../../deepstudy/WhiteNoisesModal';
import { X, Check } from 'lucide-react';
import { toast } from 'sonner';

interface FocusRoomShellProps {
  room: FocusRoom;
  participants: Participant[];
  currentUserId?: string;
}

export const FocusRoomShell: React.FC<FocusRoomShellProps> = ({
  room,
  participants,
  currentUserId,
}) => {
  const [isRosterOpen, setIsRosterOpen] = useState(false);
  const [profileUserId, setProfileUserId] = useState<string | null>(null);
  const [isScenePickerOpen, setIsScenePickerOpen] = useState(false);
  const [isWhiteNoisesOpen, setIsWhiteNoisesOpen] = useState(false);
  const [customScene, setCustomScene] = useState<FocusScene | null>(null);
  const syncWithRoomAudio = useRoomStore((s) => s.syncWithRoomAudio);

  const defaultScene = useMemo(() => resolveRoomScene(room.ambientPreset), [room.ambientPreset]);
  const activeScene = syncWithRoomAudio || !customScene ? defaultScene : customScene;

  const hostId = room.host?._id;
  const isOwner = Boolean(currentUserId && hostId && currentUserId === hostId);
  const focusingCount = participants.filter((p) => p.status === 'focusing').length;

  const selectedParticipant = useMemo(() => {
    if (!profileUserId) return null;
    return participants.find((p) => p.user._id === profileUserId) || null;
  }, [profileUserId, participants]);

  return (
    <div className="focusroom-scope relative w-full h-[100dvh] overflow-hidden flex flex-col bg-(--fr-bg)">
      {/* Layer 0 — the study scene */}
      <SceneBackground scene={activeScene} />

      {/* Layer 1 — contrast overlay */}
      <div className="absolute inset-0 z-[1] bg-(--fr-overlay)" aria-hidden="true" />

      {/* Layer 40 — header */}
      <RoomHeader
        room={room}
        focusingCount={focusingCount}
        participantCount={participants.length}
        isOwner={isOwner}
        onOpenParticipants={() => setIsRosterOpen(true)}
      />

      {/* Layers 20 + 30 — presence rail on left, utilities on right */}
      <div className="relative z-20 flex-1 min-h-0 flex items-stretch gap-5 px-5 pb-20">
        <ParticipantRail
          participants={participants}
          hostId={hostId}
          currentUserId={currentUserId}
          isDrawerOpen={isRosterOpen}
          onDrawerOpenChange={setIsRosterOpen}
          onOpenProfile={setProfileUserId}
        />

        {/* Center area is open for background scene */}
        <div className="flex-1 min-w-0" aria-hidden="true" />

        <RightUtilityStack canControl={isOwner} showTasks showChat />
      </div>

      {/* Layer 40 — Bottom Control Bar */}
      <RoomControlBar
        onOpenScenePicker={() => setIsScenePickerOpen(true)}
        onOpenAudioSettings={() => setIsWhiteNoisesOpen(true)}
      />

      <WhiteNoisesModal
        isOpen={isWhiteNoisesOpen}
        onClose={() => setIsWhiteNoisesOpen(false)}
      />

      {/* Participant Profile Modal */}
      <ParticipantProfileModal
        participant={selectedParticipant}
        isOpen={Boolean(selectedParticipant)}
        onClose={() => setProfileUserId(null)}
        isMe={selectedParticipant?.user._id === currentUserId}
      />

      {/* Background Scene Picker Modal */}
      {isScenePickerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 animate-fade-in">
          <div className="bg-[#1e1e1f] w-full max-w-lg rounded-2xl p-5 border border-[#343435] text-white space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white">Select Background Ambience</h3>
                <p className="text-xs text-white/50">Choose a relaxing scene to set your focus environment</p>
              </div>
              <button
                onClick={() => setIsScenePickerOpen(false)}
                className="p-1 rounded-full hover:bg-white/10 text-white/60 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[360px] overflow-y-auto custom-scrollbar p-1">
              {DEFAULT_FOCUS_SCENES.map((sceneItem) => {
                const isSelected = activeScene.id === sceneItem.id;
                return (
                  <button
                    key={sceneItem.id}
                    onClick={() => {
                      setCustomScene(sceneItem);
                      setIsScenePickerOpen(false);
                      toast.success(`Scene changed to "${sceneItem.title}"`);
                    }}
                    className={`group relative rounded-xl overflow-hidden border-2 text-left cursor-pointer transition-all ${
                      isSelected
                        ? 'border-emerald-400 ring-2 ring-emerald-500/30'
                        : 'border-white/10 hover:border-white/30'
                    }`}
                  >
                    <div className="h-20 bg-cover bg-center" style={{ backgroundImage: `url(${sceneItem.thumbnail})` }} />
                    <div className="p-2 bg-[#07090c]/90 flex items-center justify-between">
                      <span className="text-xs font-semibold text-white truncate">{sceneItem.title}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
