// The plant catalogue. Rarity decides how often a plant shows up.
const PLANTS = [
  { type: 'sprout',     name: 'Sprout',        emoji: '🌱', rarity: 'common' },
  { type: 'clover',     name: 'Clover',        emoji: '🍀', rarity: 'common' },
  { type: 'tulip',      name: 'Tulip',         emoji: '🌷', rarity: 'common' },
  { type: 'potted',     name: 'Potted Fern',   emoji: '🪴', rarity: 'common' },
  { type: 'sunflower',  name: 'Sunflower',     emoji: '🌻', rarity: 'uncommon' },
  { type: 'cactus',     name: 'Cactus',        emoji: '🌵', rarity: 'uncommon' },
  { type: 'blossom',    name: 'Cherry Blossom',emoji: '🌸', rarity: 'uncommon' },
  { type: 'mushroom',   name: 'Toadstool',     emoji: '🍄', rarity: 'rare' },
  { type: 'lavender',   name: 'Lavender',      emoji: '🪻', rarity: 'rare' },
  { type: 'pine',       name: 'Evergreen',     emoji: '🌲', rarity: 'rare' },
  { type: 'lotus',      name: 'Moon Lotus',    emoji: '🪷', rarity: 'legendary' },
  { type: 'bonsai',     name: 'Golden Bonsai', emoji: '🎋', rarity: 'legendary' },
];

const BASE_WEIGHTS = { common: 60, uncommon: 25, rare: 12, legendary: 3 };

// Longer focus sessions shift the odds toward rarer plants.
function weightsFor(durationMin) {
  const boost = Math.min(Math.floor(durationMin / 25), 4); // 0..4
  return {
    common: Math.max(BASE_WEIGHTS.common - boost * 10, 20),
    uncommon: BASE_WEIGHTS.uncommon + boost * 3,
    rare: BASE_WEIGHTS.rare + boost * 5,
    legendary: BASE_WEIGHTS.legendary + boost * 2,
  };
}

function rollPlant(durationMin, rng = Math.random) {
  const w = weightsFor(durationMin);
  const pool = PLANTS.map((p) => ({ p, weight: w[p.rarity] / PLANTS.filter((x) => x.rarity === p.rarity).length }));
  const total = pool.reduce((s, x) => s + x.weight, 0);
  let r = rng() * total;
  for (const x of pool) { r -= x.weight; if (r <= 0) return x.p; }
  return pool[0].p;
}

module.exports = { PLANTS, rollPlant, weightsFor };
