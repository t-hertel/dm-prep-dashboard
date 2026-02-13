import Dexie, { Table } from 'dexie';

// ============================================================================
// DM Prep Dashboard Database Schema
// ============================================================================

export interface Campaign {
  id?: number;
  name: string;
  description?: string;
  setting?: string;
  dmNotes?: string;
  partyLevel: number;
  partySize: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Session {
  id?: number;
  campaignId: number;
  number: number;
  title: string;
  date?: Date;
  synopsis?: string;
  objectives: string[];
  notes?: string;
  recap?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Encounter {
  id?: number;
  sessionId: number;
  name: string;
  description?: string;
  environment?: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'deadly';
  monsters: Array<{
    slug: string;
    name: string;
    cr: string;
    count: number;
  }>;
  tactics?: string;
  treasure?: string;
  xpEstimate: number;
  order: number;
}

export interface NPC {
  id?: number;
  campaignId: number;
  name: string;
  title?: string;
  race?: string;
  class?: string;
  alignment?: string;
  personality?: string;
  appearance?: string;
  voice?: string;
  goals?: string;
  secrets?: string;
  isImportant: boolean;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Location {
  id?: number;
  campaignId: number;
  name: string;
  type: 'city' | 'town' | 'dungeon' | 'wilderness' | 'building' | 'landmark' | 'other';
  description?: string;
  inhabitants?: string[];
  secrets?: string;
  mapUrl?: string;
  parentLocationId?: number;
  isImportant: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Faction {
  id?: number;
  campaignId: number;
  name: string;
  type: 'government' | 'guild' | 'religion' | 'criminal' | 'military' | 'other';
  description?: string;
  goals?: string;
  resources?: string;
  relationships?: Record<string, 'ally' | 'enemy' | 'neutral'>;
  isImportant: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class DMPDatabase extends Dexie {
  campaigns!: Table<Campaign>;
  sessions!: Table<Session>;
  encounters!: Table<Encounter>;
  npcs!: Table<NPC>;
  locations!: Table<Location>;
  factions!: Table<Faction>;

  constructor() {
    super('DMPrepDB');
    
    this.version(1).stores({
      campaigns: '++id, name, updatedAt',
      sessions: '++id, campaignId, number, isActive, updatedAt',
      encounters: '++id, sessionId, order',
      npcs: '++id, campaignId, name, isImportant, *tags, updatedAt',
      locations: '++id, campaignId, name, type, isImportant, updatedAt',
      factions: '++id, campaignId, name, type, isImportant, updatedAt'
    });
  }
}

export const db = new DMPDatabase();

// ============================================================================
// Database Helpers
// ============================================================================

export async function initializeDatabase() {
  // Create a sample campaign if none exist
  const count = await db.campaigns.count();
  if (count === 0) {
    const campaignId = await db.campaigns.add({
      name: 'My First Campaign',
      description: 'A new adventure awaits...',
      partyLevel: 1,
      partySize: 4,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    // Create first session
    await db.sessions.add({
      campaignId,
      number: 1,
      title: 'Session 1',
      synopsis: '',
      objectives: [],
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }
}

export async function exportData() {
  const campaigns = await db.campaigns.toArray();
  const sessions = await db.sessions.toArray();
  const encounters = await db.encounters.toArray();
  const npcs = await db.npcs.toArray();
  const locations = await db.locations.toArray();
  const factions = await db.factions.toArray();
  
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    campaigns,
    sessions,
    encounters,
    npcs,
    locations,
    factions
  };
}

export async function importData(data: any) {
  if (data.campaigns) {
    await db.campaigns.bulkAdd(data.campaigns.map((c: any) => ({
      ...c,
      id: undefined,
      createdAt: new Date(c.createdAt),
      updatedAt: new Date(c.updatedAt)
    })));
  }
  if (data.sessions) {
    await db.sessions.bulkAdd(data.sessions.map((s: any) => ({
      ...s,
      id: undefined,
      date: s.date ? new Date(s.date) : undefined,
      createdAt: new Date(s.createdAt),
      updatedAt: new Date(s.updatedAt)
    })));
  }
  if (data.encounters) {
    await db.encounters.bulkAdd(data.encounters.map((e: any) => ({ ...e, id: undefined })));
  }
  if (data.npcs) {
    await db.npcs.bulkAdd(data.npcs.map((n: any) => ({
      ...n,
      id: undefined,
      createdAt: new Date(n.createdAt),
      updatedAt: new Date(n.updatedAt)
    })));
  }
  if (data.locations) {
    await db.locations.bulkAdd(data.locations.map((l: any) => ({
      ...l,
      id: undefined,
      createdAt: new Date(l.createdAt),
      updatedAt: new Date(l.updatedAt)
    })));
  }
  if (data.factions) {
    await db.factions.bulkAdd(data.factions.map((f: any) => ({
      ...f,
      id: undefined,
      createdAt: new Date(f.createdAt),
      updatedAt: new Date(f.updatedAt)
    })));
  }
}
