import { useState } from 'react';
import { Users, Layers, ArrowRight, VolumeX, Headphones, CloudRain, Brain, Coffee, Flame } from 'lucide-react';
import { useRoomStore, type FocusRoom } from '@/store/useRoomStore';
import { ModalShell } from '@/components/deepstudy/ModalShell';
import { toast } from 'sonner';

interface CreateRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (newRoom: FocusRoom) => void;
}

const AMBIENT_OPTIONS = [
  { id: 'none', label: 'No Sound', icon: VolumeX },
  { id: 'lofi', label: 'Lofi Beats', icon: Headphones },
  { id: 'rain', label: 'Rain', icon: CloudRain },
  { id: 'binaural', label: 'Binaural', icon: Brain },
  { id: 'cafe', label: 'Cozy Cafe', icon: Coffee },
  { id: 'fireplace', label: 'Fireplace', icon: Flame },
];

export function CreateRoomModal({ isOpen, onClose, onSuccess }: CreateRoomModalProps) {
  const { createRoom, isLoading } = useRoomStore();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [stream, setStream] = useState('all');
  const [maxParticipants, setMaxParticipants] = useState('25');
  const [ambientPreset, setAmbientPreset] = useState('none');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Please enter a room title');
      return;
    }

    try {
      const room = await createRoom({
        name: name.trim(),
        description: description.trim(),
        stream: stream === 'all' ? null : stream,
        maxParticipants: parseInt(maxParticipants, 10),
        ambientPreset: ambientPreset as any,
      });
      toast.success(`Focus Room "${room.name}" created!`);
      setName('');
      setDescription('');
      onClose();
      if (onSuccess) {
        onSuccess(room);
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to create focus room');
    }
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="space-y-0.5">
          <h2 className="text-base font-bold text-white tracking-tight">Create Focus Room</h2>
          <p className="text-xs text-white/50 font-normal">
            Host a synchronized co-working room for your stream with live timer and ambient audio.
          </p>
        </div>
      }
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5 font-sans">
        {/* Room Title */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-white/80">
            Room Title *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Late Night Engineering Grind"
            className="h-10 bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:border-white/40 rounded-xl text-xs px-3.5 w-full font-medium transition-colors outline-none"
            required
          />
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-white/80">
            Description (Optional)
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. 25-min silent Pomodoro focus sessions"
            className="h-10 bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:border-white/40 rounded-xl text-xs px-3.5 w-full font-medium transition-colors outline-none"
          />
        </div>

        {/* Stream & Capacity Controls */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-white/80 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-white/50" />
              Study Stream
            </label>
            <select
              value={stream}
              onChange={(e) => setStream(e.target.value)}
              className="h-10 bg-[#141417] border border-white/10 text-white rounded-xl text-xs px-3 w-full font-medium focus:outline-none focus:border-white/40 transition-colors"
            >
              <option value="all">All Streams</option>
              <option value="engineering">Engineering</option>
              <option value="medical">Medical</option>
              <option value="commerce">Commerce</option>
              <option value="competitive">Competitive Exams</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-white/80 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-white/50" />
              Max Capacity
            </label>
            <select
              value={maxParticipants}
              onChange={(e) => setMaxParticipants(e.target.value)}
              className="h-10 bg-[#141417] border border-white/10 text-white rounded-xl text-xs px-3 w-full font-medium focus:outline-none focus:border-white/40 transition-colors"
            >
              <option value="10">10 Co-workers</option>
              <option value="25">25 Co-workers</option>
              <option value="50">50 Co-workers</option>
            </select>
          </div>
        </div>

        {/* Ambient Sound Selection Grid */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-white/80 flex items-center gap-1.5">
            <Headphones className="w-3.5 h-3.5 text-white/50" />
            Default Soundscape
          </label>

          <div className="grid grid-cols-3 gap-2">
            {AMBIENT_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const isSelected = ambientPreset === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAmbientPreset(opt.id)}
                  className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? 'border-white bg-white text-black font-bold'
                      : 'border-white/10 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[11px] font-semibold">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isLoading || !name.trim()}
            className="bg-white hover:bg-white/90 text-black font-bold px-5 py-2 rounded-xl text-xs flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer shadow-lg"
          >
            <span>{isLoading ? 'Creating Room...' : 'Launch Room'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
