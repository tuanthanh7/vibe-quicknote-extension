import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, initDB } from '../db';
import type { Note } from '../db';
import { format } from 'date-fns';
import { 
  Search, Pin, Trash2, Edit2, Check, X, Link as LinkIcon, 
  Hash, Image as ImageIcon, FolderOpen, LayoutGrid, List,
  Settings, MoveRight, ChevronDown, ChevronUp
} from 'lucide-react';
import { extractTags, detectType } from '../utils';
import AutocompleteTextarea from '../components/AutocompleteTextarea';
import ChatInput from '../components/ChatInput';

const WORKSPACES = ['all', 'general', 'work', 'personal', 'ideas'];

const DashboardApp: React.FC = () => {
  const [activeWorkspace, setActiveWorkspace] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'text' | 'link' | 'image'>('all');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editContent, setEditContent] = useState('');
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [movingId, setMovingId] = useState<number | null>(null);

  React.useEffect(() => { initDB(); }, []);

  const notes = useLiveQuery(
    () => {
      const query = activeWorkspace === 'all' 
        ? db.notes.toCollection()
        : db.notes.where({ workspaceId: activeWorkspace });
      return query.reverse().sortBy('createdAt').then(results => {
        return results.filter(n => {
          if (activeFilter !== 'all' && n.type !== activeFilter) return false;
          if (activeTag && !n.tags.includes(activeTag)) return false;
          if (searchQuery && n.type !== 'image' && !n.content.toLowerCase().includes(searchQuery.toLowerCase())) return false;
          if (searchQuery && n.type === 'image') return false;
          return true;
        });
      });
    },
    [activeWorkspace, searchQuery, activeFilter, activeTag]
  );

  const allTags = useLiveQuery(
    () => {
      const query = activeWorkspace === 'all'
        ? db.notes.toCollection()
        : db.notes.where({ workspaceId: activeWorkspace });
      return query.toArray().then(arr => {
        const s = new Set<string>();
        arr.forEach(n => n.tags.forEach(t => s.add(t)));
        return [...s];
      });
    },
    [activeWorkspace]
  );

  const pinnedNotes = (notes || []).filter(n => n.isPinned);
  const unpinnedNotes = (notes || []).filter(n => !n.isPinned);

  const handleDelete = async (id?: number) => {
    if (id && confirm('Delete this note?')) await db.notes.delete(id);
  };

  const togglePin = async (note: Note) => {
    if (note.id) await db.notes.update(note.id, { isPinned: !note.isPinned });
  };

  const moveToWorkspace = async (noteId: number, targetWs: string) => {
    await db.notes.update(noteId, { workspaceId: targetWs });
    setMovingId(null);
  };

  const startEdit = (note: Note) => {
    setEditingId(note.id ?? null);
    setEditContent(note.content);
  };

  const saveEdit = async () => {
    if (editingId && editContent.trim()) {
      await db.notes.update(editingId, {
        content: editContent,
        type: detectType(editContent),
        tags: extractTags(editContent)
      });
      setEditingId(null);
    }
  };

  const renderNoteContent = (note: Note) => {
    if (note.type === 'image') {
      return <img src={note.content} alt="" className="dash-note-image" />;
    }
    if (note.type === 'link') {
      const urlMatch = note.content.match(/(https?:\/\/[^\s]+)/);
      const href = urlMatch ? urlMatch[0] : note.content.split(' ')[0];
      const displayText = note.content.replace(/#[\w\u00C0-\u024F\u1E00-\u1EFF]+/g, '').trim();
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" className="dash-note-link">
          <LinkIcon size={14} /> {displayText || href}
        </a>
      );
    }
    const parts = note.content.split(/(#[\w\u00C0-\u024F\u1E00-\u1EFF]+|https?:\/\/[^\s]+)/g);
    return (
      <p className="dash-note-text">
        {parts.map((part, i) => {
          if (part.startsWith('#')) {
            return (
              <span 
                key={i} 
                className="dash-tag-inline" 
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveTag(part.toLowerCase());
                }}
              >
                {part}
              </span>
            );
          } else if (part.match(/^https?:\/\//)) {
            return (
              <a 
                key={i} 
                href={part} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="dash-note-link inline"
                style={{ display: 'inline', color: 'var(--primary)', textDecoration: 'none' }}
                onClick={(e) => e.stopPropagation()}
              >
                {part}
              </a>
            );
          }
          return <span key={i}>{part}</span>;
        })}
      </p>
    );
  };

  const renderCard = (note: Note) => {
    const isExpanded = expandedId === note.id;
    const isLongContent = note.type === 'text' && note.content.length > 150;

    return (
      <div key={note.id} className={`dash-card ${note.isPinned ? 'pinned' : ''} ${viewMode === 'list' ? 'list-card' : ''}`}>
        {editingId === note.id ? (
          <div className="dash-edit dropdown-down">
            <AutocompleteTextarea 
              value={editContent} 
              onChange={e => setEditContent(e.target.value)} 
              allTags={allTags || []}
              autoFocus 
            />
            <div className="dash-edit-actions">
              <button onClick={() => setEditingId(null)}><X size={14} /> Cancel</button>
              <button className="save" onClick={saveEdit}><Check size={14} /> Save</button>
            </div>
          </div>
        ) : (
          <>
            <div className={`dash-card-content ${isLongContent && !isExpanded ? 'truncated' : ''}`}>
              {renderNoteContent(note)}
            </div>

            {isLongContent && (
              <button className="expand-btn" onClick={() => setExpandedId(isExpanded ? null : (note.id ?? null))}>
                {isExpanded ? <><ChevronUp size={14} /> Thu gọn</> : <><ChevronDown size={14} /> Xem thêm</>}
              </button>
            )}

            <div className="dash-card-footer">
              <div className="dash-card-meta">
                <span className="dash-card-time">{format(note.createdAt, 'MMM dd, yyyy • HH:mm')}</span>
                {activeWorkspace === 'all' && (
                  <span className="dash-card-ws">{note.workspaceId}</span>
                )}
              </div>
              <div className="dash-card-actions">
                <button onClick={() => togglePin(note)} className={note.isPinned ? 'active' : ''} title="Pin"><Pin size={14} /></button>
                {note.type === 'text' && <button onClick={() => startEdit(note)} title="Edit"><Edit2 size={14} /></button>}
                <button onClick={() => setMovingId(movingId === note.id ? null : (note.id ?? null))} title="Move"><MoveRight size={14} /></button>
                <button onClick={() => handleDelete(note.id)} className="danger" title="Delete"><Trash2 size={14} /></button>
              </div>
            </div>

            {movingId === note.id && (
              <div className="move-dropdown">
                {['general', 'work', 'personal', 'ideas'].filter(w => w !== note.workspaceId).map(w => (
                  <button key={w} onClick={() => moveToWorkspace(note.id!, w)}>{w}</button>
                ))}
              </div>
            )}

            {note.tags.length > 0 && (
              <div className="dash-card-tags">
                {note.tags.map(t => (
                  <span key={t} className="dash-tag" onClick={() => setActiveTag(t)}>{t}</span>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    );
  };

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className="dash-sidebar">
        <div className="dash-sidebar-header">
          <img src="/icons/icon128.png" alt="" className="dash-logo" />
          <h2>QuickNote</h2>
        </div>

        <nav className="dash-nav">
          <div className="dash-nav-label">Workspaces</div>
          {WORKSPACES.map(ws => (
            <button
              key={ws}
              className={`dash-nav-item ${ws === activeWorkspace ? 'active' : ''}`}
              onClick={() => { setActiveWorkspace(ws); setActiveTag(null); }}
            >
              <FolderOpen size={16} /> {ws}
            </button>
          ))}
        </nav>

        {(allTags || []).length > 0 && (
          <nav className="dash-nav">
            <div className="dash-nav-label">Tags</div>
            {(allTags || []).map(tag => (
              <button
                key={tag}
                className={`dash-nav-item tag-item ${activeTag === tag ? 'active' : ''}`}
                onClick={() => setActiveTag(activeTag === tag ? null : tag)}
              >
                <Hash size={14} /> {tag.replace('#', '')}
              </button>
            ))}
          </nav>
        )}

        <div className="dash-sidebar-footer">
          <button className="dash-nav-item" onClick={() => chrome.runtime.openOptionsPage()}>
            <Settings size={16} /> Settings
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dash-main">
        <div className="dash-toolbar">
          <div className="dash-search">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="dash-filters">
            {(['all', 'text', 'link', 'image'] as const).map(f => (
              <button
                key={f}
                className={`dash-filter-btn ${activeFilter === f ? 'active' : ''}`}
                onClick={() => setActiveFilter(f)}
              >
                {f === 'text' && <Hash size={14} />}
                {f === 'link' && <LinkIcon size={14} />}
                {f === 'image' && <ImageIcon size={14} />}
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          <div className="dash-view-toggle">
            <button className={viewMode === 'grid' ? 'active' : ''} onClick={() => setViewMode('grid')}><LayoutGrid size={16} /></button>
            <button className={viewMode === 'list' ? 'active' : ''} onClick={() => setViewMode('list')}><List size={16} /></button>
          </div>
        </div>

        {activeTag && (
          <div className="dash-tag-banner">
            Filtering by <strong>{activeTag}</strong>
            <button onClick={() => setActiveTag(null)}>Clear</button>
          </div>
        )}

        <div style={{ marginBottom: 24 }}>
          <ChatInput activeWorkspace={activeWorkspace} allTags={allTags || []} />
        </div>

        {pinnedNotes.length > 0 && (
          <section className="dash-section">
            <h3>📌 Pinned</h3>
            <div className={`dash-grid ${viewMode}`}>
              {pinnedNotes.map(renderCard)}
            </div>
          </section>
        )}

        <section className="dash-section">
          <h3>All Notes <span className="note-count">({unpinnedNotes.length})</span></h3>
          {unpinnedNotes.length === 0 ? (
            <div className="dash-empty">
              <span>📝</span>
              <p>No notes in this workspace yet.</p>
            </div>
          ) : (
            <div className={`dash-grid ${viewMode}`}>
              {unpinnedNotes.map(renderCard)}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default DashboardApp;
