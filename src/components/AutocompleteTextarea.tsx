import React, { useState, useRef, useEffect } from 'react';
import './AutocompleteTextarea.css';

interface AutocompleteTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  allTags: string[];
  autoResize?: boolean;
}

const AutocompleteTextarea: React.FC<AutocompleteTextareaProps> = ({ 
  value, 
  onChange, 
  onKeyDown, 
  allTags, 
  autoResize = true,
  className = '',
  ...props 
}) => {
  const [tagSuggestions, setTagSuggestions] = useState<string[]>([]);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto resize
  useEffect(() => {
    if (autoResize && textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [value, autoResize]);

  // Tag autocomplete logic
  useEffect(() => {
    const cursor = textareaRef.current?.selectionStart ?? value.length;
    const textBeforeCursor = value.slice(0, cursor);
    const match = textBeforeCursor.match(/#([\w\u00C0-\u024F\u1E00-\u1EFF]*)$/);
    
    if (match) {
      const partial = match[1].toLowerCase();
      if (partial.length > 0) {
        const matches = allTags.filter(t => t.startsWith('#' + partial) && t !== '#' + partial);
        setTagSuggestions(matches.slice(0, 5));
        setSelectedSuggestionIndex(0);
      } else {
        // Show recent tags when just typing #
        setTagSuggestions(allTags.slice(0, 5));
        setSelectedSuggestionIndex(0);
      }
    } else {
      setTagSuggestions([]);
    }
  }, [value, allTags]);

  const insertTag = (tag: string) => {
    const cursor = textareaRef.current?.selectionStart ?? value.length;
    const textBeforeCursor = value.slice(0, cursor);
    const textAfterCursor = value.slice(cursor);
    const hashIndex = textBeforeCursor.lastIndexOf('#');
    
    const newValue = textBeforeCursor.slice(0, hashIndex) + tag + ' ' + textAfterCursor;
    
    // Create synthetic event
    const e = {
      target: { value: newValue }
    } as React.ChangeEvent<HTMLTextAreaElement>;
    
    onChange(e);
    setTagSuggestions([]);
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (tagSuggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedSuggestionIndex(i => (i + 1) % tagSuggestions.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedSuggestionIndex(i => (i - 1 + tagSuggestions.length) % tagSuggestions.length);
        return;
      }
      if (e.key === 'Tab' || (e.key === 'Enter' && tagSuggestions.length > 0)) {
        e.preventDefault();
        insertTag(tagSuggestions[selectedSuggestionIndex]);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setTagSuggestions([]);
        return;
      }
    }
    
    if (onKeyDown) {
      onKeyDown(e);
    }
  };

  return (
    <div className="autocomplete-container">
      {tagSuggestions.length > 0 && (
        <div className="tag-suggestions">
          {tagSuggestions.map((tag, index) => (
            <div 
              key={tag} 
              className={`suggestion-item ${index === selectedSuggestionIndex ? 'selected' : ''}`}
              onClick={() => insertTag(tag)}
            >
              {tag}
            </div>
          ))}
        </div>
      )}
      <textarea
        ref={textareaRef}
        value={value}
        onChange={onChange}
        onKeyDown={handleKeyDown}
        className={`autocomplete-textarea ${className}`}
        rows={1}
        {...props}
      />
    </div>
  );
};

export default AutocompleteTextarea;
