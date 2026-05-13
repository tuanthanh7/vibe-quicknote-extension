import React, { useRef } from 'react';
import { X, Download, Upload, FileText, Globe } from 'lucide-react';
import { exportToJson, importFromJson, exportToMarkdown, exportToHtml } from '../exportUtils';
import './SettingsModal.css';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        await importFromJson(file);
        alert("Imported successfully!");
        onClose();
      } catch (err) {
        alert("Failed to import. Make sure it's a valid QuickNote JSON export.");
      }
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Settings & Data</h3>
          <button className="close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        
        <div className="modal-body settings-body">
          <div className="settings-section">
            <h4>Export Data</h4>
            <p>Backup your notes to your computer.</p>
            <div className="action-buttons">
              <button className="btn-secondary" onClick={exportToJson}>
                <Download size={14} /> JSON
              </button>
              <button className="btn-secondary" onClick={exportToMarkdown}>
                <FileText size={14} /> Markdown
              </button>
              <button className="btn-secondary" onClick={exportToHtml}>
                <Globe size={14} /> HTML
              </button>
            </div>
          </div>

          <div className="settings-section">
            <h4>Import Data</h4>
            <p>Restore your notes from a JSON backup.</p>
            <input 
              type="file" 
              accept=".json" 
              style={{ display: 'none' }} 
              ref={fileInputRef}
              onChange={handleFileChange}
            />
            <div className="action-buttons">
              <button className="btn-secondary" onClick={handleImportClick}>
                <Upload size={14} /> Import JSON
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
