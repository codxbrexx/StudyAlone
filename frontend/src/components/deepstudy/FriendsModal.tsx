import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import axios from 'axios';
import { ModalShell } from './ModalShell';
import { SegmentedTabs } from './SegmentedTabs';
import { Copy, Share2, UserPlus, Users, UserCheck, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface FriendUser {
  userId: string;
  name: string;
  avatar: string;
  flag: string;
  bio: string;
  focusedTime: string;
  gifts: number;
  isPending?: boolean;
}

interface FriendsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FriendsModal: React.FC<FriendsModalProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'activity' | 'manage'>('activity');
  const [friendCodeInput, setFriendCodeInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [friends, setFriends] = useState<FriendUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const userFriendCode = user?._id ? `DS-${user._id.slice(-6).toUpperCase()}` : 'STUDY-NEST-8750';

  useEffect(() => {
    if (isOpen) {
      fetchFriends();
    }
  }, [isOpen]);

  const fetchFriends = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/leaderboard?scope=friends', { withCredentials: true });
      if (res.data?.success && res.data?.data?.rankings) {
        // Filter out self if returned in rankings list
        const list = res.data.data.rankings.filter((f: FriendUser) => f.userId !== user?._id);
        setFriends(list);
      }
    } catch {
      setFriends([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(userFriendCode);
    setCopied(true);
    toast.success('Friend code copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = friendCodeInput.trim();
    if (!query) return;

    setActionLoading('add');
    try {
      const res = await axios.post(
        `/api/leaderboard/friend/${query}`,
        {},
        { withCredentials: true }
      );
      if (res.data?.success) {
        toast.success(res.data.message || 'Friend status updated!');
        setFriendCodeInput('');
        fetchFriends();
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Could not find or add user with that ID/Code');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRemoveFriend = async (friendId: string, friendName: string) => {
    setActionLoading(friendId);
    try {
      const res = await axios.post(
        `/api/leaderboard/friend/${friendId}`,
        {},
        { withCredentials: true }
      );
      if (res.data?.success) {
        toast.info(`Removed ${friendName} from friends`);
        fetchFriends();
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to remove friend');
    } finally {
      setActionLoading(null);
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
              placeholder="User ID or Friends code"
              value={friendCodeInput}
              onChange={(e) => setFriendCodeInput(e.target.value)}
              className="w-full bg-[#161B26] border border-[#232B3E] rounded-lg px-3 py-1.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-white/30"
            />
          </form>
        </div>
      }
    >
      <div className="space-y-6 pt-1">
        {/* Tabs */}
        <SegmentedTabs
          tabs={[
            { id: 'activity', label: `Friends (${friends.length})`, icon: <Users className="w-3.5 h-3.5" /> },
            { id: 'manage', label: 'Manage & Code', icon: <UserPlus className="w-3.5 h-3.5" /> },
          ]}
          activeTab={activeTab}
          onChange={(id) => setActiveTab(id as 'activity' | 'manage')}
        />

        {/* Content */}
        {activeTab === 'activity' ? (
          loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-white/50" />
            </div>
          ) : friends.length > 0 ? (
            <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
              {friends.map((friend) => (
                <div
                  key={friend.userId}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#121620] border border-[#1E2430] hover:bg-[#161B26] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={friend.avatar || 'https://github.com/shadcn.png'}
                      alt={friend.name}
                      className="w-10 h-10 rounded-full object-cover border border-white/20"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white">{friend.name}</span>
                        <span>{friend.flag}</span>
                      </div>
                      <p className="text-xs text-white/50 line-clamp-1">{friend.bio || 'Focusing on deep work'}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-xs font-semibold text-emerald-400">{friend.focusedTime}</span>
                      <p className="text-[10px] text-white/40">Focused</p>
                    </div>

                    <button
                      onClick={() => handleRemoveFriend(friend.userId, friend.name)}
                      disabled={actionLoading === friend.userId}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/60 hover:text-red-400 transition-colors text-xs"
                      title="Remove friend"
                    >
                      {actionLoading === friend.userId ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <UserCheck className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 space-y-4">
              <h3 className="text-base font-bold text-white">Your friends list is empty!</h3>
              <p className="text-xs text-white/60 max-w-md mx-auto">
                Invite friends using your friend code or User ID to focus and grow together!
              </p>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={handleCopyCode}
                  className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/10 px-4 py-2 rounded-lg text-xs font-semibold text-white transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copied ? 'Copied!' : `Code: ${userFriendCode}`}</span>
                </button>

                <button
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: 'Study with me on StudyAlone',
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
          )
        ) : (
          <div className="py-2 space-y-6">
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-white/70 uppercase tracking-wider">Pending Friend Requests</h4>
              {friends.filter((f) => f.isPending).length > 0 ? (
                <div className="space-y-2">
                  {friends
                    .filter((f) => f.isPending)
                    .map((friend) => (
                      <div
                        key={friend.userId}
                        className="flex items-center justify-between p-3 rounded-xl bg-[#121620] border border-[#1E2430]"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={friend.avatar}
                            alt={friend.name}
                            className="w-9 h-9 rounded-full object-cover ring-1 ring-white/20"
                          />
                          <div>
                            <div className="text-xs font-bold text-white">{friend.name}</div>
                            <div className="text-[10px] text-white/40">Wants to connect</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleRemoveFriend(friend.userId, friend.name)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors cursor-pointer"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveFriend(friend.userId, friend.name)}
                            className="px-3 py-1.5 rounded-lg bg-[#161B26] hover:bg-[#1E2430] border border-[#232B3E] text-white/70 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="py-6 text-center text-xs text-white/40 bg-[#121620] rounded-xl border border-[#1E2430]">
                  No pending friend requests.
                </div>
              )}
            </div>

            <div className="bg-[#121620] border border-[#1E2430] rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Your Friend Invite Code</h4>
              <div className="flex items-center justify-between bg-[#0B0E14] border border-[#1E2430] rounded-lg p-3">
                <span className="font-mono text-sm font-bold text-indigo-400">{userFriendCode}</span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="px-3 py-1.5 rounded-md bg-[#161B26] hover:bg-[#1E2430] border border-[#232B3E] text-xs font-semibold text-white transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </ModalShell>
  );
};
