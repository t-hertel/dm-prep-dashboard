'use client';

import { useState, useEffect, useCallback } from 'react';
import { Dices, X, Trash2, Copy, History } from 'lucide-react';

interface RollResult {
  id: string;
  timestamp: Date;
  formula: string;
  results: number[];
  total: number;
  modifier: number;
  label?: string;
}

interface DiceRollerProps {
  onClose?: () => void;
}

const PRESET_ROLLS = [
  { name: 'd20', formula: '1d20', label: 'd20' },
  { name: 'd20 Adv', formula: '2d20kh1', label: 'Advantage' },
  { name: 'd20 Dis', formula: '2d20kl1', label: 'Disadvantage' },
  { name: 'd4', formula: '1d4', label: 'd4' },
  { name: 'd6', formula: '1d6', label: 'd6' },
  { name: 'd8', formula: '1d8', label: 'd8' },
  { name: 'd10', formula: '1d10', label: 'd10' },
  { name: 'd12', formula: '1d12', label: 'd12' },
  { name: 'd100', formula: '1d100', label: 'd100' },
];

export default function DiceRoller({ onClose }: DiceRollerProps) {
  const [formula, setFormula] = useState('1d20');
  const [label, setLabel] = useState('');
  const [history, setHistory] = useState<RollResult[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  // Load history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('dice-roll-history');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setHistory(parsed.map((r: any) => ({ ...r, timestamp: new Date(r.timestamp) })));
      } catch {}
    }
  }, []);

  // Save history
  useEffect(() => {
    localStorage.setItem('dice-roll-history', JSON.stringify(history.slice(0, 50)));
  }, [history]);

  const parseFormula = (formula: string) => {
    // Format: XdY+Z or XdY-Z or XdYkh1 (keep highest) or XdYkl1 (keep lowest)
    const match = formula.toLowerCase().replace(/\s/g, '').match(/^(\d+)?d(\d+)(kh\d+|kl\d+)?([+-]\d+)?$/);
    if (!match) return null;
    
    const count = parseInt(match[1] || '1');
    const sides = parseInt(match[2]);
    const keep = match[3];
    const modifier = parseInt(match[4] || '0');
    
    return { count, sides, keep, modifier };
  };

  const roll = useCallback((customFormula?: string, customLabel?: string) => {
    const formulaToUse = customFormula || formula;
    const parsed = parseFormula(formulaToUse);
    
    if (!parsed) {
      alert('Invalid formula. Use format: 2d6+3 or 2d20kh1');
      return;
    }

    const { count, sides, keep, modifier } = parsed;
    
    // Roll dice
    const results: number[] = [];
    for (let i = 0; i < count; i++) {
      results.push(Math.floor(Math.random() * sides) + 1);
    }
    
    // Apply keep modifiers
    let finalResults = [...results];
    if (keep) {
      const keepCount = parseInt(keep.replace(/\D/g, ''));
      const sorted = [...results].sort((a, b) => b - a);
      if (keep.startsWith('kh')) {
        finalResults = sorted.slice(0, keepCount);
      } else if (keep.startsWith('kl')) {
        finalResults = sorted.slice(-keepCount);
      }
    }
    
    const total = finalResults.reduce((sum, r) => sum + r, 0) + modifier;
    
    const result: RollResult = {
      id: Date.now().toString(),
      timestamp: new Date(),
      formula: formulaToUse,
      results,
      total,
      modifier,
      label: customLabel || label || undefined
    };
    
    setHistory(prev => [result, ...prev].slice(0, 50));
    return result;
  }, [formula, label]);

  const clearHistory = () => {
    if (confirm('Clear roll history?')) {
      setHistory([]);
    }
  };

  const copyTotal = (total: number) => {
    navigator.clipboard.writeText(total.toString());
  };

  const latestRoll = history[0];

  return (
    <div className="dice-roller">
      <div className="roller-header">
        <h3><Dices size={20} /> Dice Roller</h3>
        {onClose && (
          <button className="btn btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        )}
      </div>

      <div className="roller-content">
        {/* Latest Result Display */}
        {latestRoll && (
          <div className="result-display">
            <div className="result-main">
              <span className="result-total">{latestRoll.total}</span>
              {latestRoll.label && <span className="result-label">{latestRoll.label}</span>}
            </div>
            <div className="result-details">
              <span>{latestRoll.formula}</span>
              <span className="result-breakdown">
                [{latestRoll.results.join(', ')}]{latestRoll.modifier !== 0 && `${latestRoll.modifier > 0 ? '+' : ''}${latestRoll.modifier}`}
              </span>
            </div>
            <button className="btn btn-sm btn-ghost copy-btn" onClick={() => copyTotal(latestRoll.total)}>
              <Copy size={14} /> Copy
            </button>
          </div>
        )}

        {/* Preset Buttons */}
        <div className="preset-grid">
          {PRESET_ROLLS.map(preset => (
            <button
              key={preset.name}
              className="preset-btn"
              onClick={() => roll(preset.formula, preset.label)}
            >
              {preset.name}
            </button>
          ))}
        </div>

        {/* Custom Formula */}
        <div className="custom-roll">
          <div className="formula-row">
            <input
              type="text"
              className="input"
              value={formula}
              onChange={e => setFormula(e.target.value)}
              placeholder="e.g., 2d6+3"
            />
            <input
              type="text"
              className="input"
              value={label}
              onChange={e => setLabel(e.target.value)}
              placeholder="Label (optional)"
            />
          </div>
          <button className="btn btn-primary roll-btn" onClick={() => roll()}>
            <Dices size={18} /> Roll
          </button>
        </div>

        {/* History Toggle */}
        <button 
          className="btn btn-ghost history-toggle"
          onClick={() => setShowHistory(!showHistory)}
        >
          <History size={16} /> 
          {showHistory ? 'Hide' : 'Show'} History ({history.length})
        </button>

        {/* Roll History */}
        {showHistory && (
          <div className="roll-history">
            <div className="history-header">
              <span>Recent Rolls</span>
              <button className="btn btn-sm btn-ghost" onClick={clearHistory}>
                <Trash2 size={14} /> Clear
              </button>
            </div>
            {history.length === 0 ? (
              <p className="no-history">No rolls yet</p>
            ) : (
              history.map(roll => (
                <div key={roll.id} className="history-item">
                  <div className="history-main">
                    <span className="history-total">{roll.total}</span>
                    {roll.label && <span className="history-label">{roll.label}</span>}
                  </div>
                  <div className="history-meta">
                    <span>{roll.formula}</span>
                    <span>[{roll.results.join(', ')}]</span>
                    <span className="history-time">
                      {roll.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      <style jsx>{`
        .dice-roller {
          height: 100%;
          display: flex;
          flex-direction: column;
        }
        
        .roller-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: var(--space-4);
          border-bottom: 1px solid var(--color-border);
        }
        
        .roller-header h3 {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-size: var(--text-lg);
          font-weight: var(--font-weight-semibold);
        }
        
        .roller-content {
          flex: 1;
          overflow-y: auto;
          padding: var(--space-4);
        }
        
        .result-display {
          text-align: center;
          padding: var(--space-6);
          background: linear-gradient(135deg, var(--color-bg-elevated), var(--color-bg-input));
          border-radius: var(--radius-lg);
          margin-bottom: var(--space-4);
          position: relative;
        }
        
        .result-main {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-2);
        }
        
        .result-total {
          font-size: var(--text-4xl);
          font-weight: var(--font-weight-bold);
          color: var(--color-primary);
          line-height: 1;
        }
        
        .result-label {
          font-size: var(--text-sm);
          color: var(--color-text-secondary);
        }
        
        .result-details {
          margin-top: var(--space-3);
          font-size: var(--text-sm);
          color: var(--color-text-secondary);
          display: flex;
          flex-direction: column;
          gap: var(--space-1);
        }
        
        .result-breakdown {
          font-family: var(--font-mono);
          color: var(--color-text-muted);
        }
        
        .copy-btn {
          position: absolute;
          top: var(--space-2);
          right: var(--space-2);
        }
        
        .preset-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: var(--space-2);
          margin-bottom: var(--space-4);
        }
        
        .preset-btn {
          padding: var(--space-3);
          background: var(--color-bg-input);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          color: var(--color-text);
          font-size: var(--text-sm);
          font-weight: var(--font-weight-medium);
          cursor: pointer;
          transition: all var(--transition-fast);
        }
        
        .preset-btn:hover {
          background: var(--color-primary);
          border-color: var(--color-primary);
          color: white;
        }
        
        .custom-roll {
          margin-bottom: var(--space-4);
        }
        
        .formula-row {
          display: flex;
          gap: var(--space-2);
          margin-bottom: var(--space-2);
        }
        
        .formula-row input:first-child {
          width: 100px;
        }
        
        .roll-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-2);
        }
        
        .history-toggle {
          width: 100%;
          margin-bottom: var(--space-4);
        }
        
        .roll-history {
          background: var(--color-bg-input);
          border-radius: var(--radius-lg);
          padding: var(--space-3);
        }
        
        .history-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-3);
          font-size: var(--text-sm);
          font-weight: var(--font-weight-semibold);
          color: var(--color-text-secondary);
        }
        
        .no-history {
          text-align: center;
          padding: var(--space-4);
          color: var(--color-text-muted);
          font-size: var(--text-sm);
        }
        
        .history-item {
          display: flex;
          flex-direction: column;
          gap: var(--space-1);
          padding: var(--space-2);
          background: var(--color-bg-card);
          border-radius: var(--radius-md);
          margin-bottom: var(--space-2);
        }
        
        .history-item:last-child {
          margin-bottom: 0;
        }
        
        .history-main {
          display: flex;
          align-items: center;
          gap: var(--space-2);
        }
        
        .history-total {
          font-size: var(--text-lg);
          font-weight: var(--font-weight-bold);
          color: var(--color-primary);
        }
        
        .history-label {
          font-size: var(--text-xs);
          color: var(--color-text-secondary);
          background: var(--color-bg-input);
          padding: 2px 6px;
          border-radius: var(--radius-sm);
        }
        
        .history-meta {
          display: flex;
          gap: var(--space-2);
          font-size: var(--text-xs);
          color: var(--color-text-muted);
        }
        
        .history-time {
          margin-left: auto;
        }
      `}</style>
    </div>
  );
}
