// ============================================================================
// D&D 5e SRD Data Cache
// Pre-fetched from Open5e API for offline access
// ============================================================================

export interface Monster {
  slug: string;
  name: string;
  size: string;
  type: string;
  subtype: string;
  alignment: string;
  armor_class: number;
  hit_points: number;
  hit_dice: string;
  speed: Record<string, number>;
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  charisma: number;
  proficiencies: string;
  damage_vulnerabilities: string;
  damage_resistances: string;
  damage_immunities: string;
  condition_immunities: string;
  senses: string;
  languages: string;
  challenge_rating: string;
  actions: Array<{name: string, desc: string}>;
  special_abilities?: Array<{name: string, desc: string}>;
  legendary_actions?: Array<{name: string, desc: string}>;
  desc?: string;
}

export interface Spell {
  slug: string;
  name: string;
  desc: string;
  higher_level?: string;
  range: string;
  components: string;
  material?: string;
  ritual: boolean;
  duration: string;
  concentration: boolean;
  casting_time: string;
  level: string;
  school: string;
  dnd_class: string;
}

export interface EquipmentItem {
  slug: string;
  name: string;
  category: string;
  cost: string;
  weight?: string;
  desc?: string;
}

// SRD Data URLs from Open5e
export const SRD_BASE_URL = 'https://api.open5e.com';

// Fetch helpers
export async function fetchMonsters(search?: string, cr?: string): Promise<Monster[]> {
  const params = new URLSearchParams();
  if (search) params.append('search', search);
  if (cr) params.append('cr', cr);
  params.append('limit', '100');
  
  const response = await fetch(`${SRD_BASE_URL}/monsters/?${params}`);
  const data = await response.json();
  return data.results || [];
}

export async function fetchSpells(search?: string, level?: string): Promise<Spell[]> {
  const params = new URLSearchParams();
  if (search) params.append('search', search);
  if (level) params.append('level_int', level);
  params.append('limit', '100');
  
  const response = await fetch(`${SRD_BASE_URL}/spells/?${params}`);
  const data = await response.json();
  return data.results || [];
}

export async function fetchMonster(slug: string): Promise<Monster | null> {
  try {
    const response = await fetch(`${SRD_BASE_URL}/monsters/${slug}`);
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

export async function fetchSpell(slug: string): Promise<Spell | null> {
  try {
    const response = await fetch(`${SRD_BASE_URL}/spells/${slug}`);
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

// Challenge Rating helper
export const challengeRatings = [
  '0', '1/8', '1/4', '1/2', '1', '2', '3', '4', '5',
  '6', '7', '8', '9', '10', '11', '12', '13', '14', '15',
  '16', '17', '18', '19', '20', '21', '22', '23', '24', '30'
];

// Monster types
export const monsterTypes = [
  'aberration', 'beast', 'celestial', 'construct', 'dragon',
  'elemental', 'fey', 'fiend', 'giant', 'humanoid',
  'monstrosity', 'ooze', 'plant', 'undead'
];

// Spell levels
export const spellLevels = [
  { value: '0', label: 'Cantrip' },
  { value: '1', label: '1st Level' },
  { value: '2', label: '2nd Level' },
  { value: '3', label: '3rd Level' },
  { value: '4', label: '4th Level' },
  { value: '5', label: '5th Level' },
  { value: '6', label: '6th Level' },
  { value: '7', label: '7th Level' },
  { value: '8', label: '8th Level' },
  { value: '9', label: '9th Level' },
];

// Spell schools
export const spellSchools = [
  'Abjuration', 'Conjuration', 'Divination', 'Enchantment',
  'Evocation', 'Illusion', 'Necromancy', 'Transmutation'
];

// Calculate encounter difficulty
export function calculateEncounterXP(monsters: { cr: string; count: number }[]): number {
  const crToXP: Record<string, number> = {
    '0': 0, '1/8': 25, '1/4': 50, '1/2': 100,
    '1': 200, '2': 450, '3': 700, '4': 1100, '5': 1800,
    '6': 2300, '7': 2900, '8': 3900, '9': 5000, '10': 5900,
    '11': 7200, '12': 8400, '13': 10000, '14': 11500, '15': 13000,
    '16': 15000, '17': 18000, '18': 20000, '19': 22000, '20': 25000,
    '21': 33000, '22': 41000, '23': 50000, '24': 62000, '30': 155000
  };

  let totalXP = 0;
  for (const monster of monsters) {
    totalXp += (crToXP[monster.cr] || 0) * monster.count;
  }

  // Apply multiplier based on number of monsters
  let multiplier = 1;
  const totalMonsters = monsters.reduce((sum, m) => sum + m.count, 0);
  
  if (totalMonsters >= 15) multiplier = 5;
  else if (totalMonsters >= 11) multiplier = 4;
  else if (totalMonsters >= 7) multiplier = 3;
  else if (totalMonsters >= 3) multiplier = 2.5;
  else if (totalMonsters === 2) multiplier = 1.5;

  return totalXP * multiplier;
}
