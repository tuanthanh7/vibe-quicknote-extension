import React, { useState, useRef } from 'react';
import { Send, ImagePlus } from 'lucide-react';
import { db } from '../db';
import { extractTags, detectType } from '../utils';
import { compressImage } from '../imageUtils';
import AutocompleteTextarea from './AutocompleteTextarea';
import './ChatInput.css';

interface ChatInputProps {
  activeWorkspace: string;
  allTags: string[];
}

const ChatInput: React.FC<ChatInputProps> = ({ activeWorkspace, allTags }) => {
  const [content, setContent] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!content.trim()) return;

    const type = detectType(content);
    const tags = extractTags(content);

    await db.notes.add({
      content: content.trim(),
      type,
      tags,
      workspaceId: activeWorkspace,
      isPinned: false,
      createdAt: Date.now()
    });

    setContent('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      if (!e.defaultPrevented) {
        e.preventDefault();
        handleSubmit();
      }
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const compressed = await compressImage(file);
      await db.notes.add({
        content: compressed,
        type: 'image',
        tags: [],
        workspaceId: activeWorkspace,
        isPinned: false,
        createdAt: Date.now()
      });
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handlePaste = async (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        e.preventDefault();
        const file = items[i].getAsFile();
        if (file) {
          const compressed = await compressImage(file);
          await db.notes.add({
            content: compressed,
            type: 'image',
            tags: [],
            workspaceId: activeWorkspace,
            isPinned: false,
            createdAt: Date.now()
          });
        }
        break;
      }
    }
  };

  return (
    <div className="chat-input-container glass-panel">
      <input 
        type="file" 
        accept="image/*" 
        style={{ display: 'none' }} 
        ref={fileInputRef}
        onChange={handleFileChange}
      />
      
      <button 
        className="attach-btn" 
        onClick={() => fileInputRef.current?.click()}
        title="Attach image"
      >
        <ImagePlus size={20} />
      </button>

      <div className="input-wrapper" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <AutocompleteTextarea 
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          allTags={allTags}
          placeholder={`Message #${activeWorkspace}... Use #tag`}
          className="chat-textarea"
          autoFocus
          rows={1}
        />
      </div>

      <button 
        className={`send-btn ${content.trim() ? 'active' : ''}`}
        onClick={() => handleSubmit()}
        disabled={!content.trim()}
      >
        <Send size={18} />
      </button>
    </div>
  );
};

export default ChatInput;
