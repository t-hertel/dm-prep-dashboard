'use client';

import { useState } from 'react';
import { db, Location } from '@/lib/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { MapPin, Plus, X, Star, Edit2, Trash2, Search, Building2, Trees, Castle } from 'lucide-react';

interface LocationManagerProps {
  campaignId: number;
}

const locationTypes = [
  { value: 'city', label: 'City', icon: Building2 },
  { value: 'town', label: 'Town', icon: Building2 },
  { value: 'dungeon', label: 'Dungeon', icon: Castle },
  { value: 'wilderness', label: 'Wilderness', icon: Trees },
  { value: 'building', label: 'Building', icon: Building2 },
  { value: 'landmark', label: 'Landmark', icon: MapPin },
  { value: 'other', label: 'Other', icon: MapPin },
];

export default function LocationManager({ campaignId }: LocationManagerProps) {
  const locations = useLiveQuery(
    () => db.locations.where('campaignId').equals(campaignId).sortBy('name'),
    [campaignId]
  );
  
  const [showForm, setShowForm] = useState(false);
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  const filteredLocations = locations?.filter(loc => {
    const matchesSearch = !searchQuery || 
      loc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loc.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || loc.type === filterType;
    return matchesSearch && matchesType;
  });

  const handleSave = async (locationData: Omit<Location, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingLocation?.id) {
      await db.locations.update(editingLocation.id, {
        ...locationData,
        updatedAt: new Date()
      });
      setEditingLocation(null);
    } else {
      await db.locations.add({
        ...locationData,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }
    setShowForm(false);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Delete this location?')) {
      await db.locations.delete(id);
    }
  };

  const getTypeIcon = (type: string) => {
    const typeInfo = locationTypes.find(t => t.value === type);
    const Icon = typeInfo?.icon || MapPin;
    return <Icon size={20} />;
  };

  return (
    <div className="location-manager">
      {/* Toolbar */}
      <div className="manager-toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            className="input"
            placeholder="Search locations..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
        <select
          className="input"
          value={filterType}
          onChange={e => setFilterType(e.target.value)}
        >
          <option value="all">All Types</option>
          {locationTypes.map(type => (
            <option key={type.value} value={type.value}>{type.label}</option>
          ))}
        </select>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> Add Location
        </button>
      </div>

      {/* Locations Grid */}
      {filteredLocations?.length === 0 ? (
        <div className="empty-state">
          <MapPin size={48} />
          <h3>No Locations Yet</h3>
          <p>Build your campaign world.</p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            <Plus size={16} /> Create First Location
          </button>
        </div>
      ) : (
        <div className="location-grid">
          {filteredLocations?.map(location => (
            <div key={location.id} className={`location-card ${location.isImportant ? 'important' : ''}`}>
              <div className="location-header">
                <div className="location-icon">
                  {getTypeIcon(location.type)}
                </div>
                <div className="location-title">
                  <h4>{location.name}</h4>
                  <span className="location-type">{locationTypes.find(t => t.value === location.type)?.label}</span>
                </div>
                {location.isImportant && <Star size={16} className="important-icon" />}
              </div>
              
              {location.description && (
                <p className="location-desc">{location.description.slice(0, 150)}{location.description.length > 150 && '...'}</p>
              )}
              
              {location.inhabitants && location.inhabitants.length > 0 && (
                <div className="location-inhabitants">
                  <label>Notable Inhabitants</label>
                  <div className="inhabitant-tags">
                    {location.inhabitants.slice(0, 3).map((name, i) => (
                      <span key={i} className="tag">{name}</span>
                    ))}
                    {location.inhabitants.length > 3 && (
                      <span className="tag">+{location.inhabitants.length - 3}</span>
                    )}
                  </div>
                </div>
              )}
              
              {location.secrets && (
                <div className="location-secrets">
                  <label>Secrets</label>
                  <p>{location.secrets.slice(0, 100)}{location.secrets.length > 100 && '...'}</p>
                </div>
              )}
              
              <div className="location-actions">
                <button className="btn btn-sm btn-ghost" onClick={() => {
                  setEditingLocation(location);
                  setShowForm(true);
                }}>
                  <Edit2 size={14} /> Edit
                </button>
                <button className="btn btn-sm btn-ghost" onClick={() => location.id && handleDelete(location.id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <LocationForm
          location={editingLocation}
          campaignId={campaignId}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditingLocation(null);
          }}
        />
      )}

      <style jsx>{`
        .location-manager {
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
        
        .location-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: var(--space-4);
        }
        
        .location-card {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: var(--space-4);
          transition: all var(--transition-fast);
        }
        
        .location-card:hover {
          border-color: var(--color-primary);
        }
        
        .location-card.important {
          border-color: var(--color-warning);
        }
        
        .location-header {
          display: flex;
          align-items: flex-start;
          gap: var(--space-3);
          margin-bottom: var(--space-3);
        }
        
        .location-icon {
          width: 44px;
          height: 44px;
          background: var(--color-bg-input);
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--color-primary);
        }
        
        .location-title {
          flex: 1;
        }
        
        .location-title h4 {
          font-size: var(--text-lg);
          font-weight: var(--font-weight-semibold);
        }
        
        .location-type {
          font-size: var(--text-xs);
          color: var(--color-text-secondary);
          text-transform: uppercase;
        }
        
        .important-icon {
          color: var(--color-warning);
        }
        
        .location-desc {
          font-size: var(--text-sm);
          color: var(--color-text-secondary);
          line-height: 1.6;
          margin-bottom: var(--space-3);
        }
        
        .location-inhabitants,
        .location-secrets {
          margin-bottom: var(--space-3);
        }
        
        .location-inhabitants label,
        .location-secrets label {
          font-size: var(--text-xs);
          font-weight: var(--font-weight-semibold);
          color: var(--color-text-secondary);
          text-transform: uppercase;
          display: block;
          margin-bottom: var(--space-1);
        }
        
        .inhabitant-tags {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-1);
        }
        
        .tag {
          padding: var(--space-1) var(--space-2);
          background: var(--color-bg-input);
          border-radius: var(--radius-sm);
          font-size: var(--text-xs);
        }
        
        .location-secrets p {
          font-size: var(--text-sm);
          font-style: italic;
          color: var(--color-text-muted);
        }
        
        .location-actions {
          display: flex;
          gap: var(--space-2);
          padding-top: var(--space-3);
          border-top: 1px solid var(--color-border);
        }
      `}</style>
    </div>
  );
}

// Location Form Component
interface LocationFormProps {
  location: Location | null;
  campaignId: number;
  onSave: (location: Omit<Location, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
}

function LocationForm({ location, campaignId, onSave, onCancel }: LocationFormProps) {
  const [formData, setFormData] = useState({
    name: location?.name || '',
    type: location?.type || 'city',
    description: location?.description || '',
    inhabitants: location?.inhabitants || [],
    secrets: location?.secrets || '',
    mapUrl: location?.mapUrl || '',
    isImportant: location?.isImportant || false,
    campaignId
  });

  const [inhabitantInput, setInhabitantInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const addInhabitant = () => {
    if (inhabitantInput.trim() && !formData.inhabitants.includes(inhabitantInput.trim())) {
      setFormData({ ...formData, inhabitants: [...formData.inhabitants, inhabitantInput.trim()] });
      setInhabitantInput('');
    }
  };

  const removeInhabitant = (name: string) => {
    setFormData({ ...formData, inhabitants: formData.inhabitants.filter(n => n !== name) });
  };

  return (
    <div className="modal-overlay">
      <form className="modal location-form" onSubmit={handleSubmit}>
        <div className="modal-header">
          <h3>{location ? 'Edit Location' : 'New Location'}</h3>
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
              {locationTypes.map(type => {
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
              rows={4}
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe the location..."
            />
          </div>

          <div className="form-group">
            <label>Notable Inhabitants</label>
            <div className="inhabitant-input">
              <input
                type="text"
                className="input"
                value={inhabitantInput}
                onChange={e => setInhabitantInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addInhabitant())}
                placeholder="Add NPC name and press Enter"
              />
              <button type="button" className="btn" onClick={addInhabitant}>Add</button>
            </div>
            <div className="inhabitant-list">
              {formData.inhabitants.map(name => (
                <span key={name} className="tag">
                  {name}
                  <button type="button" onClick={() => removeInhabitant(name)}>×</button>
                </span>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Secrets</label>
            <textarea
              className="input"
              rows={3}
              value={formData.secrets}
              onChange={e => setFormData({ ...formData, secrets: e.target.value })}
              placeholder="Hidden information about this location..."
            />
          </div>

          <div className="form-group">
            <label>Map URL</label>
            <input
              type="url"
              className="input"
              value={formData.mapUrl}
              onChange={e => setFormData({ ...formData, mapUrl: e.target.value })}
              placeholder="https://..."
            />
          </div>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={formData.isImportant}
              onChange={e => setFormData({ ...formData, isImportant: e.target.checked })}
            />
            Mark as important location
          </label>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
          <button type="submit" className="btn btn-primary">Save Location</button>
        </div>
      </form>

      <style jsx>{`
        .location-form {
          max-width: 600px;
        }
        
        .location-form .modal-body {
          max-height: 70vh;
          overflow-y: auto;
        }
        
        .type-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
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
        
        .inhabitant-input {
          display: flex;
          gap: var(--space-2);
          margin-bottom: var(--space-2);
        }
        
        .inhabitant-input input {
          flex: 1;
        }
        
        .inhabitant-list {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-1);
        }
        
        .inhabitant-list .tag {
          display: flex;
          align-items: center;
          gap: var(--space-1);
          padding: var(--space-1) var(--space-2);
          background: var(--color-bg-input);
          border-radius: var(--radius-sm);
          font-size: var(--text-sm);
        }
        
        .inhabitant-list .tag button {
          background: none;
          border: none;
          color: var(--color-text-muted);
          cursor: pointer;
          font-size: var(--text-lg);
          line-height: 1;
        }
        
        .inhabitant-list .tag button:hover {
          color: var(--color-error);
        }
      `}</style>
    </div>
  );
}
