'use client';

import { useState } from 'react';
import { Session, Encounter } from '@/lib/db';
import { Calendar, Target, FileText, CheckSquare, Plus, X, GripVertical } from 'lucide-react';

interface SessionPlannerProps {
  session: Session;
  encounters: Encounter[];
  onUpdateSession: (updates: Partial<Session>) => void;
  onAddEncounter: () => void;
  onEditEncounter: (encounter: Encounter) => void;
  onDeleteEncounter: (id: number) => void;
  onReorderEncounters: (encounters: Encounter[]) => void;
}

export default function SessionPlanner({
  session,
  encounters,
  onUpdateSession,
  onAddEncounter,
  onEditEncounter,
  onDeleteEncounter,
  onReorderEncounters
}: SessionPlannerProps) {
  const [newObjective, setNewObjective] = useState('');
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const handleAddObjective = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newObjective.trim()) return;
    onUpdateSession({
      objectives: [...session.objectives, newObjective.trim()]
    });
    setNewObjective('');
  };

  const handleRemoveObjective = (index: number) => {
    onUpdateSession({
      objectives: session.objectives.filter((_, i) => i !== index)
    });
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    
    const newEncounters = [...encounters];
    const dragged = newEncounters[draggedIndex];
    newEncounters.splice(draggedIndex, 1);
    newEncounters.splice(index, 0, dragged);
    
    // Update order property
    const reordered = newEncounters.map((enc, i) => ({ ...enc, order: i }));
    onReorderEncounters(reordered);
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const difficultyColors: Record<string, string> = {
    easy: '#22c55e',
    medium: '#3b82f6',
    hard: '#f59e0b',
    deadly: '#ef4444'
  };

  return (
    <div className="session-planner">
      {/* Session Header */}
      <div className="session-header">
        <div className="session-title-row">
          <input
            type="text"
            className="session-title-input"
            value={session.title}
            onChange={e => onUpdateSession({ title: e.target.value })}
            placeholder="Session Title"
          />
          <input
            type="date"
            className="session-date-input"
            value={session.date ? new Date(session.date).toISOString().split('T')[0] : ''}
            onChange={e => onUpdateSession({ date: e.target.value ? new Date(e.target.value) : undefined })}
          />
        </div>

        <textarea
          className="session-synopsis"
          value={session.synopsis || ''}
          onChange={e => onUpdateSession({ synopsis: e.target.value })}
          placeholder="Brief synopsis of what happens in this session..."
          rows={3}
        />
      </div>

      {/* Objectives */}
      <div className="planner-section">
        <h4><Target size={16} /> Objectives</h4>
        
        <form onSubmit={handleAddObjective} className="add-objective-form">
          <input
            type="text"
            className="input"
            value={newObjective}
            onChange={e => setNewObjective(e.target.value)}
            placeholder="Add an objective..."
          />
          <button type="submit" className="btn btn-primary">
            <Plus size={16} />
          </button>
        </form>

        <ul className="objectives-list">
          {session.objectives.map((objective, index) => (
            <li key={index} className="objective-item">
              <CheckSquare size={16} className="objective-icon" />
              <span>{objective}</span>
              <button
                className="btn btn-icon btn-sm"
                onClick={() => handleRemoveObjective(index)}
              >
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Encounters */}
      <div className="planner-section">
        <div className="section-header">
          <h4><FileText size={16} /> Encounters</h4>
          <button className="btn btn-sm btn-primary" onClick={onAddEncounter}>
            <Plus size={14} /> Add
          </button>
        </div>

        {encounters.length === 0 ? (
          <div className="empty-encounters">
            <p>No encounters planned yet</p>
            <button className="btn btn-ghost" onClick={onAddEncounter}>
              Create your first encounter
            </button>
          </div>
        ) : (
          <div className="encounters-timeline">
            {encounters.map((encounter, index) => (
              <div
                key={encounter.id}
                className="timeline-item"
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={e => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
              >
                <div className="timeline-marker" style={{ background: difficultyColors[encounter.difficulty] }} />
                <div className="timeline-content">
                  <div className="encounter-card" onClick={() => onEditEncounter(encounter)}>
                    <div className="encounter-drag-handle">
                      <GripVertical size={16} />
                    </div>
                    <div className="encounter-info">
                      <span className="encounter-name">{encounter.name}</span>
                      <span className="encounter-meta">
                        {encounter.environment && `${encounter.environment} • `}
                        {encounter.monsters.reduce((sum, m) => sum + m.count, 0)} creatures
                        {encounter.xpEstimate > 0 && ` • ${encounter.xpEstimate.toLocaleString()} XP`}
                      </span>
                    </div>
                    <div className="encounter-difficulty" style={{ color: difficultyColors[encounter.difficulty] }}>
                      {encounter.difficulty.charAt(0).toUpperCase() + encounter.difficulty.slice(1)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Session Notes */}
      <div className="planner-section">
        <h4><FileText size={16} /> DM Notes</h4>
        <textarea
          className="input"
          rows={6}
          value={session.notes || ''}
          onChange={e => onUpdateSession({ notes: e.target.value })}
          placeholder="Your private notes for this session..."
        />
      </div>

      <style jsx>{`
        .session-planner {
          padding: var(--space-6);
        }
        
        .session-header {
          margin-bottom: var(--space-6);
        }
        
        .session-title-row {
          display: flex;
          gap: var(--space-3);
          margin-bottom: var(--space-3);
        }
        
        .session-title-input {
          flex: 1;
          font-size: var(--text-xl);
          font-weight: var(--font-weight-bold);
          background: transparent;
          border: 1px solid transparent;
          border-radius: var(--radius-md);
          padding: var(--space-2) var(--space-3);
          color: var(--color-text);
        }
        
        .session-title-input:focus {
          outline: none;
          border-color: var(--color-border-focus);
          background: var(--color-bg-input);
        }
        
        .session-date-input {
          width: 150px;
          background: var(--color-bg-input);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          padding: var(--space-2) var(--space-3);
          color: var(--color-text);
        }
        
        .session-synopsis {
          width: 100%;
          background: var(--color-bg-input);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          padding: var(--space-3);
          color: var(--color-text);
          resize: vertical;
        }
        
        .session-synopsis:focus {
          outline: none;
          border-color: var(--color-border-focus);
        }
        
        .planner-section {
          margin-bottom: var(--space-6);
        }
        
        .planner-section h4 {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-size: var(--text-sm);
          font-weight: var(--font-weight-semibold);
          color: var(--color-text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: var(--space-3);
        }
        
        .section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--space-3);
        }
        
        .add-objective-form {
          display: flex;
          gap: var(--space-2);
          margin-bottom: var(--space-3);
        }
        
        .add-objective-form input {
          flex: 1;
        }
        
        .objectives-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
        }
        
        .objective-item {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-2) var(--space-3);
          background: var(--color-bg-input);
          border-radius: var(--radius-md);
          font-size: var(--text-sm);
        }
        
        .objective-item span {
          flex: 1;
        }
        
        .objective-icon {
          color: var(--color-primary);
        }
        
        .empty-encounters {
          text-align: center;
          padding: var(--space-8);
          background: var(--color-bg-input);
          border: 2px dashed var(--color-border);
          border-radius: var(--radius-lg);
          color: var(--color-text-secondary);
        }
        
        .empty-encounters p {
          margin-bottom: var(--space-3);
        }
        
        .encounters-timeline {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }
        
        .timeline-item {
          display: flex;
          align-items: stretch;
          gap: var(--space-3);
        }
        
        .timeline-marker {
          width: 4px;
          border-radius: var(--radius-sm);
          flex-shrink: 0;
        }
        
        .timeline-content {
          flex: 1;
        }
        
        .encounter-card {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-3);
          background: var(--color-bg-input);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: all var(--transition-fast);
        }
        
        .encounter-card:hover {
          border-color: var(--color-primary);
        }
        
        .encounter-drag-handle {
          color: var(--color-text-muted);
          cursor: grab;
        }
        
        .encounter-drag-handle:active {
          cursor: grabbing;
        }
        
        .encounter-info {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: var(--space-1);
        }
        
        .encounter-name {
          font-weight: var(--font-weight-medium);
        }
        
        .encounter-meta {
          font-size: var(--text-xs);
          color: var(--color-text-secondary);
        }
        
        .encounter-difficulty {
          font-size: var(--text-xs);
          font-weight: var(--font-weight-semibold);
          text-transform: uppercase;
        }
      `}</style>
    </div>
  );
}
