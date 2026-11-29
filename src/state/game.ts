import {
  navigation,
  WORLD_VERSION,
  DEFAULT_SETTINGS,
} from "../data/navigation";
import {
  FISH,
  FIRST_DELIVERY,
  HOME_FUND_TARGET,
  ERRANDS,
  SCENIC_SITES,
  type ErrandId,
  type ScenicId,
} from "../data/content";

export type IslandId = "havenport" | "saltglass-bay";
export type FishId = keyof typeof FISH;
export interface PlayerCheckpoint {
  x: number;
  z: number;
  heading: number;
  mode: "walk" | "boat";
  island: IslandId;
}
export interface BoatCheckpoint {
  x: number;
  z: number;
  heading: number;
  docked: IslandId | null;
}
export interface Settings {
  muted: boolean;
  volume: number;
  reducedMotion: boolean;
  music: number;
  ambience: number;
  sfx: number;
  instantText: boolean;
}
export interface CozyProgress {
  version: 1;
  errands: Record<ErrandId, "available" | "active" | "complete">;
  sights: ScenicId[];
  tideSurvey: ScenicId[];
  miraReflection: boolean;
}
export function initialCozy(): CozyProgress {
  return {
    version: 1,
    errands: {
      beacon: "available",
      tideNotes: "available",
      marketOrder: "available",
    },
    sights: [],
    tideSurvey: [],
    miraReflection: false,
  };
}
/** Omission means an older save. Present malformed extension must stay protected. */
export function validateCozy(raw: unknown): CozyProgress | null {
  if (raw === undefined) return initialCozy();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const v = raw as Record<string, unknown>;
  if (
    v.version !== 1 ||
    !v.errands ||
    typeof v.errands !== "object" ||
    Array.isArray(v.errands) ||
    typeof v.miraReflection !== "boolean"
  )
    return null;
  const jobs = v.errands as Record<string, unknown>;
  if (
    !Object.keys(ERRANDS).every(
      (id) =>
        jobs[id] === "available" ||
        jobs[id] === "active" ||
        jobs[id] === "complete",
    )
  )
    return null;
  const sites = (a: unknown): a is ScenicId[] =>
    Array.isArray(a) &&
    a.length <= Object.keys(SCENIC_SITES).length &&
    a.every(
      (id) => typeof id === "string" && Object.hasOwn(SCENIC_SITES, id),
    ) &&
    new Set(a).size === a.length;
  if (
    !sites(v.sights) ||
    !sites(v.tideSurvey) ||
    !v.tideSurvey.every(
      (id) =>
        (id === "tide-pools" || id === "shell-arch") &&
        (v.sights as ScenicId[]).includes(id),
    )
  )
    return null;
  return {
    version: 1,
    errands: {
      beacon: jobs.beacon,
      tideNotes: jobs.tideNotes,
      marketOrder: jobs.marketOrder,
    } as CozyProgress["errands"],
    sights: [...v.sights],
    tideSurvey: [...v.tideSurvey],
    miraReflection: v.miraReflection,
  };
}
export function cozyProgress(state: GameState): CozyProgress {
  return state.cozy ?? initialCozy();
}
export interface GameState {
  schemaVersion: 2;
  worldVersion: "pixel-first-voyage-v1" | "pixel-first-voyage-v2";
  wallet: number;
  inventory: Record<FishId, number>;
  delivery: "available" | "active" | "complete";
  discoveries: IslandId[];
  story: {
    metMira: boolean;
    outingInvited: boolean;
    outingVisitedSaltglass: boolean;
    outingComplete: boolean;
    homeSeen: boolean;
    prologueSeen: boolean;
  };
  player: PlayerCheckpoint;
  boat: BoatCheckpoint;
  settings: Settings;
  cozy?: CozyProgress;
}
export type Action =
  | {
      type:
        | "ACCEPT_DELIVERY"
        | "DELIVER_PARCEL"
        | "SELL_FISH"
        | "MEET_MIRA"
        | "INVITE_MIRA"
        | "COMPLETE_OUTING"
        | "SEE_HOME"
        | "FINISH_PROLOGUE"
        | "RECOVER";
    }
  | { type: "ACCEPT_ERRAND" | "COMPLETE_ERRAND"; errand: ErrandId }
  | { type: "DISCOVER_SCENIC"; site: ScenicId }
  | { type: "SHARE_SKETCHES" }
  | { type: "CATCH_FISH"; fish: FishId }
  | { type: "VISIT_ISLAND"; island: IslandId }
  | { type: "CHECKPOINT"; player: PlayerCheckpoint; boat: BoatCheckpoint }
  | { type: "SETTINGS"; settings: Partial<Settings> };

