import { db, initDB } from './db';
import type { NoteType } from './db';
import { extractTags } from './utils';

// Initialize context menu
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'save-to-quicknote',
    title: 'Save to QuickNote',
    contexts: ['selection', 'image', 'link']
  });
});

chrome.contextMenus.onClicked.addListener(async (info: chrome.contextMenus.OnClickData) => {
  if (info.menuItemId === 'save-to-quicknote') {
    await initDB(); // ensure db is ready

    let content = '';
    let type: NoteType = 'text';
    let url = info.pageUrl;

    if (info.selectionText) {
      content = info.selectionText;
      type = 'text';
    } else if (info.mediaType === 'image' && info.srcUrl) {
      content = info.srcUrl;
      type = 'image';
    } else if (info.linkUrl) {
      content = info.linkUrl;
      type = 'link';
    }

    if (content) {
      // Basic text extraction for tags
      const tags = extractTags(content);
      
      await db.notes.add({
        content,
        type,
        tags,
        workspaceId: 'general', // Default to general
        isPinned: false,
        createdAt: Date.now(),
        url
      });

      // Optional: Show a badge or notification
      chrome.action.setBadgeText({ text: '✓' });
      setTimeout(() => chrome.action.setBadgeText({ text: '' }), 2000);
    }
  }
});
