'use client';

import { useState } from 'react';
import { db, Faction } from '@/lib/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { Shield, Plus, X, Star, Edit2, Trash2, Search, Scale, Crown, Swords, Scroll, Building } from 'lucide-react';

interface FactionManagerProps {
  campaignId: number;
}

const factionTypes = [
  { value: 'government', label: 'Government', icon: Crown },
  { value: 'guild', label: 'Guild', icon: Building },
  { value: 'religion', label: 'Religion', icon: Scroll },
  { value: 'criminal', label: 'Criminal', icon: Swords },
  { value: 'military', label: 'Military', icon: Shield },
  { value: 'other', label: 'Other', icon: Scale },
];

export default function FactionManager({ campaignId }: FactionManagerProps) {
  const factions = useLiveQuery(
    () => db.factions.where('campaignId').equals(campaignId).sortBy('name'),
    [campaignId]
  );
  
  const [showForm, setShowForm] = useState(false);
  const [editingFaction, setEditingFaction] = useState<Faction | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredFactions = factions?.filter(faction => {
    const matchesSearch = !searchQuery || 
      faction.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faction.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const handleSave = async (factionData: Omit<Faction, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingFaction?.id) {
      await db.factions.update(editingFaction.id, {
        ...factionData,
        updatedAt: new Date()
      });
      setEditingFaction(null);
    } else {
      await db.factions.add({
        ...factionData,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }
    setShowForm(false);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Delete this faction?')) {
      await db.factions.delete(id);
    }
  };

  const getTypeIcon = (type: string) => {
    const typeInfo = factionTypes.find(t => t.value === type);
    const Icon = typeInfo?.icon || Shield;
    return <Icon size={20} />;
  };

  return (
    <div className="faction-manager">
      {/* Toolbar */}
      <div className="manager-toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            className="input"
            placeholder="Search factions..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> Add Faction
        </button>
      </div>

      {/* Factions Grid */}
      {filteredFactions?.length === 0 ? (
        <div className="empty-state">
          <Shield size={48} />
          <h3>No Factions Yet</h3>
          <p>Track political powers and organizations.</p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            <Plus size={16} /> Create First Faction
          </button>
        </div>
      ) : (
        <div className="faction-grid">
          {filteredFactions?.map(faction => (
            <div key={faction.id} className={`faction-card ${faction.isImportant ? 'important' : ''}`}>
              <div className="faction-header">
                <div className="faction-icon">
                  {getTypeIcon(faction.type)}
                </div>
                <div className="faction-title">
                  <h4>{faction.name}</h4>
                  <span className="faction-type">{factionTypes.find(t => t.value === faction.type)?.label}</span>
                </div>
                {faction.isImportant && <Star size={16} className="important-icon" />}
              </div>
              
              {faction.description && (
                <p className="faction-desc">{faction.description.slice(0, 150)}{faction.description.length > 150 && '...'}</p>
              )}
              
              {faction.goals && (
                <div className="faction-section">
                  <label>Goals</label>
                  <p>{faction.goals.slice(0, 100)}{faction.goals.length > 100 && '...'}</p>
                </div>
              )}
              
              {faction.resources && (
                <div className="faction-section">
                  <label>Resources</label>
                  <p>{faction.resources.slice(0, 100)}{faction.resources.length > 100 && '...'}</p>
                </div>
              )}
              
              {faction.relationships && Object.keys(faction.relationships).length > 0 && (
                <div className="faction-relationships">
                  <label>Relationships</label>
                  <div className="relationship-list">
                    {Object.entries(faction.relationships).slice(0, 3).map(([name, status]) => (
                      <span key={name} className={`relationship-tag ${status}`}>{name}: {status}</span>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="faction-actions">
                <button className="btn btn-sm btn-ghost" onClick={() => {
                  setEditingFaction(faction);
                  setShowForm(true);
                }}>
                  <Edit2 size={14} /> Edit
                </button>
                <button className="btn btn-sm btn-ghost" onClick={() => faction.id && handleDelete(faction.id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <FactionForm
          faction={editingFaction}
          campaignId={campaignId}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditingFaction(null);
          }}
        />
      )}

      <style jsx>{`
        .faction-manager {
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
        
        .faction-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: var(--space-4);
        }
        
        .faction-card {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: var(--space-4);
          transition: all var(--transition-fast);
        }
        
        .faction-card:hover {
          border-color: var(--color-primary);
        }
        
        .faction-card.important {
          border-color: var(--color-warning);
        }
        
        .faction-header {
          display: flex;
          align-items: flex-start;
          gap: var(--space-3);
          margin-bottom: var(--space-3);
        }
        
        .faction-icon {
          width: 44px;
          height: 44px;
          background: var(--color-bg-input);
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--color-primary);
        }
        
        .faction-title {
          flex: 1;
        }
        
        .faction-title h4 {
          font-size: var(--text-lg);
          font-weight: var(--font-weight-semibold);
        }
        
        .faction-type {
          font-size: var(--text-xs);
          color: var(--color-text-secondary);
          text-transform: uppercase;
        }
        
        .important-icon {
          color: var(--color-warning);
        }
        
        .faction-desc {
          font-size: var(--text-sm);
          color: var(--color-text-secondary);
          line-height: 1.6;
          margin-bottom: var(--space-3);
        }
        
        .faction-section {
          margin-bottom: var(--space-3);
        }
        
        .faction-section label,
        .faction-relationships label {
          font-size: var(--text-xs);
          font-weight: var(--font-weight-semibold);
          color: var(--color-text-secondary);
          text-transform: uppercase;
          display: block;
          margin-bottom: var(--space-1);
        }
        
        .faction-section p {
          font-size: var(--text-sm);
          line-height: 1.5;
        }
        
        .relationship-list {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-1);
        }
        
        .relationship-tag {
          padding: var(--space-1) var(--space-2);
          border-radius: var(--radius-sm);
          font-size: var(--text-xs);
          text-transform: capitalize;
        }
        
        .relationship-tag.ally {
          background: rgb(34 197 94 / 0.2);
          color: #22c55e;
        }
        
        .relationship-tag.enemy {
          background: rgb(239 68 68 / 0.2);
          color: #ef4444;
        }
        
        .relationship-tag.neutral {
          background: var(--color-bg-input);
          color: var(--color-text-secondary);
        }
        
        .faction-actions {
          display: flex;
          gap: var(--space-2);
          padding-top: var(--space-3);
          border-top: 1px solid var(--color-border);
        }
      `}</style>
    </div>
  );
}

// Faction Form Component
interface FactionFormProps {
  faction: Faction | null;
  campaignId: number;
  onSave: (faction: Omit<Faction, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
}

function FactionForm({ faction, campaignId, onSave, onCancel }: FactionFormProps) {
  const [formData, setFormData] = useState({
    name: faction?.name || '',
    type: faction?.type || 'government',
    description: faction?.description || '',
    goals: faction?.goals || '',
    resources: faction?.resources || '',
    relationships: faction?.relationships || {},
    isImportant: faction?.isImportant || false,
    campaignId
  });

  const [relName, setRelName] = useState('');
  const [relStatus, setRelStatus] = useState<'ally' | 'enemy' | 'neutral'>('neutral');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const addRelationship = () => {
    if (relName.trim()) {
      setFormData({
        ...formData,
        relationships: {
          ...formData.relationships,
          [relName.trim()]: relStatus
        }
      });
      setRelName('');
    }
  };

  const removeRelationship = (name: string) => {
    const newRels = { ...formData.relationships };
    delete newRels[name];
    setFormData({ ...formData, relationships: newRels });
  };

  return (
    <div className="modal-overlay">
      <form className="modal faction-form" onSubmit={handleSubmit}>
        <div className="modal-header">
          <h3>{faction ? 'Edit Faction' : 'New Faction'}</h3>
          <button type="button" className="btn btn-icon" onClick={onCancel}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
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
            <label>Type</label>
            <div className="type-grid">
              {factionTypes.map(type => {
                const Icon = type.icon;
                return (
                  <button
                    key={type.value}
                    type="button"
                    className={`type-btn ${formData.type === type.value ? 'active' : ''}`}
                    onClick={() => setFormData({ ...formData, type: type.value as any })}
                  >
                    <Icon size={20} />
                    <span>{type.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              className="input"
              rows={3}
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              placeholder="What is this faction about?"
            />
          </div>

          <div className="form-group">
            <label>Goals</label>
            <textarea
              className="input"
              rows={2}
              value={formData.goals}
              onChange={e => setFormData({ ...formData, goals: e.target.value })}
              placeholder="What do they want to achieve?"
            />
          </div>

          <div className="form-group">
            <label>Resources</label>
            <textarea
              className="input"
              rows={2}
              value={formData.resources}
              onChange={e => setFormData({ ...formData, resources: e.target.value })}
              placeholder="Money, influence, troops, magic items..."
            />
          </div>

          <div className="form-group">
            <label>Relationships</label>
            <div className="relationship-input">
              <input
                type="text"
                className="input"
                value={relName}
                onChange={e => setRelName(e.target.value)}
                placeholder="Faction name"
              />
              <select
                className="input"
                value={relStatus}
                onChange={e => setRelStatus(e.target.value as any)}
              >
                <option value="ally">Ally</option>
                <option value="neutral">Neutral</option>
                <option value="enemy">Enemy</option>
              </select>
              <button type="button" className="btn" onClick={addRelationship}>Add</button>
            </div>
            <div className="relationship-list">
              {Object.entries(formData.relationships).map(([name, status]) => (
                <span key={name} className={`relationship-tag ${status}`}>
                  {name}: {status}
                  <button type="button" onClick={() => removeRelationship(name)}>×</button>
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
            Mark as major faction
          </label>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
          <button type="submit" className="btn btn-primary">Save Faction</button>
        </div>
      </form>

      <style jsx>{`
        .faction-form {
          max-width: 600px;
        }
        
        .faction-form .modal-body {
          max-height: 70vh;
          overflow-y: auto;
        }
        
        .type-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: var(--space-2);
        }
        
        .type-btn {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-1);
          padding: var(--space-3);
          background: var(--color-bg-input);
          border: 2px solid transparent;
          border-radius: var(--radius-md);
          color: var(--color-text-secondary);
          cursor: pointer;
          transition: all var(--transition-fast);
        }
        
        .type-btn:hover {
          border-color: var(--color-border-focus);
          color: var(--color-text);
        }
        
        .type-btn.active {
          border-color: var(--color-primary);
          background: rgb(99 102 241 / 0.1);
          color: var(--color-primary);
        }
        
        .type-btn span {
          font-size: var(--text-xs);
        }
        
        .relationship-input {
          display: flex;
          gap: var(--space-2);
          margin-bottom: var(--space-2);
        }
        
        .relationship-input input {
          flex: 1;
        }
        
        .relationship-input select {
          width: 100px;
        }
        
        .relationship-list {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-1);
        }
        
        .relationship-list .relationship-tag {
          display: flex;
          align-items: center;
          gap: var(--space-1);
          padding: var(--space-1) var(--space-2);
          border-radius: var(--radius-sm);
          font-size: var(--text-sm);
        }
        
        .relationship-list .relationship-tag.ally {
          background: rgb(34 197 94 / 0.2);
          color: #22c55e;
        }
        
        .relationship-list .relationship-tag.enemy {
          background: rgb(239 68 68 / 0.2);
          color: #ef4444;
        }
        
        .relationship-list .relationship-tag.neutral {
          background: var(--color-bg-input);
          color: var(--color-text-secondary);
        }
        
        .relationship-list .relationship-tag button {
          background: none;
          border: none;
          color: inherit;
          cursor: pointer;
          font-size: var(--text-lg);
          line-height: 1;
          opacity: 0.6;
        }
        
        .relationship-list .relationship-tag button:hover {
          opacity: 1;
        }
      `}</style>
    </div>
  );
}
