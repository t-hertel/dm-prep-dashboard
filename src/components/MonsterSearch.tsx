'use client';

import { useState, useEffect } from 'react';
import { Monster, fetchMonsters, challengeRatings, monsterTypes } from '@/lib/srd-data';
import { Search, Plus, X, Skull } from 'lucide-react';

interface MonsterSearchProps {
  onAdd: (monster: Monster, count: number) => void;
  onClose: () => void;
}

export default function MonsterSearch({ onAdd, onClose }: MonsterSearchProps) {
  const [query, setQuery] = useState('');
  const [cr, setCr] = useState('');
  const [type, setType] = useState('');
  const [monsters, setMonsters] = useState<Monster[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedMonster, setSelectedMonster] = useState<Monster | null>(null);
  const [count, setCount] = useState(1);

  useEffect(() => {
    const search = async () => {
      setLoading(true);
      const results = await fetchMonsters(query || undefined, cr || undefined);
      setMonsters(results);
      setLoading(false);
    };

    const timeout = setTimeout(search, 300);
    return () => clearTimeout(timeout);
  }, [query, cr]);

  const handleAdd = () => {
    if (selectedMonster) {
      onAdd(selectedMonster, count);
      onClose();
    }
  };

  return (
    <div className="modal-overlay">
      <div className="monster-search-modal">
        <div className="modal-header">
          <h3><Skull size={20} /> Add Monster</h3>
          <button className="btn btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="search-filters">
          <div className="search-field">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              className="input"
              placeholder="Search monsters..."
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </div>
          
          <select 
            className="input"
            value={cr}
            onChange={e => setCr(e.target.value)}
          >
            <option value="">Any CR</option>
            {challengeRatings.map(cr => (
              <option key={cr} value={cr}>CR {cr}</option>
            ))}
          </select>
          
          <select 
            className="input"
            value={type}
            onChange={e => setType(e.target.value)}
          >
            <option value="">Any Type</option>
            {monsterTypes.map(t => (
              <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
            ))}
          </select>
        </div>

        <div className="monster-list">
          {loading ? (
            <div className="loading">Searching...</div>
          ) : monsters.length === 0 ? (
            <div className="empty">No monsters found</div>
          ) : (
            monsters.map(monster => (
              <button
                key={monster.slug}
                className={`monster-item ${selectedMonster?.slug === monster.slug ? 'selected' : ''}`}
                onClick={() => setSelectedMonster(monster)}
              >
                <div className="monster-info">
                  <span className="monster-name">{monster.name}</span>
                  <span className="monster-meta">
                    CR {monster.challenge_rating} • {monster.type}
                  </span>
                </div>
                <div className="monster-stats">
                  <span>HP {monster.hit_points}</span>
                  <span>AC {monster.armor_class}</span>
                </div>
              </button>
            ))
          )}
        </div>

        {selectedMonster && (
          <div className="monster-preview">
            <h4>{selectedMonster.name}</h4>
            <p className="monster-type">{selectedMonster.size} {selectedMonster.type}, {selectedMonster.alignment}</p>
            
            <div className="monster-quick-stats">
              <div className="stat"><strong>AC</strong> {selectedMonster.armor_class}</div>
              <div className="stat"><strong>HP</strong> {selectedMonster.hit_points} ({selectedMonster.hit_dice})</div>
              <div className="stat"><strong>CR</strong> {selectedMonster.challenge_rating}</div>
            </div>

            <div className="add-controls">
              <div className="count-control">
                <label>Quantity:</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={count}
                  onChange={e => setCount(parseInt(e.target.value) || 1)}
                  className="input"
                />
              </div>
              <button className="btn btn-primary" onClick={handleAdd}>
                <Plus size={16} /> Add {count} × {selectedMonster.name}
              </button>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 100;
          padding: var(--space-4);
        }
        
        .monster-search-modal {
          background: var(--color-bg-card);
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          width: 100%;
          max-width: 700px;
          max-height: 90vh;
          display: flex;
          flex-direction: column;
        }
        
        .modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: var(--space-4);
          border-bottom: 1px solid var(--color-border);
        }
        
        .modal-header h3 {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-size: var(--text-lg);
          font-weight: var(--font-weight-semibold);
        }
        
        .search-filters {
          display: flex;
          gap: var(--space-2);
          padding: var(--space-3);
          border-bottom: 1px solid var(--color-border);
        }
        
        .search-field {
          flex: 1;
          position: relative;
        }
        
        .search-icon {
          position: absolute;
          left: var(--space-3);
          top: 50%;
          transform: translateY(-50%);
          color: var(--color-text-muted);
        }
        
        .search-field input {
          padding-left: 2.5rem;
        }
        
        .monster-list {
          max-height: 300px;
          overflow-y: auto;
          padding: var(--space-2);
        }
        
        .monster-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: var(--space-3);
          background: var(--color-bg-input);
          border: 1px solid transparent;
          border-radius: var(--radius-md);
          margin-bottom: var(--space-2);
          cursor: pointer;
          transition: all var(--transition-fast);
          width: 100%;
          text-align: left;
        }
        
        .monster-item:hover {
          border-color: var(--color-primary);
        }
        
        .monster-item.selected {
          border-color: var(--color-primary);
          background: rgb(99 102 241 / 0.1);
        }
        
        .monster-info {
          display: flex;
          flex-direction: column;
          gap: var(--space-1);
        }
        
        .monster-name {
          font-weight: var(--font-weight-medium);
        }
        
        .monster-meta {
          font-size: var(--text-xs);
          color: var(--color-text-secondary);
          text-transform: capitalize;
        }
        
        .monster-stats {
          display: flex;
          gap: var(--space-3);
          font-size: var(--text-xs);
          color: var(--color-text-secondary);
        }
        
        .monster-preview {
          padding: var(--space-4);
          border-top: 1px solid var(--color-border);
          background: var(--color-bg-elevated);
        }
        
        .monster-preview h4 {
          font-size: var(--text-lg);
          font-weight: var(--font-weight-semibold);
          margin-bottom: var(--space-1);
        }
        
        .monster-type {
          font-size: var(--text-sm);
          color: var(--color-text-secondary);
          font-style: italic;
          margin-bottom: var(--space-3);
        }
        
        .monster-quick-stats {
          display: flex;
          gap: var(--space-4);
          margin-bottom: var(--space-4);
        }
        
        .monster-quick-stats .stat {
          font-size: var(--text-sm);
        }
        
        .monster-quick-stats .stat strong {
          color: var(--color-primary);
        }
        
        .add-controls {
          display: flex;
          gap: var(--space-3);
          align-items: flex-end;
        }
        
        .count-control {
          display: flex;
          flex-direction: column;
          gap: var(--space-1);
        }
        
        .count-control label {
          font-size: var(--text-xs);
          color: var(--color-text-secondary);
        }
        
        .count-control input {
          width: 80px;
        }
        
        .add-controls .btn {
          flex: 1;
        }
        
        .loading, .empty {
          text-align: center;
          padding: var(--space-8);
          color: var(--color-text-secondary);
        }
      `}</style>
    </div>
  );
}
