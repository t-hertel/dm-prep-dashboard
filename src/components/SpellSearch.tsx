'use client';

import { useState, useEffect } from 'react';
import { fetchSpells, Spell, spellLevels, spellSchools } from '@/lib/srd-data';
import { Search, Sparkles, X, BookOpen, Clock, Zap } from 'lucide-react';

interface SpellSearchProps {
  onClose?: () => void;
  onSelect?: (spell: Spell) => void;
}

export default function SpellSearch({ onClose, onSelect }: SpellSearchProps) {
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState('');
  const [school, setSchool] = useState('');
  const [spells, setSpells] = useState<Spell[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedSpell, setSelectedSpell] = useState<Spell | null>(null);

  useEffect(() => {
    const search = async () => {
      setLoading(true);
      const results = await fetchSpells(query || undefined, level || undefined);
      let filtered = results;
      if (school) {
        filtered = results.filter(s => 
          s.school.toLowerCase().includes(school.toLowerCase())
        );
      }
      setSpells(filtered);
      setLoading(false);
    };

    const timeout = setTimeout(search, 300);
    return () => clearTimeout(timeout);
  }, [query, level, school]);

  const getLevelLabel = (level: string) => {
    if (level === '0') return 'Cantrip';
    if (level === '1') return '1st';
    if (level === '2') return '2nd';
    if (level === '3') return '3rd';
    return `${level}th`;
  };

  return (
    <div className="spell-search">
      {!selectedSpell ? (
        <>
          <div className="search-header">
            <h3><Sparkles size={20} /> Spell Search</h3>
            {onClose && (
              <button className="btn btn-icon" onClick={onClose}>
                <X size={18} />
              </button>
            )}
          </div>

          <div className="search-filters">
            <div className="search-field">
              <Search size={16} className="search-icon" />
              <input
                type="text"
                className="input"
                placeholder="Search spells..."
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
            </div>
            
            <select 
              className="input"
              value={level}
              onChange={e => setLevel(e.target.value)}
            >
              <option value="">Any Level</option>
              {spellLevels.map(l => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>
            
            <select 
              className="input"
              value={school}
              onChange={e => setSchool(e.target.value)}
            >
              <option value="">Any School</option>
              {spellSchools.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="spell-list">
            {loading ? (
              <div className="loading">Searching...</div>
            ) : spells.length === 0 ? (
              <div className="empty">No spells found</div>
            ) : (
              spells.map(spell => (
                <button
                  key={spell.slug}
                  className="spell-item"
                  onClick={() => onSelect ? onSelect(spell) : setSelectedSpell(spell)}
                >
                  <div className="spell-level">
                    {getLevelLabel(spell.level)}
                  </div>
                  <div className="spell-info">
                    <span className="spell-name">{spell.name}</span>
                    <span className="spell-meta">
                      {spell.school} • {spell.casting_time}
                    </span>
                  </div>
                  <div className="spell-details">
                    <span>{spell.range}</span>
                  </div>
                </button>
              ))
            )}
          </div>
        </>
      ) : (
        <div className="spell-detail">
          <div className="detail-header">
            <button className="btn btn-ghost" onClick={() => setSelectedSpell(null)}>
              ← Back
            </button>
            {onClose && (
              <button className="btn btn-icon" onClick={onClose}>
                <X size={18} />
              </button>
            )}
          </div>
          
          <div className="spell-card">
            <h2>{selectedSpell.name}</h2>
            <p className="spell-subtitle">
              {getLevelLabel(selectedSpell.level)}-level {selectedSpell.school.toLowerCase()}
              {selectedSpell.ritual && ' (ritual)'}
            </p>
            
            <div className="spell-stats">
              <div className="stat">
                <Clock size={14} />
                <span><strong>Casting Time:</strong> {selectedSpell.casting_time}</span>
              </div>
              <div className="stat">
                <Zap size={14} />
                <span><strong>Range:</strong> {selectedSpell.range}</span>
              </div>
              <div className="stat">
                <BookOpen size={14} />
                <span><strong>Components:</strong> {selectedSpell.components}{selectedSpell.material && ` (${selectedSpell.material})`}</span>
              </div>
              <div className="stat">
                <span><strong>Duration:</strong> {selectedSpell.concentration && 'Concentration, '}{selectedSpell.duration}</span>
              </div>
            </div>
            
            <div className="spell-description">
              <p>{selectedSpell.desc}</p>
              {selectedSpell.higher_level && (
                <div className="higher-levels">
                  <strong>At Higher Levels:</strong>
                  <p>{selectedSpell.higher_level}</p>
                </div>
              )}
            </div>
            
            {selectedSpell.dnd_class && (
              <div className="spell-classes">
                <strong>Classes:</strong> {selectedSpell.dnd_class}
              </div>
            )}
          </div>
        </div>
      )}

      <style jsx>{`
        .spell-search {
          height: 100%;
          display: flex;
          flex-direction: column;
        }
        
        .search-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: var(--space-4);
          border-bottom: 1px solid var(--color-border);
        }
        
        .search-header h3 {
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
        
        .spell-list {
          flex: 1;
          overflow-y: auto;
          padding: var(--space-2);
        }
        
        .spell-item {
          display: flex;
          align-items: center;
          gap: var(--space-3);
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
        
        .spell-item:hover {
          border-color: var(--color-primary);
        }
        
        .spell-level {
          width: 50px;
          font-size: var(--text-xs);
          font-weight: var(--font-weight-semibold);
          color: var(--color-primary);
          text-transform: uppercase;
        }
        
        .spell-info {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: var(--space-1);
        }
        
        .spell-name {
          font-weight: var(--font-weight-medium);
        }
        
        .spell-meta {
          font-size: var(--text-xs);
          color: var(--color-text-secondary);
        }
        
        .spell-details {
          font-size: var(--text-xs);
          color: var(--color-text-muted);
        }
        
        .loading, .empty {
          text-align: center;
          padding: var(--space-8);
          color: var(--color-text-secondary);
        }
        
        .spell-detail {
          flex: 1;
          overflow-y: auto;
        }
        
        .detail-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: var(--space-3);
          border-bottom: 1px solid var(--color-border);
          position: sticky;
          top: 0;
          background: var(--color-bg-card);
        }
        
        .spell-card {
          padding: var(--space-6);
        }
        
        .spell-card h2 {
          font-size: var(--text-2xl);
          font-weight: var(--font-weight-bold);
          color: var(--color-primary);
          margin-bottom: var(--space-1);
        }
        
        .spell-subtitle {
          font-size: var(--text-sm);
          color: var(--color-text-secondary);
          font-style: italic;
          margin-bottom: var(--space-4);
        }
        
        .spell-stats {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
          padding: var(--space-4);
          background: var(--color-bg-input);
          border-radius: var(--radius-lg);
          margin-bottom: var(--space-4);
        }
        
        .stat {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-size: var(--text-sm);
        }
        
        .stat svg {
          color: var(--color-text-muted);
        }
        
        .spell-description {
          line-height: 1.8;
          margin-bottom: var(--space-4);
        }
        
        .spell-description p {
          white-space: pre-wrap;
        }
        
        .higher-levels {
          margin-top: var(--space-4);
          padding: var(--space-3);
          background: var(--color-bg-elevated);
          border-left: 3px solid var(--color-primary);
          border-radius: var(--radius-sm);
        }
        
        .spell-classes {
          font-size: var(--text-sm);
          color: var(--color-text-secondary);
          padding-top: var(--space-4);
          border-top: 1px solid var(--color-border);
        }
      `}</style>
    </div>
  );
}
