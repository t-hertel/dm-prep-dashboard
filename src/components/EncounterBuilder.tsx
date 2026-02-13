'use client';

import { useState } from 'react';
import { Encounter, calculateEncounterXP } from '@/lib/srd-data';
import { Monster } from '@/lib/srd-data';
import { Plus, X, Skull, Swords, Trash2 } from 'lucide-react';
import MonsterSearch from './MonsterSearch';

interface EncounterBuilderProps {
  initialEncounter?: Partial<Encounter>;
  onSave: (encounter: Omit<Encounter, 'id'>) => void;
  onCancel: () => void;
}

const difficulties = [
  { value: 'easy', label: 'Easy', color: '#22c55e' },
  { value: 'medium', label: 'Medium', color: '#3b82f6' },
  { value: 'hard', label: 'Hard', color: '#f59e0b' },
  { value: 'deadly', label: 'Deadly', color: '#ef4444' },
];

export default function EncounterBuilder({ initialEncounter, onSave, onCancel }: EncounterBuilderProps) {
  const [name, setName] = useState(initialEncounter?.name || '');
  const [description, setDescription] = useState(initialEncounter?.description || '');
  const [environment, setEnvironment] = useState(initialEncounter?.environment || '');
  const [difficulty, setDifficulty] = useState(initialEncounter?.difficulty || 'medium');
  const [monsters, setMonsters] = useState(initialEncounter?.monsters || []);
  const [tactics, setTactics] = useState(initialEncounter?.tactics || '');
  const [treasure, setTreasure] = useState(initialEncounter?.treasure || '');
  const [showMonsterSearch, setShowMonsterSearch] = useState(false);

  const xpEstimate = calculateEncounterXP(monsters.map(m => ({ cr: m.cr, count: m.count })));

  const handleAddMonster = (monster: Monster, count: number) => {
    setMonsters([...monsters, {
      slug: monster.slug,
      name: monster.name,
      cr: monster.challenge_rating,
      count
    }]);
  };

  const handleRemoveMonster = (index: number) => {
    setMonsters(monsters.filter((_, i) => i !== index));
  };

  const handleUpdateCount = (index: number, newCount: number) => {
    if (newCount < 1) return;
    setMonsters(monsters.map((m, i) => i === index ? { ...m, count: newCount } : m));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      sessionId: initialEncounter?.sessionId || 0,
      name,
      description,
      environment,
      difficulty: difficulty as any,
      monsters,
      tactics,
      treasure,
      xpEstimate,
      order: initialEncounter?.order || 0
    });
  };

  const selectedDifficulty = difficulties.find(d => d.value === difficulty);

  return (
    <div className="modal-overlay">
      <div className="encounter-modal">
        <form onSubmit={handleSubmit}>
          <div className="modal-header">
            <h3><Swords size={20} /> {initialEncounter?.name ? 'Edit' : 'New'} Encounter</h3>
            <button type="button" className="btn btn-icon" onClick={onCancel}>
              <X size={18} />
            </button>
          </div>

          <div className="modal-body">
            <div className="form-section">
              <div className="form-group">
                <label>Encounter Name *</label>
                <input
                  type="text"
                  className="input"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g., Goblin Ambush"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Environment</label>
                  <input
                    type="text"
                    className="input"
                    value={environment}
                    onChange={e => setEnvironment(e.target.value)}
                    placeholder="e.g., Forest, Dungeon"
                  />
                </div>

                <div className="form-group">
                  <label>Expected Difficulty</label>
                  <div className="difficulty-selector">
                    {difficulties.map(d => (
                      <button
                        key={d.value}
                        type="button"
                        className={`difficulty-btn ${difficulty === d.value ? 'active' : ''}`}
                        onClick={() => setDifficulty(d.value as any)}
                        style={{ '--diff-color': d.color } as any}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  className="input"
                  rows={2}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Brief description of the encounter..."
                />
              </div>
            </div>

            <div className="form-section">
              <div className="section-header">
                <h4><Skull size={16} /> Monsters</h4>
                <span className="xp-badge" style={{ 
                  color: selectedDifficulty?.color,
                  borderColor: selectedDifficulty?.color 
                }}>
                  ~{xpEstimate.toLocaleString()} XP
                </span>
              </div>

              {monsters.length === 0 ? (
                <div className="empty-monsters">
                  <p>No monsters added yet</p>
                </div>
              ) : (
                <div className="monsters-list">
                  {monsters.map((monster, index) => (
                    <div key={index} className="monster-row">
                      <div className="monster-info">
                        <span className="monster-name">{monster.name}</span>
                        <span className="monster-cr">CR {monster.cr}</span>
                      </div>
                      <div className="monster-controls">
                        <button
                          type="button"
                          className="btn btn-sm btn-icon"
                          onClick={() => handleUpdateCount(index, monster.count - 1)}
                        >
                          -
                        </button>
                        <span className="monster-count">{monster.count}</span>
                        <button
                          type="button"
                          className="btn btn-sm btn-icon"
                          onClick={() => handleUpdateCount(index, monster.count + 1)}
                        >
                          +
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-icon btn-danger"
                          onClick={() => handleRemoveMonster(index)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                className="btn btn-ghost add-monster-btn"
                onClick={() => setShowMonsterSearch(true)}
              >
                <Plus size={16} /> Add Monster
              </button>
            </div>

            <div className="form-section">
              <div className="form-group">
                <label>Tactics & Notes</label>
                <textarea
                  className="input"
                  rows={3}
                  value={tactics}
                  onChange={e => setTactics(e.target.value)}
                  placeholder="How do the enemies fight? Any special tactics?"
                />
              </div>

              <div className="form-group">
                <label>Treasure</label>
                <textarea
                  className="input"
                  rows={2}
                  value={treasure}
                  onChange={e => setTreasure(e.target.value)}
                  placeholder="Coins, items, rewards..."
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Encounter
            </button>
          </div>
        </form>
      </div>

      {showMonsterSearch && (
        <MonsterSearch
          onAdd={handleAddMonster}
          onClose={() => setShowMonsterSearch(false)}
        />
      )}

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
        
        .encounter-modal {
          background: var(--color-bg-card);
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          width: 100%;
          max-width: 600px;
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
        
        .modal-body {
          padding: var(--space-4);
          overflow-y: auto;
        }
        
        .form-section {
          margin-bottom: var(--space-6);
        }
        
        .form-section:last-child {
          margin-bottom: 0;
        }
        
        .section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--space-3);
        }
        
        .section-header h4 {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-size: var(--text-sm);
          font-weight: var(--font-weight-semibold);
          color: var(--color-text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        
        .xp-badge {
          padding: var(--space-1) var(--space-2);
          font-size: var(--text-xs);
          font-weight: var(--font-weight-medium);
          border: 1px solid;
          border-radius: var(--radius-sm);
        }
        
        .form-group {
          margin-bottom: var(--space-3);
        }
        
        .form-group label {
          display: block;
          font-size: var(--text-sm);
          font-weight: var(--font-weight-medium);
          margin-bottom: var(--space-1);
        }
        
        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: var(--space-3);
        }
        
        .difficulty-selector {
          display: flex;
          gap: var(--space-1);
        }
        
        .difficulty-btn {
          flex: 1;
          padding: var(--space-2);
          background: var(--color-bg-input);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          color: var(--color-text-secondary);
          font-size: var(--text-xs);
          font-weight: var(--font-weight-medium);
          cursor: pointer;
          transition: all var(--transition-fast);
        }
        
        .difficulty-btn:hover {
          border-color: var(--diff-color);
          color: var(--diff-color);
        }
        
        .difficulty-btn.active {
          background: var(--diff-color);
          border-color: var(--diff-color);
          color: white;
        }
        
        .empty-monsters {
          text-align: center;
          padding: var(--space-6);
          color: var(--color-text-secondary);
          background: var(--color-bg-input);
          border-radius: var(--radius-md);
          border: 2px dashed var(--color-border);
        }
        
        .monsters-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
          margin-bottom: var(--space-3);
        }
        
        .monster-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: var(--space-3);
          background: var(--color-bg-input);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
        }
        
        .monster-info {
          display: flex;
          flex-direction: column;
          gap: var(--space-1);
        }
        
        .monster-name {
          font-weight: var(--font-weight-medium);
        }
        
        .monster-cr {
          font-size: var(--text-xs);
          color: var(--color-text-secondary);
        }
        
        .monster-controls {
          display: flex;
          align-items: center;
          gap: var(--space-2);
        }
        
        .monster-count {
          min-width: 24px;
          text-align: center;
          font-weight: var(--font-weight-semibold);
        }
        
        .add-monster-btn {
          width: 100%;
          border-style: dashed;
        }
        
        .modal-footer {
          display: flex;
          gap: var(--space-3);
          justify-content: flex-end;
          padding: var(--space-4);
          border-top: 1px solid var(--color-border);
        }
      `}</style>
    </div>
  );
}