export function initialState(): GameState {
  return {
    schemaVersion: 2,
    worldVersion: WORLD_VERSION,
    wallet: 25,
    inventory: { sardine: 0, bream: 0 },
    delivery: "available",
    discoveries: ["havenport"],
    story: {
      metMira: false,
      outingInvited: false,
      outingVisitedSaltglass: false,
      outingComplete: false,
      homeSeen: false,
      prologueSeen: false,
    },
    player: {
      ...navigation("havenport").safe,
      heading: 0,
      mode: "walk",
      island: "havenport",
    },
    boat: { ...navigation("havenport").dock },
    settings: { ...DEFAULT_SETTINGS },
    cozy: initialCozy(),
  };
}

export function homeFund(state: GameState): {
  saved: number;
  target: number;
  fraction: number;
  milestone: boolean;
} {
  return {
    saved: state.wallet,
    target: HOME_FUND_TARGET,
    fraction: Math.min(1, state.wallet / HOME_FUND_TARGET),
    milestone: state.wallet >= 150,
  };
}

export function reduce(state: GameState, action: Action): GameState {
  switch (action.type) {
    case "ACCEPT_ERRAND": {
      const cozy = cozyProgress(state);
      if (
        state.player.mode !== "walk" ||
        state.player.island !== ERRANDS[action.errand].island ||
        cozy.errands[action.errand] !== "available"
      )
        return state;
      return {
        ...state,
        cozy: {
          ...cozy,
          errands: { ...cozy.errands, [action.errand]: "active" },
        },
      };
    }
    case "DISCOVER_SCENIC": {
      const site = SCENIC_SITES[action.site],
        cozy = cozyProgress(state);
      if (
        state.player.mode !== "walk" ||
        state.player.island !== site.island ||
        Math.hypot(state.player.x - site.x, state.player.z - site.z) > 7
      )
        return state;
      const survey =
        cozy.errands.tideNotes === "active" &&
        (action.site === "tide-pools" || action.site === "shell-arch") &&
        !cozy.tideSurvey.includes(action.site);
      if (cozy.sights.includes(action.site) && !survey) return state;
      return {
        ...state,
        cozy: {
          ...cozy,
          sights: cozy.sights.includes(action.site)
            ? cozy.sights
            : [...cozy.sights, action.site],
          tideSurvey: survey
            ? [...cozy.tideSurvey, action.site]
            : cozy.tideSurvey,
        },
      };
    }
    case "COMPLETE_ERRAND": {
      const cozy = cozyProgress(state),
        id = action.errand;
      if (
        state.player.mode !== "walk" ||
        state.player.island !== ERRANDS[id].island ||
        cozy.errands[id] !== "active"
      )
        return state;
      if (
        id === "beacon" &&
        Math.hypot(
          state.player.x - SCENIC_SITES.beacon.x,
          state.player.z - SCENIC_SITES.beacon.z,
        ) > 7
      )
        return state;
      if (
        id === "tideNotes" &&
        !(
          cozy.tideSurvey.includes("tide-pools") &&
          cozy.tideSurvey.includes("shell-arch")
        )
      )
        return state;
      if (
        id === "marketOrder" &&
        (state.inventory.sardine < 1 || state.inventory.bream < 1)
      )
        return state;
      return {
        ...state,
        wallet: state.wallet + ERRANDS[id].reward,
        inventory:
          id === "marketOrder"
            ? {
                sardine: state.inventory.sardine - 1,
                bream: state.inventory.bream - 1,
              }
            : state.inventory,
        cozy: { ...cozy, errands: { ...cozy.errands, [id]: "complete" } },
      };
    }
    case "SHARE_SKETCHES": {
      const cozy = cozyProgress(state);
      if (
        !state.story.outingComplete ||
        state.player.mode !== "walk" ||
        state.player.island !== "havenport" ||
        cozy.miraReflection ||
        !cozy.sights.includes("quiet-shore") ||
        !cozy.sights.includes("quiet-cove")
      )
        return state;
      return { ...state, cozy: { ...cozy, miraReflection: true } };
    }
    case "ACCEPT_DELIVERY":
      return state.delivery === "available"
        ? { ...state, delivery: "active" }
        : state;
    case "DELIVER_PARCEL":
      return state.delivery === "active" &&
        state.player.island === "saltglass-bay" &&
        state.player.mode === "walk"
        ? {
            ...state,
            delivery: "complete",
            wallet: state.wallet + FIRST_DELIVERY.reward,
          }
        : state;
    case "CATCH_FISH":
      return {
        ...state,
        inventory: {
          ...state.inventory,
          [action.fish]: state.inventory[action.fish] + 1,
        },
      };
    case "SELL_FISH": {
      const earned =
        state.inventory.sardine * FISH.sardine.price +
        state.inventory.bream * FISH.bream.price;
      return earned
        ? {
            ...state,
            wallet: state.wallet + earned,
            inventory: { sardine: 0, bream: 0 },
          }
        : state;
    }
    case "MEET_MIRA":
      return { ...state, story: { ...state.story, metMira: true } };
    case "INVITE_MIRA":
      return state.story.metMira && !state.story.outingComplete
        ? { ...state, story: { ...state.story, outingInvited: true } }
        : state;
    case "VISIT_ISLAND":
      return {
        ...state,
        discoveries: state.discoveries.includes(action.island)
          ? state.discoveries
          : [...state.discoveries, action.island],
        story: {
          ...state.story,
          outingVisitedSaltglass:
            state.story.outingVisitedSaltglass ||
            (state.story.outingInvited && action.island === "saltglass-bay"),
        },
      };
    case "COMPLETE_OUTING":
      return state.story.outingInvited &&
        state.story.outingVisitedSaltglass &&
        state.player.island === "havenport" &&
        state.player.mode === "walk"
        ? {
            ...state,
            story: {
              ...state.story,
              outingComplete: true,
              outingInvited: false,
            },
          }
        : state;
    case "SEE_HOME":
      return { ...state, story: { ...state.story, homeSeen: true } };
    case "FINISH_PROLOGUE":
      return { ...state, story: { ...state.story, prologueSeen: true } };
    case "CHECKPOINT":
      return {
        ...state,
        player: { ...action.player },
        boat: { ...action.boat },
      };
    case "SETTINGS":
      return {
        ...state,
        settings: {
          ...state.settings,
          ...action.settings,
          music: Math.max(
            0,
            Math.min(1, action.settings.music ?? state.settings.music),
          ),
          ambience: Math.max(
            0,
            Math.min(1, action.settings.ambience ?? state.settings.ambience),
          ),
          sfx: Math.max(
            0,
            Math.min(1, action.settings.sfx ?? state.settings.sfx),
          ),
          volume: Math.max(
            0,
            Math.min(1, action.settings.volume ?? state.settings.volume),
          ),
        },
      };
    case "RECOVER": {
      const island = state.player.island;
      const { safe, dock } = navigation(island);
      return {
        ...state,
        player: { ...safe, heading: 0, mode: "walk", island },
        boat: { ...dock },
      };
    }
  }
}
