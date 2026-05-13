import { useState, useEffect, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, initDB } from './db';
import type { NoteType } from './db';
import Header from './components/Header';
import NoteList from './components/NoteList';
import ChatInput from './components/ChatInput';
import HelpModal from './components/HelpModal';
import SettingsModal from './components/SettingsModal';
import './App.css';

function App() {
  const [activeWorkspace, setActiveWorkspace] = useState('general');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | NoteType>('all');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedNotes, setSelectedNotes] = useState<number[]>([]);
  const [viewMode, setViewMode] = useState<'chat' | 'grid'>('chat');

  useEffect(() => {
    initDB();
  }, []);

  // Collect all existing tags for autocomplete
  const allTags = useLiveQuery(
    () => db.notes.where({ workspaceId: activeWorkspace }).toArray().then(notes => {
      const tagSet = new Set<string>();
      notes.forEach(n => n.tags.forEach(t => tagSet.add(t)));
      return [...tagSet];
    }),
    [activeWorkspace]
  );

  const notes = useLiveQuery(
    () => {
      const collection = db.notes.where({ workspaceId: activeWorkspace });
      return collection.sortBy('createdAt').then(results => {
        return results.filter(n => {
          if (activeFilter !== 'all' && n.type !== activeFilter) return false;
          if (activeTag && !n.tags.includes(activeTag)) return false;
          // Skip image content when searching (base64 is meaningless text)
          if (searchQuery && n.type !== 'image' && !n.content.toLowerCase().includes(searchQuery.toLowerCase())) return false;
          if (searchQuery && n.type === 'image') return false;
          return true;
        });
      });
    },
    [activeWorkspace, searchQuery, activeFilter, activeTag]
  );

  // Separate pinned vs unpinned
  const { pinnedNotes, unpinnedNotes } = useMemo(() => {
    const all = notes || [];
    return {
      pinnedNotes: all.filter(n => n.isPinned),
      unpinnedNotes: all.filter(n => !n.isPinned)
    };
  }, [notes]);

  return (
    <div className="app-container">
      <Header 
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeFilter={activeFilter}
        setActiveFilter={setActiveFilter}
        activeWorkspace={activeWorkspace}
        setActiveWorkspace={setActiveWorkspace}
        onHelpClick={() => setIsHelpOpen(true)}
        onSettingsClick={() => setIsSettingsOpen(true)}
        isSelectMode={isSelectMode}
        setIsSelectMode={(mode) => {
          setIsSelectMode(mode);
          if (!mode) setSelectedNotes([]);
        }}
        viewMode={viewMode}
        setViewMode={setViewMode}
      />
      
      <NoteList 
        pinnedNotes={pinnedNotes}
        unpinnedNotes={unpinnedNotes}
        activeTag={activeTag}
        setActiveTag={setActiveTag}
        isSelectMode={isSelectMode}
        selectedNotes={selectedNotes}
        setSelectedNotes={setSelectedNotes}
        viewMode={viewMode}
        allTags={allTags || []}
      />
      
      {isSelectMode && selectedNotes.length > 0 ? (
        <div className="selection-bar glass-panel">
          <span>{selectedNotes.length} selected</span>
          <div className="selection-actions">
            <select 
              className="move-select"
              onChange={async (e) => {
                const targetWs = e.target.value;
                if (!targetWs) return;
                await Promise.all(
                  selectedNotes.map(id => db.notes.update(id, { workspaceId: targetWs }))
                );
                setSelectedNotes([]);
                setIsSelectMode(false);
              }}
              value=""
            >
              <option value="" disabled>Move to...</option>
              {['general', 'work', 'personal', 'ideas'].filter(w => w !== activeWorkspace).map(w => (
                <option key={w} value={w}>{w}</option>
              ))}
            </select>
          </div>
        </div>
      ) : (
        <ChatInput activeWorkspace={activeWorkspace} allTags={allTags || []} />
      )}
      
      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </div>
  );
}

export default App;
