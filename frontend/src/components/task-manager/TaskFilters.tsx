import { Tag, Filter, Plus, X } from 'lucide-react';

interface TaskFiltersProps {
  categoryFilter: string;
  setCategoryFilter: (val: string) => void;
  filter: 'all' | 'high' | 'medium' | 'low';
  setFilter: (val: any) => void;
  isAdding: boolean;
  onToggleAdd: () => void;
  categories: string[];
}

export function TaskFilters({
  categoryFilter,
  setCategoryFilter,
  filter,
  setFilter,
  isAdding,
  onToggleAdd,
  categories,
}: TaskFiltersProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 font-sans text-white pt-1">
      <div className="flex items-center gap-2 flex-wrap">
        {/* Category Dropdown Select */}
        <div className="relative">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="appearance-none bg-white/[0.04] border border-white/10 hover:border-white/20 font-medium text-xs text-white/80 py-1.5 pl-7 pr-6 rounded-lg focus:outline-none transition-colors cursor-pointer"
          >
            <option value="all" className="bg-[#0c0c0e]">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c} className="bg-[#0c0c0e]">
                {c}
              </option>
            ))}
          </select>
          <Tag className="w-3 h-3 text-white/40 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Priority Dropdown Select */}
        <div className="relative">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="appearance-none bg-white/[0.04] border border-white/10 hover:border-white/20 font-medium text-xs text-white/80 py-1.5 pl-7 pr-6 rounded-lg focus:outline-none transition-colors cursor-pointer"
          >
            <option value="all" className="bg-[#0c0c0e]">All Priorities</option>
            <option value="high" className="bg-[#0c0c0e]">High Priority</option>
            <option value="medium" className="bg-[#0c0c0e]">Medium Priority</option>
            <option value="low" className="bg-[#0c0c0e]">Low Priority</option>
          </select>
          <Filter className="w-3 h-3 text-white/40 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* New Task Button */}
      <button
        onClick={onToggleAdd}
        className={`font-semibold text-xs px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
          isAdding
            ? 'bg-white/10 text-white hover:bg-white/20 border border-white/10'
            : 'bg-white hover:bg-white/90 text-black shadow-sm'
        }`}
      >
        {isAdding ? (
          <>
            <X className="w-3.5 h-3.5" /> Cancel
          </>
        ) : (
          <>
            <Plus className="w-3.5 h-3.5" /> Add Task
          </>
        )}
      </button>
    </div>
  );
}
