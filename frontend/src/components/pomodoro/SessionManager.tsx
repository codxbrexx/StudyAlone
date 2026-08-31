import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useTimerStore } from '@/store/useTimerStore';
import { toast } from 'sonner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface SessionManagerProps {
  activeTasks: any[];
  selectedTaskId: string;
  setSelectedTaskId: (id: string) => void;
  selectedTag: string;
  setSelectedTag: (tag: string) => void;
  sessionCount: number;
}

export const SessionManager = ({
  activeTasks,
  selectedTaskId,
  setSelectedTaskId,
  selectedTag,
  setSelectedTag,
  sessionCount,
}: SessionManagerProps) => {
  const { userTags, addUserTag, removeUserTag } = useTimerStore();
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [newTagName, setNewTagName] = useState('');

  const handleAddTagSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newTagName || !newTagName.trim()) return;
    const created = await addUserTag(newTagName.trim());
    if (created) {
      toast.success(`Tag "${created.name}" created!`);
      setNewTagName('');
      setIsAddingTag(false);
    } else {
      toast.error('Failed to create tag');
    }
  };

  return (
    <div className="w-full space-y-5 pt-4 font-sans text-slate-900">
      {/* Tag pills */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Session Category
          </p>
          {!isAddingTag && (
            <button
              type="button"
              onClick={() => setIsAddingTag(true)}
              className="flex items-center gap-1 text-[11px] font-bold text-[#6E36E4] hover:underline cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>Add Tag</span>
            </button>
          )}
        </div>

        {/* Inline Tag Input Form */}
        {isAddingTag && (
          <form onSubmit={handleAddTagSubmit} className="flex items-center gap-2 mb-3 animate-fade-in">
            <input
              type="text"
              autoFocus
              placeholder="Tag name (e.g. Math, Coding)..."
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              className="flex-1 h-8 text-xs font-semibold px-3 rounded-xl bg-slate-50 border border-slate-300 focus:border-[#6E36E4] focus:outline-none text-slate-900 placeholder:text-slate-400 shadow-2xs"
            />
            <button
              type="submit"
              className="h-8 px-3 text-xs font-bold text-white bg-[#6E36E4] hover:bg-[#5C2CD2] rounded-xl transition-all shadow-2xs cursor-pointer"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => {
                setIsAddingTag(false);
                setNewTagName('');
              }}
              className="h-8 px-2 text-xs font-semibold text-slate-500 hover:text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
          </form>
        )}

        <div className="flex flex-wrap gap-2">
          {(userTags || []).length === 0 ? (
            <p className="text-xs text-slate-400 italic">No custom tags added yet. Click "+ Add Tag" to create one.</p>
          ) : (
            (userTags || []).map((tag) => {
              const isSelected = selectedTag === tag.name;
              return (
                <div key={tag._id} className="relative group inline-flex items-center">
                  <button
                    type="button"
                    onClick={() => setSelectedTag(tag.name)}
                    className={`px-3 py-1 text-xs font-bold rounded-xl transition-all cursor-pointer border flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-purple-50 text-[#6E36E4] border-purple-200 shadow-2xs'
                        : 'bg-slate-50 text-slate-600 border-slate-200/80 hover:bg-slate-100'
                    }`}
                  >
                    <span>{tag.name}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeUserTag(tag._id);
                        toast.info(`Tag "${tag.name}" deleted`);
                      }}
                      className="opacity-0 group-hover:opacity-100 hover:text-red-500 transition-opacity ml-0.5"
                      title="Delete tag"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Task select */}
      <div>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
          Linked Task
        </p>
        <Select value={selectedTaskId} onValueChange={setSelectedTaskId}>
          <SelectTrigger
            id="task-select"
            className="h-10 text-xs font-semibold bg-white border border-slate-200/80 text-slate-900 rounded-xl hover:border-slate-300 shadow-2xs"
          >
            <SelectValue placeholder="No task selected" />
          </SelectTrigger>
          <SelectContent className="bg-white border border-slate-200/80 rounded-xl shadow-lg">
            <SelectItem value="none" className="text-xs font-semibold cursor-pointer">
              No task selected
            </SelectItem>
            {activeTasks.map((t) => (
              <SelectItem
                key={t._id}
                value={t._id}
                className="text-xs font-semibold cursor-pointer focus:bg-purple-50 focus:text-[#6E36E4]"
              >
                {t.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Mini stat cards */}
      <div className="grid grid-cols-3 gap-3 pt-1">
        {[
          { label: "Today's Focus", value: sessionCount > 0 ? `${sessionCount * 25}m` : '0m' },
          { label: 'Completed Cycles', value: `${sessionCount} / 8` },
          { label: 'Focus Efficiency', value: sessionCount > 0 ? `${Math.min(sessionCount * 12, 100)}%` : '100%' },
        ].map(({ label, value }) => (
          <div
            key={label}
            className="bg-slate-50 rounded-xl p-3 border border-slate-200/60 text-center"
          >
            <p className="text-base font-bold font-mono text-slate-900">{value}</p>
            <p className="text-[10px] font-semibold text-slate-400 mt-0.5 uppercase tracking-wider">
              {label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
