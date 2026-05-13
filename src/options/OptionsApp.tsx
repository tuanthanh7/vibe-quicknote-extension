import React, { useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, initDB } from '../db';
import { Download, Upload, FileText, Globe, Trash2, HardDrive, Tag, FolderOpen } from 'lucide-react';
import { exportToJson, importFromJson, exportToMarkdown, exportToHtml } from '../exportUtils';
import { estimateStorageSize, formatBytes } from '../imageUtils';

const OptionsApp: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState('');
  const [storageUsed, setStorageUsed] = useState(0);

  React.useEffect(() => {
    initDB();
    estimateStorageSize().then(setStorageUsed);
  }, []);

  const noteCount = useLiveQuery(() => db.notes.count());
  const allNotes = useLiveQuery(() => db.notes.toArray());

  const stats = React.useMemo(() => {
    if (!allNotes) return { text: 0, link: 0, image: 0, tags: 0, workspaces: 0 };
    const tagSet = new Set<string>();
    const wsSet = new Set<string>();
    let text = 0, link = 0, image = 0;
    allNotes.forEach(n => {
      if (n.type === 'text') text++;
      if (n.type === 'link') link++;
      if (n.type === 'image') image++;
      n.tags.forEach(t => tagSet.add(t));
      wsSet.add(n.workspaceId);
    });
    return { text, link, image, tags: tagSet.size, workspaces: wsSet.size };
  }, [allNotes]);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        await importFromJson(file);
        setImportStatus('✅ Imported successfully!');
      } catch {
        setImportStatus('❌ Failed to import. Check your file format.');
      }
      setTimeout(() => setImportStatus(''), 3000);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClearAll = async () => {
    if (confirm('Are you sure you want to delete ALL notes? This cannot be undone.')) {
      await db.notes.clear();
    }
  };

  return (
    <div className="options-page">
      <div className="options-container">
        <header className="options-header">
          <div className="options-logo">
            <img src="/icons/icon128.png" alt="QuickNote" className="logo-img" />
            <div>
              <h1>QuickNote</h1>
              <p>Settings & Data Management</p>
            </div>
          </div>
        </header>

        {/* Stats Section */}
        <section className="options-section">
          <h2>📊 Overview</h2>
          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-number">{noteCount ?? 0}</span>
              <span className="stat-label">Total Notes</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">{stats.text}</span>
              <span className="stat-label"><FileText size={14} /> Text</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">{stats.link}</span>
              <span className="stat-label"><Globe size={14} /> Links</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">{stats.image}</span>
              <span className="stat-label">🖼 Images</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">{stats.tags}</span>
              <span className="stat-label"><Tag size={14} /> Tags</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">{stats.workspaces}</span>
              <span className="stat-label"><FolderOpen size={14} /> Workspaces</span>
            </div>
          </div>

          {/* Storage bar */}
          <div className="storage-bar-section">
            <div className="storage-bar-header">
              <span><HardDrive size={14} /> Storage Used</span>
              <span className="storage-value">{formatBytes(storageUsed)}</span>
            </div>
            <div className="storage-bar-track">
              <div className="storage-bar-fill" style={{ width: `${Math.min((storageUsed / (50 * 1024 * 1024)) * 100, 100)}%` }} />
            </div>
            <span className="storage-hint">Images are auto-compressed to save space</span>
          </div>
        </section>

        {/* Export Section */}
        <section className="options-section">
          <h2>📤 Export Data</h2>
          <p className="section-desc">Download your notes in different formats. Use JSON to backup & restore on another machine.</p>
          <div className="btn-row">
            <button className="options-btn" onClick={exportToJson}>
              <Download size={16} />
              <div>
                <span className="btn-title">Export JSON</span>
                <span className="btn-desc">Full backup, can be re-imported</span>
              </div>
            </button>
            <button className="options-btn" onClick={exportToMarkdown}>
              <FileText size={16} />
              <div>
                <span className="btn-title">Export Markdown</span>
                <span className="btn-desc">Clean text, good for docs</span>
              </div>
            </button>
            <button className="options-btn" onClick={exportToHtml}>
              <Globe size={16} />
              <div>
                <span className="btn-title">Export HTML</span>
                <span className="btn-desc">Beautiful page with images</span>
              </div>
            </button>
          </div>
        </section>

        {/* Import Section */}
        <section className="options-section">
          <h2>📥 Import Data</h2>
          <p className="section-desc">Restore your notes from a previously exported JSON file.</p>
          <input type="file" accept=".json" style={{ display: 'none' }} ref={fileInputRef} onChange={handleImport} />
          <div className="btn-row">
            <button className="options-btn" onClick={() => fileInputRef.current?.click()}>
              <Upload size={16} />
              <div>
                <span className="btn-title">Import JSON</span>
                <span className="btn-desc">Merge notes from a backup file</span>
              </div>
            </button>
          </div>
          {importStatus && <p className="import-status">{importStatus}</p>}
        </section>

        {/* Danger Zone */}
        <section className="options-section danger-zone">
          <h2>⚠️ Danger Zone</h2>
          <p className="section-desc">Irreversible actions. Be careful.</p>
          <div className="btn-row">
            <button className="options-btn danger" onClick={handleClearAll}>
              <Trash2 size={16} />
              <div>
                <span className="btn-title">Delete All Notes</span>
                <span className="btn-desc">Permanently remove everything</span>
              </div>
            </button>
          </div>
        </section>

        <footer className="options-footer">
          <p>QuickNote v1.0.0 — Built with ❤️</p>
          <p className="storage-info"><HardDrive size={14} /> Data stored locally in your browser (IndexedDB)</p>
        </footer>
      </div>
    </div>
  );
};

export default OptionsApp;
