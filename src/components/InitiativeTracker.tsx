'use client';

import { useState, useEffect } from 'react';
import { Swords, X, Plus, Trash2, Play, RotateCcw, User, Skull } from 'lucide-react';

interface Combatant {
  id: string;
  name: string;
  initiative: number;
  maxHp: number;
  currentHp: number;
  ac?: number;
  type: 'player' | 'enemy' | 'npc';
  active: boolean;
}

interface InitiativeTrackerProps {
  onClose?: () => void;
}

export default function InitiativeTracker({ onClose }: InitiativeTrackerProps) {
  const [combatants, setCombatants] = useState<Combatant[]>([]);
  const [round, setRound] = useState(1);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  
  // Form state
  const [newName, setNewName] = useState('');
  const [newInitiative, setNewInitiative] = useState('');
  const [newMaxHp, setNewMaxHp] = useState('');
  const [newAc, setNewAc] = useState('');
  const [newType, setNewType] = useState<'player' | 'enemy' | 'npc'>('enemy');

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('initiative-tracker');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setCombatants(parsed.combatants || []);
        setRound(parsed.round || 1);
        setActiveIndex(parsed.activeIndex || 0);
      } catch {}
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('initiative-tracker', JSON.stringify({ combatants, round, activeIndex }));
  }, [combatants, round, activeIndex]);

  const addCombatant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const combatant: Combatant = {
      id: Date.now().toString(),
      name: newName.trim(),
      initiative: parseInt(newInitiative) || 0,
      maxHp: parseInt(newMaxHp) || 1,
      currentHp: parseInt(newMaxHp) || 1,
      ac: newAc ? parseInt(newAc) : undefined,
      type: newType,
      active: false
    };

    const newCombatants = [...combatants, combatant].sort((a, b) => b.initiative - a.initiative);
    setCombatants(newCombatants);
    
    // Reset form
    setNewName('');
    setNewInitiative('');
    setNewMaxHp('');
    setNewAc('');
  };

  const removeCombatant = (id: string) => {
    const index = combatants.findIndex(c => c.id === id);
    const newCombatants = combatants.filter(c => c.id !== id);
    
    if (index <= activeIndex && activeIndex > 0) {
      setActiveIndex(activeIndex - 1);
    }
    
    setCombatants(newCombatants);
  };

  const updateHp = (id: string, delta: number) => {
    setCombatants(prev => prev.map(c => {
      if (c.id === id) {
        return { ...c, currentHp: Math.max(0, Math.min(c.maxHp, c.currentHp + delta)) };
      }
      return c;
    }));
  };

  const nextTurn = () => {
    if (combatants.length === 0) return;
    
    const nextIndex = (activeIndex + 1) % combatants.length;
    if (nextIndex === 0) {
      setRound(r => r + 1);
    }
    setActiveIndex(nextIndex);
    setIsRunning(true);
  };

  const resetCombat = () => {
    if (confirm('Reset initiative tracker?')) {
      setCombatants([]);
      setRound(1);
      setActiveIndex(0);
      setIsRunning(false);
    }
  };

  const getHpColor = (current: number, max: number) => {
    const ratio = current / max;
    if (ratio > 0.5) return '#22c55e';
    if (ratio > 0.25) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div className="initiative-tracker">
      <div className="tracker-header">
        <h3><Swords size={20} /> Initiative</h3>
        {onClose && (
          <button className="btn btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        )}
      </div>

      <div className="tracker-content">
        {/* Round Counter */}
        <div className="round-counter">
          <span className="round-label">Round</span>
          <span className="round-number">{round}</span>
        </div>

        {/* Combat Controls */}
        <div className="combat-controls">
          <button className="btn btn-primary next-btn" onClick={nextTurn} disabled={combatants.length === 0}>
            <Play size={16} /> Next Turn
          </button>
          <button className="btn btn-ghost" onClick={resetCombat}>
            <RotateCcw size={16} /> Reset
          </button>
        </div>

        {/* Combatant List */}
        <div className="combatant-list">
          {combatants.length === 0 ? (
            <p className="empty-message">Add combatants to start tracking</p>
          ) : (
            combatants.map((combatant, index) => (
              <div 
                key={combatant.id} 
                className={`combatant ${index === activeIndex && isRunning ? 'active' : ''} ${combatant.type}`}
              >
                <div className="combatant-header">
                  <div className="combatant-icon">
                    {combatant.type === 'player' ? <User size={16} /> : combatant.type === 'enemy' ? <Skull size={16} /> : <User size={16} />}
                  </div>
                  <div className="combatant-name">
                    <span>{combatant.name}</span>
                    {combatant.ac && <span className="combatant-ac">AC {combatant.ac}</span>}
                  </div>
                  <div className="combatant-initiative">
                    <span>Init</span>
                    <strong>{combatant.initiative}</strong>
                  </div>
                </div>
                
                <div className="hp-bar">
                  <div 
                    className="hp-fill"
                    style={{ 
                      width: `${(combatant.currentHp / combatant.maxHp) * 100}%`,
                      backgroundColor: getHpColor(combatant.currentHp, combatant.maxHp)
                    }}
                  />
                </div>
                
                <div className="combatant-controls">
                  <div className="hp-display">
                    <span className="current-hp" style={{ color: getHpColor(combatant.currentHp, combatant.maxHp) }}>
                      {combatant.currentHp}
                    </span>
                    <span className="max-hp">/ {combatant.maxHp} HP</span>
                  </div>
                  
                  <div className="hp-buttons">
                    <button className="btn btn-sm" onClick={() => updateHp(combatant.id, -1)}>-1</button>
                    <button className="btn btn-sm" onClick={() => updateHp(combatant.id, 1)}>+1</button>
                    <button className="btn btn-sm" onClick={() => updateHp(combatant.id, -5)}>-5</button>
                    <button className="btn btn-sm" onClick={() => updateHp(combatant.id, 5)}>+5</button>
                  </div>
                  
                  <button className="btn btn-icon btn-sm remove-btn" onClick={() => removeCombatant(combatant.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Add Combatant Form */}
        <form className="add-combatant-form" onSubmit={addCombatant}>
          <h4>Add Combatant</h4>
          
          <div className="form-row">
            <input
              type="text"
              className="input"
              placeholder="Name"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              required
            />
            <input
              type="number"
              className="input"
              placeholder="Init"
              value={newInitiative}
              onChange={e => setNewInitiative(e.target.value)}
              required
            />
          </div>
          
          <div className="form-row">
            <input
              type="number"
              className="input"
              placeholder="Max HP"
              value={newMaxHp}
              onChange={e => setNewMaxHp(e.target.value)}
              required
            />
            <input
              type="number"
              className="input"
              placeholder="AC"
              value={newAc}
              onChange={e => setNewAc(e.target.value)}
            />
          </div>
          
          <div className="form-row">
            <select
              className="input"
              value={newType}
              onChange={e => setNewType(e.target.value as any)}
            >
              <option value="player">Player</option>
              <option value="enemy">Enemy</option>
              <option value="npc">NPC</option>
            </select>
            <button type="submit" className="btn btn-primary">
              <Plus size={16} /> Add
            </button>
          </div>
        </form>
      </div>

      <style jsx>{`
        .initiative-tracker {
          height: 100%;
          display: flex;
          flex-direction: column;
        }
        
        .tracker-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: var(--space-4);
          border-bottom: 1px solid var(--color-border);
        }
        
        .tracker-header h3 {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-size: var(--text-lg);
          font-weight: var(--font-weight-semibold);
        }
        
        .tracker-content {
          flex: 1;
          overflow-y: auto;
          padding: var(--space-4);
        }
        
        .round-counter {
          text-align: center;
          margin-bottom: var(--space-4);
        }
        
        .round-label {
          display: block;
          font-size: var(--text-xs);
          text-transform: uppercase;
          color: var(--color-text-secondary);
          letter-spacing: 0.1em;
        }
        
        .round-number {
          font-size: var(--text-4xl);
          font-weight: var(--font-weight-bold);
          color: var(--color-primary);
          line-height: 1;
        }
        
        .combat-controls {
          display: flex;
          gap: var(--space-2);
          margin-bottom: var(--space-4);
        }
        
        .next-btn {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-2);
        }
        
        .combatant-list {
          margin-bottom: var(--space-4);
        }
        
        .empty-message {
          text-align: center;
          padding: var(--space-6);
          color: var(--color-text-secondary);
          font-size: var(--text-sm);
        }
        
        .combatant {
          background: var(--color-bg-input);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: var(--space-3);
          margin-bottom: var(--space-2);
          transition: all var(--transition-fast);
        }
        
        .combatant.active {
          border-color: var(--color-primary);
          box-shadow: 0 0 0 2px rgb(99 102 241 / 0.3);
        }
        
        .combatant.enemy {
          border-left: 3px solid var(--color-error);
        }
        
        .combatant.player {
          border-left: 3px solid var(--color-success);
        }
        
        .combatant.npc {
          border-left: 3px solid var(--color-warning);
        }
        
        .combatant-header {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          margin-bottom: var(--space-2);
        }
        
        .combatant-icon {
          width: 28px;
          height: 28px;
          background: var(--color-bg-elevated);
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--color-text-secondary);
        }
        
        .combatant-name {
          flex: 1;
          display: flex;
          flex-direction: column;
        }
        
        .combatant-name span:first-child {
          font-weight: var(--font-weight-medium);
        }
        
        .combatant-ac {
          font-size: var(--text-xs);
          color: var(--color-text-secondary);
        }
        
        .combatant-initiative {
          text-align: right;
        }
        
        .combatant-initiative span {
          display: block;
          font-size: var(--text-xs);
          color: var(--color-text-secondary);
        }
        
        .combatant-initiative strong {
          font-size: var(--text-lg);
          color: var(--color-primary);
        }
        
        .hp-bar {
          height: 6px;
          background: var(--color-bg-elevated);
          border-radius: var(--radius-sm);
          overflow: hidden;
          margin-bottom: var(--space-2);
        }
        
        .hp-fill {
          height: 100%;
          transition: all var(--transition-base);
        }
        
        .combatant-controls {
          display: flex;
          align-items: center;
          gap: var(--space-2);
        }
        
        .hp-display {
          display: flex;
          align-items: baseline;
          gap: var(--space-1);
          min-width: 80px;
        }
        
        .current-hp {
          font-size: var(--text-lg);
          font-weight: var(--font-weight-bold);
        }
        
        .max-hp {
          font-size: var(--text-xs);
          color: var(--color-text-secondary);
        }
        
        .hp-buttons {
          display: flex;
          gap: var(--space-1);
          flex: 1;
        }
        
        .hp-buttons .btn {
          padding: var(--space-1) var(--space-2);
          font-size: var(--text-xs);
          min-width: 32px;
        }
        
        .remove-btn {
          color: var(--color-text-muted);
        }
        
        .remove-btn:hover {
          color: var(--color-error);
        }
        
        .add-combatant-form {
          background: var(--color-bg-input);
          border-radius: var(--radius-lg);
          padding: var(--space-4);
        }
        
        .add-combatant-form h4 {
          font-size: var(--text-sm);
          font-weight: var(--font-weight-semibold);
          color: var(--color-text-secondary);
          text-transform: uppercase;
          margin-bottom: var(--space-3);
        }
        
        .form-row {
          display: flex;
          gap: var(--space-2);
          margin-bottom: var(--space-2);
        }
        
        .form-row .input {
          flex: 1;
        }
      `}</style>
    </div>
  );
}
