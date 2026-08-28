import React, { useState } from 'react';
import { toast } from 'sonner';
import { ModalShell } from './ModalShell';
import { SegmentedTabs } from './SegmentedTabs';
import { Copy, Share2, UserPlus, Users } from 'lucide-react';

interface FriendsModalProps {
  isOpen: boolean;
  onClose: () => void;
  userFriendCode?: string;
}

export const FriendsModal: React.FC<FriendsModalProps> = ({
  isOpen,
  onClose,
  userFriendCode = 'STUDY-NEST-8750',
}) => {
  const [activeTab, setActiveTab] = useState<'activity' | 'manage'>('activity');
  const [friendCodeInput, setFriendCodeInput] = useState('');
  const [copied, setCopied] = useState(false);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(userFriendCode);
    setCopied(true);
    toast.success('Friend code copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddFriend = (e: React.FormEvent) => {
    e.preventDefault();
    if (friendCodeInput.trim()) {
      toast.success(`Friend request sent to: ${friendCodeInput}`);
      setFriendCodeInput('');
    }
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-2xl"
      title={
        <div className="flex items-center gap-4 w-full">
          <span>Focus friends</span>
          <form onSubmit={handleAddFriend} className="flex-1 max-w-xs">
            <input
              type="text"
              placeholder="Email or friends code"
              value={friendCodeInput}
              onChange={(e) => setFriendCodeInput(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-white/30"
            />
          </form>
        </div>
      }
    >
      <div className="space-y-6 pt-1">
        {/* Tabs */}
        <SegmentedTabs
          tabs={[
            { id: 'activity', label: 'Friends activity', icon: <Users className="w-3.5 h-3.5" /> },
            { id: 'manage', label: 'Manage requests', icon: <UserPlus className="w-3.5 h-3.5" /> },
          ]}
          activeTab={activeTab}
          onChange={(id) => setActiveTab(id as 'activity' | 'manage')}
        />

        {/* Content */}
        {activeTab === 'activity' ? (
          <div className="text-center py-12 space-y-4">
            <h3 className="text-base font-bold text-white">Your friends list is empty!</h3>
            <p className="text-xs text-white/60 max-w-md mx-auto">
              Invite friends by email or friends code to focus and grow together!
            </p>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={handleCopyCode}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/10 px-4 py-2 rounded-lg text-xs font-semibold text-white transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copied ? 'Copied!' : 'Copy Code'}</span>
              </button>

              <button
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({
                      title: 'Study with me on DeepStudy',
                      text: `Join my focus session using code: ${userFriendCode}`,
                    });
                  } else {
                    handleCopyCode();
                  }
                }}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/10 px-4 py-2 rounded-lg text-xs font-semibold text-white transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="py-8 text-center text-xs text-white/50 space-y-2">
            <p>No pending friend requests.</p>
          </div>
        )}
      </div>
    </ModalShell>
  );
};
