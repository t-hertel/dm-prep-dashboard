'use client';

import { useState, useCallback } from 'react';
import { Dices, X, Sparkles, Scroll, Users, Skull, Gem } from 'lucide-react';

interface RandomTablesProps {
  onClose?: () => void;
}

interface TableResult {
  roll: number;
  result: string;
}

// Random table data
const TABLES = {
  names: {
    title: 'Random Names',
    icon: Users,
    tables: [
      { name: 'Human Male', options: ['Aldric', 'Borin', 'Cedric', 'Dorian', 'Eldric', 'Finn', 'Gareth', 'Hector', 'Ivan', 'Jareth'] },
      { name: 'Human Female', options: ['Aeliana', 'Brynn', 'Celeste', 'Dahlia', 'Elara', 'Fiora', 'Gwendolyn', 'Helena', 'Isolde', 'Jaslyn'] },
      { name: 'Dwarven', options: ['Thorin', 'Dwalin', 'Balin', 'Gimli', 'Fundin', 'Nori', 'Ori', 'Dori', 'Bifur', 'Bofur'] },
      { name: 'Elven', options: ['Legolas', 'Thranduil', 'Galadriel', 'Arwen', 'Elrond', 'Celeborn', 'Haldir', 'Glorfindel', 'Erestor', 'Gildor'] },
    ]
  },
  treasures: {
    title: 'Random Treasures',
    icon: Gem,
    tables: [
      { 
        name: 'Common Items', 
        options: [
          '50 gp in assorted coins',
          'Silver ring worth 25 gp',
          'Potion of healing',
          'Scroll of minor spell',
          'Small gemstone worth 10 gp',
          'Antique dagger worth 15 gp',
          'Pearl worth 100 gp',
          'Small art object worth 25 gp',
          'Healer\'s kit',
          'Spell component pouch'
        ] 
      },
      { 
        name: 'Uncommon Items', 
        options: [
          '+1 weapon',
          'Potion of greater healing',
          'Bag of holding',
          'Cloak of protection',
          'Boots of elvenkind',
          'Ring of swimming',
          'Wand of magic missiles',
          'Amulet of proof against detection',
          'Gauntlets of ogre power',
          'Headband of intellect'
        ] 
      },
      { 
        name: 'Valuables', 
        options: [
          'Gold dragon statue (250 gp)',
          'Ancient crown (500 gp)',
          'Jeweled necklace (750 gp)',
          'Set of platinum cups (1000 gp)',
          'Enchanted painting (400 gp)',
          'Masterwork armor (300 gp)',
          'Rare spellbook (600 gp)',
          'Diamond worth 1000 gp',
          'Royal seal (800 gp)',
          'Ancient map to hidden treasure'
        ] 
      },
    ]
  },
  encounters: {
    title: 'Random Encounters',
    icon: Skull,
    tables: [
      { 
        name: 'Forest', 
        options: [
          '1d4 wolves hunting',
          'Band of 2d6 bandits',
          'Lone druid gathering herbs',
          '1d2 owlbears nesting',
          'Traveling merchant with guards',
          '2d6 goblins raiding',
          'Elven patrol (2d4 elves)',
          'Giant spider webs',
          'Abandoned camp',
          'Ancient shrine'
        ] 
      },
      { 
        name: 'Dungeon', 
        options: [
          '2d6 skeletons',
          '1d4 giant rats',
          'Dungeon patrol (1d6 guards)',
          'Trap! (DC 15 to spot)',
          '1d2 ochre jellies',
          'Treasure cache',
          'Prisoner in cell',
          'Secret passage',
          '1d4 shadows',
          'Animated armor'
        ] 
      },
      { 
        name: 'Urban', 
        options: [
          'Pickpocket attempt (DC 12 Perception)',
          'City guard patrol',
          'Merchant selling exotic goods',
          'Street performer',
          'Noble in carriage',
          'Beggar with information',
          'Thieves\' guild contact',
          'Rival adventuring party',
          'Public execution',
          'Festival parade'
        ] 
      },
    ]
  },
  quests: {
    title: 'Quest Hooks',
    icon: Scroll,
    tables: [
      { 
        name: 'Adventure Hooks', 
        options: [
          'Rescue kidnapped villagers',
          'Retrieve stolen artifact',
          'Escort merchant caravan',
          'Investigate haunted mansion',
          'Clear mine of monsters',
          'Find lost expedition',
          'Negotiate peace between factions',
          'Hunt dangerous beast',
          'Deliver urgent message',
          'Explore ancient ruin'
        ] 
      },
      { 
        name: 'Complications', 
        options: [
          'The client is lying',
          'A rival party interferes',
          'The target has moved',
          'Time is running out',
          'Enemy has hostages',
          'Traitor in the ranks',
          'Magic item is cursed',
          'Wrong person accused',
          'Bigger threat revealed',
          'Personal connection discovered'
        ] 
      },
    ]
  },
};

