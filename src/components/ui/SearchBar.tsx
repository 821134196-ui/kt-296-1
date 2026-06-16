import React, { useRef, useEffect } from 'react';
import { Search, X, Target, ArrowRight } from 'lucide-react';
import { useSelectionStore, useSystemStore } from '../../store';
import { getOrganById } from '../../data/organs';
import { getSystemById } from '../../data/systems';
import { Badge } from './Badge';

export const SearchBar: React.FC = () => {
  const {
    searchQuery,
    searchResults,
    performSearch,
    clearSearch,
    focusAndSelectOrgan
  } = useSelectionStore();

  const { setSystemVisibility, isSystemVisible } = useSystemStore();

  const inputRef = useRef<HTMLInputElement>(null);
  const [isOpen, setIsOpen] = React.useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && !e.ctrlKey && !e.metaKey) {
        const target = e.target as HTMLElement;
        if (
          target.tagName !== 'INPUT' &&
          target.tagName !== 'TEXTAREA' &&
          !target.isContentEditable
        ) {
          e.preventDefault();
          inputRef.current?.focus();
        }
      }
      if (e.key === 'Escape') {
        clearSearch();
        setIsOpen(false);
        inputRef.current?.blur();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [clearSearch]);

  const handleSearch = (query: string) => {
    performSearch(query);
    setIsOpen(query.length > 0);
  };

  const handleSelectOrgan = (organId: string) => {
    const organ = getOrganById(organId);
    if (organ) {
      if (!isSystemVisible(organ.systemId)) {
        setSystemVisibility(organ.systemId, true);
      }
      focusAndSelectOrgan(organId);
      setIsOpen(false);
    }
  };

  return (
    <div className="relative w-96">
      <div className="relative">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-400"
        />
        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={() => setIsOpen(searchQuery.length > 0)}
          placeholder="搜索器官名称、拉丁名或功能... (按 / 聚焦)"
          className="w-full pl-10 pr-10 py-2.5 bg-primary-900/80 border border-primary-700/50 rounded-xl text-primary-100 placeholder-primary-500 focus:outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20 transition-all glass-panel"
        />
        {searchQuery && (
          <button
            onClick={() => {
              clearSearch();
              setIsOpen(false);
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-primary-700/50 text-primary-400 hover:text-primary-200 transition-colors"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {isOpen && searchResults.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-primary-900/95 backdrop-blur-xl border border-primary-700/50 rounded-xl overflow-hidden shadow-2xl z-50 max-h-96 overflow-y-auto">
          <div className="p-2 border-b border-primary-700/50">
            <span className="text-xs text-primary-400">
              找到 {searchResults.length} 个结果
            </span>
          </div>
          <div className="p-1">
            {searchResults.map((organ) => {
              const system = getSystemById(organ.systemId);
              return (
                <button
                  key={organ.id}
                  onClick={() => handleSelectOrgan(organ.id)}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-primary-800/50 transition-colors text-left group"
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: `${organ.color}30` }}
                  >
                    <Target size={18} style={{ color: organ.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-primary-100 truncate">
                        {organ.name}
                      </span>
                      <Badge
                        variant="secondary"
                        size="sm"
                        className="flex-shrink-0"
                      >
                        {system?.name}
                      </Badge>
                    </div>
                    <div className="text-xs text-primary-500 italic truncate">
                      {organ.nameLatin}
                    </div>
                    <div className="text-xs text-primary-400 mt-1 truncate">
                      {organ.function}
                    </div>
                  </div>
                  <ArrowRight
                    size={16}
                    className="text-primary-500 group-hover:text-accent-400 group-hover:translate-x-1 transition-all flex-shrink-0"
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {isOpen && searchQuery.length > 0 && searchResults.length === 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-primary-900/95 backdrop-blur-xl border border-primary-700/50 rounded-xl p-6 text-center z-50">
          <div className="text-primary-500 mb-2">🔍</div>
          <div className="text-sm text-primary-300">未找到匹配的器官</div>
          <div className="text-xs text-primary-500 mt-1">
            尝试搜索 "{searchQuery}" 的其他拼写或拉丁名
          </div>
        </div>
      )}
    </div>
  );
};
