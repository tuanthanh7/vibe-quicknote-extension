import Dexie from 'dexie';
import type { Table } from 'dexie';

export type NoteType = 'text' | 'image' | 'link';

export interface Note {
  id?: number;
  content: string;
  type: NoteType;
  tags: string[];
  workspaceId: string;
  isPinned: boolean;
  createdAt: number;
  url?: string;
}

export interface Workspace {
  id: string;
  name: string;
  createdAt: number;
}

export class QuickNoteDB extends Dexie {
  notes!: Table<Note, number>;
  workspaces!: Table<Workspace, string>;

  constructor() {
    super('QuickNoteDB');
    this.version(1).stores({
      notes: '++id, type, *tags, workspaceId, isPinned, createdAt',
      workspaces: 'id, name, createdAt'
    });
  }
}

export const db = new QuickNoteDB();

export const initDB = async () => {
  const count = await db.workspaces.count();
  if (count === 0) {
    await db.workspaces.add({
      id: 'general',
      name: 'General',
      createdAt: Date.now()
    });
  }
};
