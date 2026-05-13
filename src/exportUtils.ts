import { db } from './db';
import { format } from 'date-fns';

export const exportToJson = async () => {
  const notes = await db.notes.toArray();
  const dataStr = JSON.stringify(notes, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `quicknote-export-${format(new Date(), 'yyyy-MM-dd')}.json`;
  a.click();
  URL.revokeObjectURL(url);
};

export const importFromJson = async (file: File) => {
  return new Promise<void>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const content = e.target?.result as string;
        const notes = JSON.parse(content);
        if (Array.isArray(notes)) {
          const existingNotes = await db.notes.toArray();
          const existingSet = new Set(existingNotes.map(n => `${n.createdAt}-${n.content}`));

          const notesToImport = notes
            .filter(n => !existingSet.has(`${n.createdAt}-${n.content}`))
            .map(n => {
              const { id, ...rest } = n;
              return rest;
            });
            
          if (notesToImport.length > 0) {
            await db.notes.bulkAdd(notesToImport as any);
          }
          resolve();
        } else {
          reject(new Error("Invalid format"));
        }
      } catch (err) {
        reject(err);
      }
    };
    reader.readAsText(file);
  });
};

export const exportToMarkdown = async () => {
  const notes = await db.notes.orderBy('createdAt').reverse().toArray();
  
  let mdContent = `# QuickNote Export\n\nGenerated on: ${format(new Date(), 'MMM dd, yyyy HH:mm')}\n\n`;
  
  const workspaces = [...new Set(notes.map(n => n.workspaceId))];
  
  for (const ws of workspaces) {
    mdContent += `## Workspace: ${ws}\n\n`;
    const wsNotes = notes.filter(n => n.workspaceId === ws);
    
    for (const note of wsNotes) {
      mdContent += `### ${format(note.createdAt, 'MMM dd, yyyy HH:mm')} ${note.isPinned ? '📌' : ''}\n`;
      if (note.tags.length > 0) {
        mdContent += `**Tags:** ${note.tags.join(' ')}\n\n`;
      }
      
      if (note.type === 'text') {
        mdContent += `${note.content}\n\n`;
      } else if (note.type === 'link') {
        mdContent += `[Link](${note.content})\n\n`;
      } else if (note.type === 'image') {
        // Skip base64 images in markdown — just note that an image exists
        mdContent += `*(Image attached — view in HTML export)*\n\n`;
      }
      mdContent += `---\n\n`;
    }
  }

  const blob = new Blob([mdContent], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `quicknote-export-${format(new Date(), 'yyyy-MM-dd')}.md`;
  a.click();
  URL.revokeObjectURL(url);
};

export const exportToHtml = async () => {
  const notes = await db.notes.orderBy('createdAt').reverse().toArray();
  const workspaces = [...new Set(notes.map(n => n.workspaceId))];

  let body = '';
  for (const ws of workspaces) {
    body += `<h2 style="color:#3b82f6;border-bottom:2px solid #3b82f6;padding-bottom:8px;">${ws}</h2>`;
    const wsNotes = notes.filter(n => n.workspaceId === ws);
    body += '<div style="display:flex;flex-wrap:wrap;gap:16px;">';
    for (const note of wsNotes) {
      const pinBadge = note.isPinned ? '<span style="color:#ef4444;font-weight:bold;">📌 Pinned</span>' : '';
      const tagHtml = note.tags.length > 0 
        ? `<div style="margin-top:8px;">${note.tags.map(t => `<span style="display:inline-block;background:#dbeafe;color:#1d4ed8;padding:2px 8px;border-radius:12px;font-size:12px;margin:2px;">${t}</span>`).join('')}</div>` 
        : '';
      let contentHtml = '';
      if (note.type === 'text') {
        contentHtml = `<p style="margin:0;white-space:pre-wrap;">${note.content.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>`;
      } else if (note.type === 'link') {
        contentHtml = `<a href="${note.content}" target="_blank" style="color:#3b82f6;word-break:break-all;">${note.content}</a>`;
      } else if (note.type === 'image') {
        contentHtml = `<img src="${note.content}" style="max-width:100%;border-radius:8px;" />`;
      }
      body += `
        <div style="background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;padding:16px;width:100%;max-width:360px;box-shadow:0 2px 8px rgba(0,0,0,0.06);">
          <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
            <span style="font-size:12px;color:#9ca3af;">${format(note.createdAt, 'MMM dd, yyyy HH:mm')}</span>
            ${pinBadge}
          </div>
          ${contentHtml}
          ${tagHtml}
        </div>`;
    }
    body += '</div>';
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>QuickNote Export</title>
  <style>
    body { font-family: 'Inter', -apple-system, sans-serif; max-width: 800px; margin: 0 auto; padding: 32px 16px; background: #f9fafb; color: #111827; }
    h1 { margin-bottom: 4px; }
    .subtitle { color: #6b7280; margin-bottom: 32px; }
  </style>
</head>
<body>
  <h1>📋 QuickNote Export</h1>
  <p class="subtitle">Generated on: ${format(new Date(), 'MMM dd, yyyy HH:mm')}</p>
  ${body}
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `quicknote-export-${format(new Date(), 'yyyy-MM-dd')}.html`;
  a.click();
  URL.revokeObjectURL(url);
};
