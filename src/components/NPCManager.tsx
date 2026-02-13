'use client';

import { useState } from 'react';
import { db, NPC } from '@/lib/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { Users, Plus, X, Star, Edit2, Trash2, Search } from 'lucide-react';

interface NPCManagerProps {
  campaignId: number;
}

export default function NPCManager({ campaignId }: NPCManagerProps) {
  const npcs = useLiveQuery(
    () => db.npcs.where('campaignId').equals(campaignId).sortBy('name'),
    [campaignId]
  );
  
  const [showForm, setShowForm] = useState(false);
  const [editingNPC, setEditingNPC] = useState<NPC | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showImportantOnly, setShowImportantOnly] = useState(false);

  const filteredNPCs = npcs?.filter(npc => {
    const matchesSearch = !searchQuery || 
      npc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      npc.race?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      npc.class?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesImportant = !showImportantOnly || npc.isImportant;
    return matchesSearch && matchesImportant;
  });

  const handleSave = async (npcData: Omit<NPC, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingNPC?.id) {
      await db.npcs.update(editingNPC.id, {
        ...npcData,
        updatedAt: new Date()
      });
      setEditingNPC(null);
    } else {
      await db.npcs.add({
        ...npcData,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }
    setShowForm(false);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Delete this NPC?')) {
      await db.npcs.delete(id);
    }
  };

  return (
    <div className="npc-manager">
      {/* Toolbar */}
      <div className="manager-toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            className="input"
            placeholder="Search NPCs..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
        <label className="filter-label">
          <input
            type="checkbox"
            checked={showImportantOnly}
            onChange={e => setShowImportantOnly(e.target.checked)}
          />
          Important only
        </label>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> Add NPC
        </button>
      </div>

      {/* NPC Grid */}
      {filteredNPCs?.length === 0 ? (
        <div className="empty-state">
          <Users size={48} />
          <h3>No NPCs Yet</h3>
          <p>Add characters your players will meet.</p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            <Plus size={16} /> Create First NPC
          </button>
        </div>
      ) : (
        <div className="npc-grid">
          {filteredNPCs?.map(npc => (
            <div key={npc.id} className={`npc-card ${npc.isImportant ? 'important' : ''}`}>
              <div className="npc-header">
                <h4>{npc.name}</h4>
                {npc.isImportant && <Star size={16} className="important-icon" />}
              </div>
              
              {(npc.race || npc.class) && (
                <p className="npc-meta">
                  {npc.race} {npc.class && `• ${npc.class}`}
                </p>
              )}
              
              {npc.title && <p className="npc-title">{npc.title}</p>}
              
              {npc.personality && (
                <div className="npc-section">
                  <label>Personality</label>
                  <p>{npc.personality.slice(0, 100)}{npc.personality.length > 100 && '...'}</p>
                </div>
              )}
              
              {npc.goals && (
                <div className="npc-section">
                  <label>Goals</label>
                  <p>{npc.goals.slice(0, 100)}{npc.goals.length > 100 && '...'}</p>
                </div>
              )}
              
              <div className="npc-tags">
                {npc.tags.map(tag => (
                  <span key={tag} className="tag">{tag}</span>
                ))}
              </div>
              
              <div className="npc-actions">
                <button className="btn btn-sm btn-ghost" onClick={() => {
                  setEditingNPC(npc);
                  setShowForm(true);
                }}>
                  <Edit2 size={14} /> Edit
                </button>
                <button className="btn btn-sm btn-ghost" onClick={() => npc.id && handleDelete(npc.id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <NPCForm
          npc={editingNPC}
          campaignId={campaignId}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditingNPC(null);
          }}
        />
      )}

      <style jsx>{`
        .npc-manager {
          padding: var(--space-4);
        }
        
        .manager-toolbar {
          display: flex;
          gap: var(--space-3);
          margin-bottom: var(--space-6);
          flex-wrap: wrap;
        }
        
        .search-box {
          flex: 1;
          min-width: 200px;
          position: relative;
        }
        
        .search-box svg {
          position: absolute;
          left: var(--space-3);
          top: 50%;
          transform: translateY(-50%);
          color: var(--color-text-muted);
        }
        
        .search-box input {
          padding-left: 2.5rem;
        }
        
        .filter-label {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-size: var(--text-sm);
          color: var(--color-text-secondary);
          cursor: pointer;
        }
        
        .npc-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: var(--space-4);
        }
        
        .npc-card {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: var(--space-4);
          transition: all var(--transition-fast);
        }
        
        .npc-card:hover {
          border-color: var(--color-primary);
        }
        
        .npc-card.important {
          border-color: var(--color-warning);
        }
        
        .npc-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--space-2);
        }
        
        .npc-header h4 {
          font-size: var(--text-lg);
          font-weight: var(--font-weight-semibold);
        }
        
        .important-icon {
          color: var(--color-warning);
        }
        
        .npc-meta {
          font-size: var(--text-sm);
          color: var(--color-text-secondary);
          margin-bottom: var(--space-1);
        }
        
        .npc-title {
          font-size: var(--text-sm);
          font-style: italic;
          color: var(--color-text-muted);
          margin-bottom: var(--space-3);
        }
        
        .npc-section {
          margin-bottom: var(--space-3);
        }
        
        .npc-section label {
          font-size: var(--text-xs);
          font-weight: var(--font-weight-semibold);
          color: var(--color-text-secondary);
          text-transform: uppercase;
          display: block;
          margin-bottom: var(--space-1);
        }
        
        .npc-section p {
          font-size: var(--text-sm);
          line-height: 1.5;
        }
        
        .npc-tags {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-1);
          margin-bottom: var(--space-3);
        }
        
        .tag {
          padding: var(--space-1) var(--space-2);
          background: var(--color-bg-input);
          border-radius: var(--radius-sm);
          font-size: var(--text-xs);
        }
        
        .npc-actions {
          display: flex;
          gap: var(--space-2);
          padding-top: var(--space-3);
          border-top: 1px solid var(--color-border);
        }
      `}</style>
    </div>
  );
}

// NPC Form Component
interface NPCFormProps {
  npc: NPC | null;
  campaignId: number;
  onSave: (npc: Omit<NPC, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
}

function NPCForm({ npc, campaignId, onSave, onCancel }: NPCFormProps) {
  const [formData, setFormData] = useState({
    name: npc?.name || '',
    title: npc?.title || '',
    race: npc?.race || '',
    class: npc?.class || '',
    alignment: npc?.alignment || '',
    personality: npc?.personality || '',
    appearance: npc?.appearance || '',
    voice: npc?.voice || '',
    goals: npc?.goals || '',
    secrets: npc?.secrets || '',
    isImportant: npc?.isImportant || false,
    tags: npc?.tags || [],
    campaignId
  });

  const [tagInput, setTagInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData({ ...formData, tags: [...formData.tags, tagInput.trim()] });
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    setFormData({ ...formData, tags: formData.tags.filter(t => t !== tag) });
  };

  return (
    <div className="modal-overlay">
      <form className="modal npc-form" onSubmit={handleSubmit}>
        <div className="modal-header">
          <h3>{npc ? 'Edit NPC' : 'New NPC'}</h3>
          <button type="button" className="btn btn-icon" onClick={onCancel}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="form-row">
            <div className="form-group">
              <label>Name *</label>
              <input
                type="text"
                className="input"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Title</label>
              <input
                type="text"
                className="input"
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Innkeeper"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Race</label>
              <input
                type="text"
                className="input"
                value={formData.race}
                onChange={e => setFormData({ ...formData, race: e.target.value })}
                placeholder="e.g., Human, Elf"
              />
            </div>
            <div className="form-group">
              <label>Class</label>
              <input
                type="text"
                className="input"
                value={formData.class}
                onChange={e => setFormData({ ...formData, class: e.target.value })}
                placeholder="e.g., Wizard, Fighter"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Alignment</label>
            <select
              className="input"
              value={formData.alignment}
              onChange={e => setFormData({ ...formData, alignment: e.target.value })}
            >
              <option value="">Select...</option>
              <option value="Lawful Good">Lawful Good</option>
              <option value="Neutral Good">Neutral Good</option>
              <option value="Chaotic Good">Chaotic Good</option>
              <option value="Lawful Neutral">Lawful Neutral</option>
              <option value="True Neutral">True Neutral</option>
              <option value="Chaotic Neutral">Chaotic Neutral</option>
              <option value="Lawful Evil">Lawful Evil</option>
              <option value="Neutral Evil">Neutral Evil</option>
              <option value="Chaotic Evil">Chaotic Evil</option>
            </select>
          </div>

          <div className="form-group">
            <label>Personality</label>
            <textarea
              className="input"
              rows={3}
              value={formData.personality}
              onChange={e => setFormData({ ...formData, personality: e.target.value })}
              placeholder="How do they act? Mannerisms?"
            />
          </div>

          <div className="form-group">
            <label>Appearance</label>
            <textarea
              className="input"
              rows={2}
              value={formData.appearance}
              onChange={e => setFormData({ ...formData, appearance: e.target.value })}
              placeholder="What do they look like?"
            />
          </div>

          <div className="form-group">
            <label>Voice</label>
            <input
              type="text"
              className="input"
              value={formData.voice}
              onChange={e => setFormData({ ...formData, voice: e.target.value })}
              placeholder="e.g., Gravelly, High-pitched"
            />
          </div>

          <div className="form-group">
            <label>Goals</label>
            <textarea
              className="input"
              rows={2}
              value={formData.goals}
              onChange={e => setFormData({ ...formData, goals: e.target.value })}
              placeholder="What do they want?"
            />
          </div>

          <div className="form-group">
            <label>Secrets</label>
            <textarea
              className="input"
              rows={2}
              value={formData.secrets}
              onChange={e => setFormData({ ...formData, secrets: e.target.value })}
              placeholder="What are they hiding?"
            />
          </div>

          <div className="form-group">
            <label>Tags</label>
            <div className="tag-input">
              <input
                type="text"
                className="input"
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addTag())}
                placeholder="Add tag and press Enter"
              />
              <button type="button" className="btn" onClick={addTag}>Add</button>
            </div>
            <div className="tag-list">
              {formData.tags.map(tag => (
                <span key={tag} className="tag">
                  {tag}
                  <button type="button" onClick={() => removeTag(tag)}>×</button>
                </span>
              ))}
            </div>
          </div>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={formData.isImportant}
              onChange={e => setFormData({ ...formData, isImportant: e.target.checked })}
            />
            Mark as important NPC
          </label>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
          <button type="submit" className="btn btn-primary">Save NPC</button>
        </div>
      </form>

      <style jsx>{`
        .npc-form {
          max-width: 600px;
        }
        
        .npc-form .modal-body {
          max-height: 70vh;
          overflow-y: auto;
        }
        
        .tag-input {
          display: flex;
          gap: var(--space-2);
          margin-bottom: var(--space-2);
        }
        
        .tag-input input {
          flex: 1;
        }
        
        .tag-list {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-1);
        }
        
        .tag-list .tag {
          display: flex;
          align-items: center;
          gap: var(--space-1);
          padding: var(--space-1) var(--space-2);
          background: var(--color-bg-input);
          border-radius: var(--radius-sm);
          font-size: var(--text-sm);
        }
        
        .tag-list .tag button {
          background: none;
          border: none;
          color: var(--color-text-muted);
          cursor: pointer;
          font-size: var(--text-lg);
          line-height: 1;
        }
        
        .tag-list .tag button:hover {
          color: var(--color-error);
        }
      `}</style>
    </div>
  );
}
