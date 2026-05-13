import React, { useRef, useEffect, useCallback } from 'react';
import type { Note } from '../db';
import NoteItem from './NoteItem';
import './NoteList.css';

const PAGE_SIZE = 30;

interface NoteListProps {
  pinnedNotes: Note[];
  unpinnedNotes: Note[];
  activeTag: string | null;
  setActiveTag: (tag: string | null) => void;
  isSelectMode?: boolean;
  selectedNotes?: number[];
  setSelectedNotes?: React.Dispatch<React.SetStateAction<number[]>>;
  viewMode: 'chat' | 'grid';
  allTags: string[];
}

const NoteList: React.FC<NoteListProps> = ({ 
  pinnedNotes, unpinnedNotes, activeTag, setActiveTag, 
  isSelectMode, selectedNotes = [], setSelectedNotes, viewMode, allTags
}) => {
  const listRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const prevCountRef = useRef(0);
  const [visibleCount, setVisibleCount] = React.useState(PAGE_SIZE);

  // Scroll to bottom only when a NEW note is added (not on initial load)
  useEffect(() => {
    const currentCount = unpinnedNotes.length;
    if (prevCountRef.current > 0 && currentCount > prevCountRef.current && viewMode === 'chat') {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
    prevCountRef.current = currentCount;
  }, [unpinnedNotes.length, viewMode]);

  // On first mount or when notes load, scroll to bottom instantly
  const hasScrolledRef = useRef(false);
  useEffect(() => {
    if (viewMode === 'chat' && listRef.current && unpinnedNotes.length > 0 && !hasScrolledRef.current) {
      // Use setTimeout to ensure DOM is fully rendered (including images/layout)
      setTimeout(() => {
        if (listRef.current) {
          listRef.current.scrollTop = listRef.current.scrollHeight;
          hasScrolledRef.current = true;
        }
      }, 50);
    }
  }, [viewMode, unpinnedNotes.length]);

  // Reset visible count when notes change significantly
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [unpinnedNotes.length > 0 ? unpinnedNotes[0]?.id : 0]);

  // For chat mode: show last N notes; for grid: show first N
  const visibleNotes = viewMode === 'chat'
    ? unpinnedNotes.slice(Math.max(0, unpinnedNotes.length - visibleCount))
    : unpinnedNotes.slice(0, visibleCount);

  const hasMore = visibleCount < unpinnedNotes.length;

  const handleLoadMore = useCallback(() => {
    setVisibleCount(prev => Math.min(prev + PAGE_SIZE, unpinnedNotes.length));
  }, [unpinnedNotes.length]);

  // Scroll-based load more for chat (scroll up to load older)
  const handleScroll = useCallback(() => {
    if (!listRef.current || viewMode !== 'chat' || !hasMore) return;
    if (listRef.current.scrollTop < 100) {
      handleLoadMore();
    }
  }, [viewMode, hasMore, handleLoadMore]);

  const renderNoteItem = (note: Note) => (
    <NoteItem 
      key={note.id} 
      note={note} 
      onTagClick={setActiveTag}
      isSelectMode={isSelectMode}
      isSelected={note.id ? selectedNotes.includes(note.id) : false}
      onSelect={(selected) => {
        if (!note.id || !setSelectedNotes) return;
        if (selected) {
          setSelectedNotes([...selectedNotes, note.id]);
        } else {
          setSelectedNotes(selectedNotes.filter(id => id !== note.id));
        }
      }}
      compact={viewMode === 'grid'}
      allTags={allTags}
    />
  );

  return (
    <div className="note-list-wrapper">
      {/* Pinned notes: sticky at top */}
      {pinnedNotes.length > 0 && (
        <div className="pinned-section">
          <div className="pinned-label">📌 Pinned</div>
          {pinnedNotes.map(renderNoteItem)}
        </div>
      )}
      
      {activeTag && (
        <div className="active-tag-banner">
          Showing notes for <strong>#{activeTag}</strong>
          <button onClick={() => setActiveTag(null)}>Clear</button>
        </div>
      )}

      {/* Scrollable area */}
      <div 
        ref={listRef}
        className={`note-list ${viewMode === 'grid' ? 'grid-view' : ''}`}
        onScroll={handleScroll}
      >
        {unpinnedNotes.length === 0 && pinnedNotes.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📝</div>
            <p>No notes yet</p>
            <span>Type below to create one!</span>
          </div>
        ) : viewMode === 'grid' ? (
          <>
            <div className="masonry-grid">
              <div className="masonry-col">
                {visibleNotes.filter((_, i) => i % 2 === 0).map(renderNoteItem)}
              </div>
              <div className="masonry-col">
                {visibleNotes.filter((_, i) => i % 2 === 1).map(renderNoteItem)}
              </div>
            </div>
            {hasMore && (
              <button className="load-more-btn" onClick={handleLoadMore}>
                Load more ({unpinnedNotes.length - visibleCount} remaining)
              </button>
            )}
          </>
        ) : (
          <>
            {hasMore && (
              <button className="load-more-btn" onClick={handleLoadMore}>
                ↑ Load older ({unpinnedNotes.length - visibleCount} more)
              </button>
            )}
            <div style={{ flex: 1 }} />
            {visibleNotes.map(renderNoteItem)}
          </>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};

export default NoteList;
