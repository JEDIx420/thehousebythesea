import { navigation } from "./navigation";
export const FISH = {
  sardine: {
    name: "Silver sardine",
    price: 18,
    description: "A little flash of silver from the sheltered bay.",
  },
  bream: {
    name: "Sunlit bream",
    price: 32,
    description: "Golden fins, and a good supper for someone in town.",
  },
} as const;

export const FIRST_DELIVERY = {
  id: "havenport-saltglass-parcel",
  issuerId: "harbourmaster",
  recipientId: "saltglass-fisher",
  reward: 120,
  title: "A parcel across the water",
} as const;

export const HOME_FUND_TARGET = 500;
export const ISLANDS = [
  { id: "havenport", name: "Havenport", x: 0, z: 0, playable: true },
  {
    id: "saltglass-bay",
    name: "Saltglass Bay",
    x: 0,
    z: navigation("saltglass-bay").offsetZ,
    playable: true,
  },
  { id: "willowmere", name: "Willowmere", playable: false },
  { id: "bellport", name: "Bellport", playable: false },
  { id: "orchard-point", name: "Orchard Point", playable: false },
  { id: "bracken-island", name: "Bracken Island", playable: false },
  { id: "gullwatch", name: "Gullwatch", playable: false },
  { id: "tideglass-reef", name: "Tideglass Reef", playable: false },
  { id: "ashen-springs", name: "Ashen Springs", playable: false },
  { id: "lantern-key", name: "Lantern Key", playable: false },
  { id: "observatory-isle", name: "Observatory Isle", playable: false },
  { id: "far-beacon", name: "Far Beacon", playable: false },
] as const;

/** Optional work stays separate from the First Voyage parcel and normal fish sales. */
export const ERRANDS = {
  beacon: { title: "A light for the evening", reward: 45, island: "havenport" },
  tideNotes: {
    title: "Nessa’s tide notebook",
    reward: 60,
    island: "saltglass-bay",
  },
  marketOrder: {
    title: "Two fish for the supper table",
    reward: 60,
    island: "havenport",
  },
} as const;
export type ErrandId = keyof typeof ERRANDS;
export const SCENIC_SITES = {
  "rose-garden": {
    name: "The neighbours’ rose garden",
    island: "havenport",
    x: -84,
    z: 67,
    description:
      "Climbing roses lean over the low fence. A hand-painted note offers cuttings in spring; you make a mental promise to ask, rather than help yourself.",
  },
  "driftwood-beach": {
    name: "The driftwood beach",
    island: "havenport",
    x: -43,
    z: 92,
    description:
      "The south beach is quiet enough to hear the pebbles settle. Sun-smoothed wood rests above the tide; you leave it for the next person to find.",
  },
  beacon: {
    name: "The lighthouse meadow",
    island: "havenport",
    x: -42,
    z: -84,
    description:
      "Beyond the last roof, the wind lifts the grass in silver waves. The harbour feels small enough to hold in your hand.",
  },
  garden: {
    name: "Garden street",
    island: "havenport",
    x: -44,
    z: 10,
    description:
      "Someone has watered the pots and left a chair in the shade. A town is made from small acts repeated kindly.",
  },
  "quiet-shore": {
    name: "The quiet shore",
    island: "havenport",
    x: 20,
    z: -74,
    description:
      "The tide leaves a clean line on the sand. Rowan can imagine a window here, but for now a bench is enough.",
  },
  "tide-pools": {
    name: "The tide pools",
    island: "saltglass-bay",
    x: 22,
    z: -302,
    description:
      "Tiny pools keep their own piece of sky. You note the waterline without taking anything from the rocks.",
  },
  "shell-arch": {
    name: "The shell cliffs",
    island: "saltglass-bay",
    x: -2,
    z: -393,
    description:
      "Under the arch, the sea sounds like a room with its door open. The high-water mark runs pale along the stone.",
  },
  "quiet-cove": {
    name: "The sheltered cove",
    island: "saltglass-bay",
    x: -32,
    z: -322,
    description:
      "Ropes tap softly against an empty landing. The quieter corners have stories too; they simply wait longer to tell them.",
  },
} as const;
export type ScenicId = keyof typeof SCENIC_SITES;
