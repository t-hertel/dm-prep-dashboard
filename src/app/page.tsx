'use client';

import { useState, useEffect } from 'react';
import { 
  db, 
  Campaign, 
  Session, 
  Encounter, 
  initializeDatabase,
  exportData,
  importData 
} from '@/lib/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { 
  Swords, 
  Users, 
  MapPin, 
  Shield, 
  Plus, 
  Settings,
  Download,
  Upload,
  BookOpen,
  Scroll,
  X,
  Sparkles,
  Dices,
  Swords as CombatIcon,
  Wand2,
  Shuffle
} from 'lucide-react';
import SessionPlanner from '@/components/SessionPlanner';
import EncounterBuilder from '@/components/EncounterBuilder';
import NPCManager from '@/components/NPCManager';
import LocationManager from '@/components/LocationManager';
import FactionManager from '@/components/FactionManager';
import SpellSearch from '@/components/SpellSearch';
import DiceRoller from '@/components/DiceRoller';
import InitiativeTracker from '@/components/InitiativeTracker';
import RandomTables from '@/components/RandomTables';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'session' | 'npcs' | 'locations' | 'factions' | 'reference'>('session');
  const [activeTool, setActiveTool] = useState<'spells' | 'dice' | 'initiative' | 'tables' | null>(null);
  const [activeSessionId, setActiveSessionId] = useState<number | null>(null);
  const [showNewCampaign, setShowNewCampaign] = useState(false);
  const [showImportExport, setShowImportExport] = useState(false);
  const [showEncounterBuilder, setShowEncounterBuilder] = useState(false);
  const [editingEncounter, setEditingEncounter] = useState<Encounter | null>(null);

  // Data
  const campaigns = useLiveQuery(() => db.campaigns.toArray(), []);
  const activeCampaign = campaigns?.[0];

  const sessions = useLiveQuery(() => {
    if (!activeCampaign?.id) return [];
    return db.sessions
      .where('campaignId')
      .equals(activeCampaign.id)
      .sortBy('number');
  }, [activeCampaign?.id]);

  const activeSession = sessions?.find(s => s.id === activeSessionId) || sessions?.find(s => s.isActive) || sessions?.[0];

  const encounters = useLiveQuery(() => {
    if (!activeSession?.id) return [];
    return db.encounters
      .where('sessionId')
      .equals(activeSession.id)
      .sortBy('order');
  }, [activeSession?.id]);

  // Initialize
  useEffect(() => {
    initializeDatabase();
  }, []);

  useEffect(() => {
    if (activeSession && !activeSessionId) {
      setActiveSessionId(activeSession.id!);
    }
  }, [activeSession, activeSessionId]);

  // Handlers
  const handleCreateCampaign = async (name: string) => {
    const id = await db.campaigns.add({
      name,
      partyLevel: 1,
      partySize: 4,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    await db.sessions.add({
      campaignId: id,
      number: 1,
      title: 'Session 1',
      synopsis: '',
      objectives: [],
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    setShowNewCampaign(false);
  };

  const handleUpdateSession = async (updates: Partial<Session>) => {
    if (activeSession?.id) {
      await db.sessions.update(activeSession.id, {
        ...updates,
        updatedAt: new Date()
      });
    }
  };

  const handleCreateSession = async () => {
    if (!activeCampaign?.id) return;
    
    const lastSession = sessions?.[sessions.length - 1];
    const newNumber = (lastSession?.number || 0) + 1;
    
    if (activeSession?.id) {
      await db.sessions.update(activeSession.id, { isActive: false });
    }
    
    const id = await db.sessions.add({
      campaignId: activeCampaign.id,
      number: newNumber,
      title: `Session ${newNumber}`,
      synopsis: '',
      objectives: [],
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    setActiveSessionId(id);
  };

  const handleAddEncounter = async (encounter: Omit<Encounter, 'id'>) => {
    if (!activeSession?.id) return;
    
    const lastOrder = encounters?.[encounters.length - 1]?.order || 0;
    
    await db.encounters.add({
      ...encounter,
      sessionId: activeSession.id,
      order: lastOrder + 1
    });
    
    setShowEncounterBuilder(false);
  };

  const handleUpdateEncounter = async (encounter: Omit<Encounter, 'id'>) => {
    if (editingEncounter?.id) {
      await db.encounters.update(editingEncounter.id, encounter);
      setEditingEncounter(null);
    }
  };

  const handleDeleteEncounter = async (id: number) => {
    if (confirm('Delete this encounter?')) {
      await db.encounters.delete(id);
    }
  };

  const handleReorderEncounters = async (newOrder: Encounter[]) => {
    for (const enc of newOrder) {
      if (enc.id) {
        await db.encounters.update(enc.id, { order: enc.order });
      }
    }
  };

  const handleExport = async () => {
    const data = await exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `campaign-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setShowImportExport(false);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      await importData(data);
      alert('Campaign imported successfully!');
      setShowImportExport(false);
    } catch (err) {
      alert('Failed to import data.');
    }
  };

  if (!activeCampaign) {
    return (
      <div className="empty-campaign">
        <Swords size={48} />
        <h1>Welcome to DM Prep Dashboard</h1>
        <p>Create your first campaign to get started</p>
        <button className="btn btn-primary" onClick={() => setShowNewCampaign(true)}>
          <Plus size={18} /> Create Campaign
        </button>

        {showNewCampaign && (
          <NewCampaignModal 
            onCreate={handleCreateCampaign}
            onCancel={() => setShowNewCampaign(false)}
          />
        )}
      </div>
    );
  }

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <a href="/" className="sidebar-logo">
            <Swords size={24} color="#ef4444" />
            <span>DMPrep</span>
          </a>
          <div className="campaign-selector">
            <select className="input" value={activeCampaign.id}>
              <option>{activeCampaign.name}</option>
            </select>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section">
            <div className="nav-section-title">Planning</div>
            <button 
              className={`nav-item ${activeTab === 'session' ? 'active' : ''}`}
              onClick={() => { setActiveTab('session'); setActiveTool(null); }}
            >
              <Scroll size={18} /> Session
            </button>
          </div>

          <div className="nav-section">
            <div className="nav-section-title">World</div>
            <button 
              className={`nav-item ${activeTab === 'npcs' ? 'active' : ''}`}
              onClick={() => { setActiveTab('npcs'); setActiveTool(null); }}
            >
              <Users size={18} /> NPCs
            </button>
            <button 
              className={`nav-item ${activeTab === 'locations' ? 'active' : ''}`}
              onClick={() => { setActiveTab('locations'); setActiveTool(null); }}
            >
              <MapPin size={18} /> Locations
            </button>
            <button 
              className={`nav-item ${activeTab === 'factions' ? 'active' : ''}`}
              onClick={() => { setActiveTab('factions'); setActiveTool(null); }}
            >
              <Shield size={18} /> Factions
            </button>
          </div>

          <div className="nav-section">
            <div className="nav-section-title">Tools</div>
            <button 
              className={`nav-item ${activeTool === 'spells' ? 'active' : ''}`}
              onClick={() => { setActiveTool('spells'); setActiveTab('reference'); }}
            >
              <Wand2 size={18} /> Spells
            </button>
            <button 
              className={`nav-item ${activeTool === 'dice' ? 'active' : ''}`}
              onClick={() => { setActiveTool('dice'); setActiveTab('reference'); }}
            >
              <Dices size={18} /> Dice Roller
            </button>
            <button 
              className={`nav-item ${activeTool === 'initiative' ? 'active' : ''}`}
              onClick={() => { setActiveTool('initiative'); setActiveTab('reference'); }}
            >
              <CombatIcon size={18} /> Initiative
            </button>
            <button 
              className={`nav-item ${activeTool === 'tables' ? 'active' : ''}`}
              onClick={() => { setActiveTool('tables'); setActiveTab('reference'); }}
            >
              <Shuffle size={18} /> Random Tables
            </button>
          </div>
        </nav>

        <div className="sidebar-footer">
          <button 
            className="btn btn-ghost" 
            style={{ width: '100%' }}
            onClick={() => setShowImportExport(true)}
          >
            <Settings size={16} /> Settings
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="content-header">
          <h1>
            {activeTab === 'session' && 'Session Planner'}
            {activeTab === 'npcs' && 'NPCs'}
            {activeTab === 'locations' && 'Locations'}
            {activeTab === 'factions' && 'Factions'}
            {activeTab === 'reference' && activeTool === 'spells' && 'Spell Search'}
            {activeTab === 'reference' && activeTool === 'dice' && 'Dice Roller'}
            {activeTab === 'reference' && activeTool === 'initiative' && 'Initiative Tracker'}
            {activeTab === 'reference' && activeTool === 'tables' && 'Random Tables'}
          </h1>
          <div className="content-header-actions">
            {activeTab === 'session' && (
              <button className="btn btn-primary" onClick={handleCreateSession}>
                <Plus size={16} /> New Session
              </button>
            )}
          </div>
        </header>

        <div className="content-body">
          {activeTab === 'session' && activeSession && (
            <>
              {/* Session Tabs */}
              <div className="session-tabs">
                {sessions?.map(session => (
                  <button
                    key={session.id}
                    className={`session-tab ${activeSession.id === session.id ? 'active' : ''}`}
                    onClick={() => setActiveSessionId(session.id!)}
                  >
                    {session.isActive && <span className="new-badge" />}
                    Session {session.number}
                  </button>
                ))}
              </div>

              <SessionPlanner
                session={activeSession}
                encounters={encounters || []}
                onUpdateSession={handleUpdateSession}
                onAddEncounter={() => setShowEncounterBuilder(true)}
                onEditEncounter={enc => {
                  setEditingEncounter(enc);
                  setShowEncounterBuilder(true);
                }}
                onDeleteEncounter={handleDeleteEncounter}
                onReorderEncounters={handleReorderEncounters}
              />
            </>
          )}

          {activeTab === 'npcs' && <NPCManager campaignId={activeCampaign.id!} />}
          {activeTab === 'locations' && <LocationManager campaignId={activeCampaign.id!} />}
          {activeTab === 'factions' && <FactionManager campaignId={activeCampaign.id!} />}
          
          {activeTab === 'reference' && activeTool === 'spells' && <SpellSearch />}
          {activeTab === 'reference' && activeTool === 'dice' && <DiceRoller />}
          {activeTab === 'reference' && activeTool === 'initiative' && <InitiativeTracker />}
          {activeTab === 'reference' && activeTool === 'tables' && <RandomTables />}
        </div>
      </main>

      {/* Encounter Builder Modal */}
      {showEncounterBuilder && (
        <EncounterBuilder
          initialEncounter={editingEncounter || { sessionId: activeSession?.id || 0 }}
          onSave={editingEncounter ? handleUpdateEncounter : handleAddEncounter}
          onCancel={() => {
            setShowEncounterBuilder(false);
            setEditingEncounter(null);
          }}
        />
      )}

      {/* Import/Export Modal */}
      {showImportExport && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Import / Export</h3>
              <button className="btn btn-icon" onClick={() => setShowImportExport(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              <button className="btn btn-ghost" onClick={handleExport} style={{ width: '100%', marginBottom: '1rem' }}>
                <Download size={16} /> Export Campaign
              </button>
              <label className="btn btn-ghost" style={{ width: '100%', display: 'flex' }}>
                <Upload size={16} /> Import Campaign
                <input type="file" accept=".json" onChange={handleImport} style={{ display: 'none' }} />
              </label>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .empty-campaign {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: var(--space-4);
          color: var(--color-text-secondary);
        }
        
        .empty-campaign h1 {
          color: var(--color-text);
        }
        
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 100;
        }
        
        .modal {
          background: var(--color-bg-card);
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          width: 100%;
          max-width: 400px;
        }
        
        .modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: var(--space-4);
          border-bottom: 1px solid var(--color-border);
        }
        
        .modal-body {
          padding: var(--space-4);
        }
      `}</style>
    </div>
  );
}

// Sub-components
function NewCampaignModal({ onCreate, onCancel }: { onCreate: (name: string) => void; onCancel: () => void }) {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onCreate(name.trim());
    }
  };

  return (
    <div className="modal-overlay">
      <form className="modal" onSubmit={handleSubmit}>
        <div className="modal-header">
          <h3>Create Campaign</h3>
          <button type="button" className="btn btn-icon" onClick={onCancel}>
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">
          <div className="form-group" style={{ marginBottom: '1rem' }}>
            <label>Campaign Name</label>
            <input
              type="text"
              className="input"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g., Curse of Strahd"
              autoFocus
            />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
            <button type="submit" className="btn btn-primary">Create</button>
          </div>
        </div>
      </form>
    </div>
  );
}
