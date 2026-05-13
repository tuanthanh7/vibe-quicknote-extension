import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Folder, Check } from 'lucide-react';
import './WorkspaceSelector.css';

interface WorkspaceSelectorProps {
  activeWorkspace: string;
  setActiveWorkspace: (w: string) => void;
  workspaces: string[];
}

const WorkspaceSelector: React.FC<WorkspaceSelectorProps> = ({ 
  activeWorkspace, 
  setActiveWorkspace,
  workspaces
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="workspace-selector-container" ref={dropdownRef}>
      <button 
        className="workspace-selector-btn" 
        onClick={() => setIsOpen(!isOpen)}
      >
        <Folder size={16} className="workspace-icon" />
        <span className="workspace-name">{activeWorkspace}</span>
        <ChevronDown size={14} className={`chevron ${isOpen ? 'open' : ''}`} />
      </button>

      {isOpen && (
        <div className="workspace-dropdown glass-panel">
          {workspaces.map(ws => (
            <button 
              key={ws}
              className={`workspace-option ${ws === activeWorkspace ? 'active' : ''}`}
              onClick={() => {
                setActiveWorkspace(ws);
                setIsOpen(false);
              }}
            >
              <span className="option-name">{ws}</span>
              {ws === activeWorkspace && <Check size={14} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default WorkspaceSelector;
