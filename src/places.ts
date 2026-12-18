/**
 * Where a fan speed or a flap position is between its two ends, read from its name, so it can be drawn. Integrations name
 * these freely and in any number, so nothing is assumed of either: one name that isn't known leaves the whole control
 * without drawings, as a wrong drawing is worse than none.
 */
import type { Air } from "./types";

export type Place =
    | { kind: "auto" | "swing" | "off" }
    /** The position from one end, 0 first, and how many there are. */
    | { kind: "at"; index: number; count: number };

/** The controls that can be drawn. */
export type Drawn = Exclude<Air, "preset_mode">;

/** The known names in the order of their places, from the slowest, the highest or the leftmost. Same numbers are synonyms. */
const KNOWN: Record<Drawn, Record<string, number>> = {
    fan_mode: {
        silent: 0,
        quiet: 0,
        lowest: 1,
        low: 2,
        lowmid: 3,
        midlow: 3,
        lowmedium: 3,
        mediumlow: 3,
        mid: 4,
        middle: 4,
        medium: 4,
        highmid: 5,
        midhigh: 5,
        highmedium: 5,
        mediumhigh: 5,
        high: 6,
        highest: 7,
        turbo: 8,
        max: 8,
    },
    swing_mode: {
        highest: 0,
        up: 0,
        top: 0,
        high: 1,
        upmid: 1,
        upper: 1,
        mid: 2,
        middle: 2,
        low: 3,
        downmid: 3,
        lower: 3,
        lowest: 4,
        down: 4,
        bottom: 4,
    },
    swing_horizontal_mode: {
        farleft: 0,
        left: 1,
        leftmid: 2,
        midleft: 2,
        centerleft: 2,
        mid: 3,
        middle: 3,
        center: 3,
        rightmid: 4,
        midright: 4,
        centerright: 4,
        right: 5,
        farright: 6,
    },
};

const plain = (name: string): string => name.toLowerCase().replace(/[\s_-]/g, "");

function special(control: Drawn, name: string): Place | undefined {
    if (name === "auto") return { kind: "auto" };
    if (name === "off") return { kind: "off" };
    return control !== "fan_mode" && (name === "swing" || name === "on") ? { kind: "swing" } : undefined;
}

/**
 * The place of each name, or undefined when any of them isn't known. `inOrder` takes the names that aren't auto, off or
 * swing to go from one end to the other as they are listed, whatever they are called.
 */
export function placesOf(control: Drawn, names: string[], inOrder = false): Map<string, Place> | undefined {
    const places = new Map<string, Place>();
    const positions: Array<{ name: string; at: number }> = [];
    for (const name of names) {
        const key = plain(name);
        const place = special(control, key);
        if (place) {
            places.set(name, place);
            continue;
        }
        const numbered = control === "fan_mode" && /^\d+$/.test(key) ? Number(key) : undefined;
        const at = inOrder ? positions.length : (KNOWN[control][key] ?? numbered);
        if (at === undefined) return undefined;
        positions.push({ name, at });
    }
    // Two names for one place, or numbers among words, say the names were read wrong.
    if (new Set(positions.map(({ at }) => at)).size !== positions.length) return undefined;
    if (!inOrder && new Set(positions.map(({ name }) => /^\d+$/.test(plain(name)))).size > 1) return undefined;
    positions.sort((a, b) => a.at - b.at);
    positions.forEach(({ name }, index) => places.set(name, { kind: "at", index, count: positions.length }));
    return places;
}
