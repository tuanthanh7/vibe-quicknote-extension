import React from 'react';
import { Search, Hash, Link as LinkIcon, Image as ImageIcon, HelpCircle, CheckSquare, Settings, LayoutGrid, MessageSquare, Maximize2 } from 'lucide-react';
import type { NoteType } from '../db';
import WorkspaceSelector from './WorkspaceSelector';
import './Header.css';

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  activeFilter: 'all' | NoteType;
  setActiveFilter: (f: 'all' | NoteType) => void;
  activeWorkspace: string;
  setActiveWorkspace: (w: string) => void;
  onHelpClick: () => void;
  onSettingsClick: () => void;
  isSelectMode: boolean;
  setIsSelectMode: (m: boolean) => void;
  viewMode: 'chat' | 'grid';
  setViewMode: (v: 'chat' | 'grid') => void;
}

const WORKSPACES = ['general', 'work', 'personal', 'ideas'];

const Header: React.FC<HeaderProps> = ({
  searchQuery,
  setSearchQuery,
  activeFilter,
  setActiveFilter,
  activeWorkspace,
  setActiveWorkspace,
  onHelpClick,
  onSettingsClick,
  isSelectMode,
  setIsSelectMode,
  viewMode,
  setViewMode
}) => {
  return (
    <header className="header glass-panel">
      <div className="header-top">
        <WorkspaceSelector 
          activeWorkspace={activeWorkspace}
          setActiveWorkspace={setActiveWorkspace}
          workspaces={WORKSPACES}
        />

        <div className="header-actions">
          <button 
            className="action-icon-btn"
            onClick={() => chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html') })}
            title="Open Dashboard"
          >
            <Maximize2 size={18} />
          </button>
          <button 
            className="action-icon-btn"
            onClick={() => setViewMode(viewMode === 'chat' ? 'grid' : 'chat')}
            title={viewMode === 'chat' ? 'Grid View' : 'Chat View'}
          >
            {viewMode === 'chat' ? <LayoutGrid size={18} /> : <MessageSquare size={18} />}
          </button>
          <button 
            className={`action-icon-btn ${isSelectMode ? 'active' : ''}`} 
            onClick={() => setIsSelectMode(!isSelectMode)}
            title="Select Notes"
          >
            <CheckSquare size={18} />
          </button>
          <button className="action-icon-btn" title="Settings / Export" onClick={onSettingsClick}>
            <Settings size={18} />
          </button>
          <button className="action-icon-btn" title="Help" onClick={onHelpClick}>
            <HelpCircle size={18} />
          </button>
        </div>
      </div>

      <div className="search-bar">
        <Search size={16} className="search-icon" />
        <input 
          type="text" 
          placeholder="Search notes..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="filter-tabs">
        <button 
          className={`filter-btn ${activeFilter === 'all' ? 'active' : ''}`}
          onClick={() => setActiveFilter('all')}
        >
          All
        </button>
        <button 
          className={`filter-btn ${activeFilter === 'text' ? 'active' : ''}`}
          onClick={() => setActiveFilter('text')}
        >
          <Hash size={14} /> Text
        </button>
        <button 
          className={`filter-btn ${activeFilter === 'link' ? 'active' : ''}`}
          onClick={() => setActiveFilter('link')}
        >
          <LinkIcon size={14} /> Links
        </button>
        <button 
          className={`filter-btn ${activeFilter === 'image' ? 'active' : ''}`}
          onClick={() => setActiveFilter('image')}
        >
          <ImageIcon size={14} /> Media
        </button>
      </div>
    </header>
  );
};

export default Header;

