import React, { useState } from 'react';
import { format } from 'date-fns';
import { Pin, Trash2, Link as LinkIcon, Edit2, Check } from 'lucide-react';
import { db } from '../db';
import type { Note } from '../db';
import { extractTags, detectType } from '../utils';
import AutocompleteTextarea from './AutocompleteTextarea';
import './NoteItem.css';

interface NoteItemProps {
  note: Note;
  onTagClick: (tag: string) => void;
  isSelectMode?: boolean;
  isSelected?: boolean;
  onSelect?: (selected: boolean) => void;
  compact?: boolean;
  allTags?: string[];
}

const NoteItem: React.FC<NoteItemProps> = ({ 
  note, onTagClick, isSelectMode, isSelected, onSelect, compact, allTags = [] 
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(note.content);

  const handleDelete = async () => {
    if (note.id) {
      await db.notes.delete(note.id);
    }
  };

  const togglePin = async () => {
    if (note.id) {
      await db.notes.update(note.id, { isPinned: !note.isPinned });
    }
  };

  const handleSaveEdit = async () => {
    if (note.id && editContent.trim() !== '') {
      const type = detectType(editContent);
      const tags = extractTags(editContent);
      await db.notes.update(note.id, { 
        content: editContent,
        type,
        tags
      });
      setIsEditing(false);
    }
  };

  const renderContent = () => {
    if (isEditing) {
      return (
        <div className="edit-mode dropdown-down">
          <AutocompleteTextarea 
            value={editContent} 
            onChange={e => setEditContent(e.target.value)}
            className="edit-textarea"
            allTags={allTags}
            autoFocus
          />
          <div className="edit-actions">
            <button className="btn-cancel" onClick={() => setIsEditing(false)}>Cancel</button>
            <button className="btn-save" onClick={handleSaveEdit}>Save</button>
          </div>
        </div>
      );
    }

    if (note.type === 'image') {
      return <img src={note.content} alt="Note media" className="note-image" />;
    }
    
    if (note.type === 'link') {
      const urlMatch = note.content.match(/(https?:\/\/[^\s]+)/);
      const href = urlMatch ? urlMatch[0] : note.content.split(' ')[0];
      const displayText = note.content.replace(/#[\w\u00C0-\u024F\u1E00-\u1EFF]+/g, '').trim();
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" className="note-link">
          <LinkIcon size={16} />
          <span>{displayText || href}</span>
        </a>
      );
    }

    // Basic text with hashtags and links highlighter
    const parts = note.content.split(/(#[\w\u00C0-\u024F\u1E00-\u1EFF]+|https?:\/\/[^\s]+)/g);
    return (
      <p className="note-text">
        {parts.map((part, i) => {
          if (part.startsWith('#')) {
            return (
              <span 
                key={i} 
                className="hashtag" 
                onClick={(e) => {
                  e.stopPropagation();
                  onTagClick(part.toLowerCase());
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
                className="inline-link"
                style={{ color: 'var(--primary)', textDecoration: 'none' }}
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

  const isLongContent = note.type === 'text' && note.content.length > 150;
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div 
      className={`note-item glass-panel ${note.isPinned ? 'pinned' : ''} ${isSelected ? 'selected' : ''} ${compact ? 'compact' : ''} ${isExpanded ? 'expanded' : ''}`}
      onClick={() => isSelectMode && onSelect && onSelect(!isSelected)}
    >
      <div className="note-header">
        <div className="note-header-left">
          {isSelectMode && (
            <div className={`checkbox ${isSelected ? 'checked' : ''}`}>
              {isSelected && <Check size={12} />}
            </div>
          )}
          <span className="note-time">{format(note.createdAt, 'MMM dd, HH:mm')}</span>
        </div>
        
        {!isSelectMode && (
          <div className="note-actions">
            <button 
              className={`action-btn pin-btn ${note.isPinned ? 'active' : ''}`} 
              onClick={togglePin}
              title={note.isPinned ? "Unpin" : "Pin to top"}
            >
              <Pin size={14} />
            </button>
            {note.type === 'text' && (
              <button className="action-btn edit-btn" onClick={() => setIsEditing(true)} title="Edit">
                <Edit2 size={14} />
              </button>
            )}
            <button className="action-btn delete-btn" onClick={handleDelete} title="Delete">
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>
      
      <div className={`note-content ${isLongContent && !isExpanded ? 'truncated' : ''}`}>
        {renderContent()}
      </div>

      {isLongContent && compact && !isEditing && (
        <button 
          className="expand-btn-popup" 
          onClick={(e) => {
            e.stopPropagation();
            setIsExpanded(!isExpanded);
          }}
        >
          {isExpanded ? 'Thu gọn' : 'Xem thêm'}
        </button>
      )}
    </div>
  );
};

export default NoteItem;
