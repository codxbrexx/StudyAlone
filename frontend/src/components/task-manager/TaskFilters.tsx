import { Tag, Filter, Plus, X, Search } from 'lucide-react';

interface TaskFiltersProps {
  categoryFilter: string;
  setCategoryFilter: (val: string) => void;
  filter: 'all' | 'high' | 'medium' | 'low';
  setFilter: (val: any) => void;
  isAdding: boolean;
  onToggleAdd: () => void;
  categories: string[];
  searchQuery?: string;
  setSearchQuery?: (val: string) => void;
}

export function TaskFilters({
  categoryFilter,
  setCategoryFilter,
  filter,
  setFilter,
  isAdding,
  onToggleAdd,
  categories,
  searchQuery = '',
  setSearchQuery,
}: TaskFiltersProps) {
  const priorityOptions: { id: 'all' | 'high' | 'medium' | 'low'; label: string; dot?: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'high', label: 'High', dot: 'bg-rose-400' },
    { id: 'medium', label: 'Med', dot: 'bg-amber-400' },
    { id: 'low', label: 'Low', dot: 'bg-slate-400' },
  ];

  return (
    <div className="space-y-3 font-sans text-white pt-1">
      {/* Search and Main Actions */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search Bar */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery?.(e.target.value)}
            placeholder="Search tasks by title or category..."
            className="w-full bg-white/5 hover:bg-white/[0.08] focus:bg-white/[0.08] border border-white/10 focus:border-purple-500/50 rounded-xl pl-8.5 pr-8 py-2 text-xs text-white placeholder-white/40 focus:outline-none transition-all shadow-inner"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery?.('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-white/40 hover:text-white transition-colors cursor-pointer"
              title="Clear search"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Add Task Button */}
        <button
          onClick={onToggleAdd}
          className={`font-semibold text-xs px-4 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0 shadow-md ${
            isAdding
              ? 'bg-white/10 text-white hover:bg-white/20 border border-white/20'
              : 'bg-white hover:bg-white/90 text-black'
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

      {/* Filter Row: Priority Chips + Category Select */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1 border-t border-white/5">
        {/* Priority Segmented Tabs */}
        <div className="inline-flex p-0.5 bg-white/5 border border-white/10 rounded-xl gap-0.5">
          {priorityOptions.map((opt) => (
            <button
              key={opt.id}
              onClick={() => setFilter(opt.id)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                filter === opt.id
                  ? 'bg-white/15 text-white shadow-sm border border-white/20'
                  : 'text-white/40 hover:text-white hover:bg-white/5'
              }`}
            >
              {opt.dot && <span className={`w-1.5 h-1.5 rounded-full ${opt.dot}`} />}
              <span>{opt.label}</span>
            </button>
          ))}
        </div>

        {/* Category Dropdown Select */}
        <div className="relative">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="appearance-none bg-white/5 border border-white/10 hover:border-white/20 font-medium text-xs text-white/80 py-1.5 pl-7 pr-7 rounded-xl focus:outline-none transition-colors cursor-pointer"
          >
            <option value="all" className="bg-[#0c0e14]">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c} className="bg-[#0c0e14]">
                {c}
              </option>
            ))}
          </select>
          <Tag className="w-3 h-3 text-white/40 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Filter className="w-3 h-3 text-white/40 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>
    </div>
  );
}