export default function RandomTables({ onClose }: RandomTablesProps) {
  const [activeCategory, setActiveCategory] = useState<keyof typeof TABLES>('names');
  const [results, setResults] = useState<Record<string, TableResult>>({});

  const rollOnTable = useCallback((tableName: string, options: string[]) => {
    const roll = Math.floor(Math.random() * options.length) + 1;
    const result = options[roll - 1];
    setResults(prev => ({
      ...prev,
      [tableName]: { roll, result }
    }));
  }, []);

  const rollAll = useCallback(() => {
    const category = TABLES[activeCategory];
    const newResults: Record<string, TableResult> = {};
    category.tables.forEach(table => {
      const roll = Math.floor(Math.random() * table.options.length) + 1;
      newResults[table.name] = { roll, result: table.options[roll - 1] };
    });
    setResults(newResults);
  }, [activeCategory]);

  const category = TABLES[activeCategory];
  const Icon = category.icon;

  return (
    <div className="random-tables">
      <div className="tables-header">
        <h3><Sparkles size={20} /> Random Tables</h3>
        {onClose && (
          <button className="btn btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        )}
      </div>

      <div className="tables-content">
        {/* Category Tabs */}
        <div className="category-tabs">
          {Object.entries(TABLES).map(([key, cat]) => {
            const CatIcon = cat.icon;
            return (
              <button
                key={key}
                className={`category-tab ${activeCategory === key ? 'active' : ''}`}
                onClick={() => {
                  setActiveCategory(key as keyof typeof TABLES);
                  setResults({});
                }}
              >
                <CatIcon size={16} />
                <span>{cat.title}</span>
              </button>
            );
          })}
        </div>

        {/* Roll All Button */}
        <button className="btn btn-primary roll-all-btn" onClick={rollAll}>
          <Dices size={16} /> Roll All {category.title}
        </button>

        {/* Tables */}
        <div className="tables-list">
          {category.tables.map(table => {
            const result = results[table.name];
            return (
              <div key={table.name} className="table-card">
                <div className="table-header">
                  <h4>{table.name}</h4>
                  <button 
                    className="btn btn-sm btn-ghost"
                    onClick={() => rollOnTable(table.name, table.options)}
                  >
                    <Dices size={14} /> Roll
                  </button>
                </div>
                
                {result ? (
                  <div className="table-result">
                    <span className="result-roll">Rolled {result.roll}</span>
                    <p className="result-text">{result.result}</p>
                  </div>
                ) : (
                  <p className="table-hint">Click Roll to generate</p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <style jsx>{`
        .random-tables {
          height: 100%;
          display: flex;
          flex-direction: column;
        }
        
        .tables-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: var(--space-4);
          border-bottom: 1px solid var(--color-border);
        }
        
        .tables-header h3 {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-size: var(--text-lg);
          font-weight: var(--font-weight-semibold);
        }
        
        .tables-content {
          flex: 1;
          overflow-y: auto;
          padding: var(--space-4);
        }
        
        .category-tabs {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-2);
          margin-bottom: var(--space-4);
        }
        
        .category-tab {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-2) var(--space-3);
          background: var(--color-bg-input);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          color: var(--color-text-secondary);
          font-size: var(--text-sm);
          cursor: pointer;
          transition: all var(--transition-fast);
        }
        
        .category-tab:hover {
          border-color: var(--color-primary);
          color: var(--color-text);
        }
        
        .category-tab.active {
          background: var(--color-primary);
          border-color: var(--color-primary);
          color: white;
        }
        
        .roll-all-btn {
          width: 100%;
          margin-bottom: var(--space-4);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-2);
        }
        
        .tables-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }
        
        .table-card {
          background: var(--color-bg-input);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: var(--space-4);
        }
        
        .table-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--space-3);
        }
        
        .table-header h4 {
          font-size: var(--text-sm);
          font-weight: var(--font-weight-semibold);
          color: var(--color-text-secondary);
          text-transform: uppercase;
        }
        
        .table-result {
          background: var(--color-bg-card);
          border-radius: var(--radius-md);
          padding: var(--space-3);
        }
        
        .result-roll {
          font-size: var(--text-xs);
          color: var(--color-primary);
          font-weight: var(--font-weight-semibold);
          text-transform: uppercase;
        }
        
        .result-text {
          margin-top: var(--space-1);
          font-size: var(--text-base);
          line-height: 1.5;
        }
        
        .table-hint {
          text-align: center;
          padding: var(--space-4);
          color: var(--color-text-muted);
          font-size: var(--text-sm);
          font-style: italic;
        }
      `}</style>
    </div>
  );
}
