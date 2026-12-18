/**
 * The card's height in a sections view's rows. It follows from the config and from which choices the entity has at all,
 * never from the card's width or from any state.
 */
import type { Layout } from "./types";

/** A sections view's row and the gap between two, in pixels. */
const ROW_PX = 56;
const ROW_GAP_PX = 8;

/** Every height below is the one styles.ts gives the part. */
const BORDER_PX = 2;
const HEADER_PX = 32;
/** The line under the title. Its room is always kept, as whether a device answers is the entity's to tell. */
const SUB_PX = 14;
const FULL = { pad: 16, number: 68, scale: 42, modes: 42, air: 58, tile: 30, group: 40 };
const COMPACT = { pad: 12, line: 36 };
/** The gaps above each part. */
const GAP = { number: 6, scale: 2, part: 8, tile: 6, line: 10 };

export interface Parts {
    layout: Layout;
    header: boolean;
    scale: boolean;
    modes: boolean;
    air: boolean;
    /** The user's own controls as tiles, two on a line. */
    tiles: number;
    groups: number;
}

/** The height of that many rows in pixels, the gaps between them included. */
export function heightOf(rows: number): number {
    return rows * (ROW_PX + ROW_GAP_PX) - ROW_GAP_PX;
}

function pixelsOf(parts: Parts): number {
    const header = parts.header ? HEADER_PX + SUB_PX : 0;
    if (parts.layout === "compact") {
        return BORDER_PX + 2 * COMPACT.pad + (header ? header - SUB_PX + GAP.line : 0) + COMPACT.line;
    }
    const lines = Math.ceil(parts.tiles / 2);
    return (
        BORDER_PX +
        2 * FULL.pad +
        header +
        GAP.number +
        FULL.number +
        (parts.scale ? GAP.scale + FULL.scale : 0) +
        (parts.modes ? GAP.part + FULL.modes : 0) +
        (parts.air ? GAP.part + FULL.air : 0) +
        (lines ? GAP.part + lines * FULL.tile + (lines - 1) * GAP.tile : 0) +
        parts.groups * (GAP.part + FULL.group)
    );
}

export function rowsOf(parts: Parts): number {
    return Math.ceil((pixelsOf(parts) + ROW_GAP_PX) / (ROW_PX + ROW_GAP_PX));
}
