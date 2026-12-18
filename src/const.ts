/** Replaced at build time with the version in package.json. */
declare const __CARD_VERSION__: string;

export const CARD_VERSION = __CARD_VERSION__;

/** Presses of − and + in a row are sent as one change, this long after the last, as on Home Assistant's own card. */
export const STEP_DELAY_MS = 1000;

/** How long a change is shown as made while the device hasn't reported it. A cloud's answer can take a while. */
export const PENDING_MS = 30_000;

/** The power over which a device counts as running, when none is set. */
export const DEFAULT_POWER_LIMIT = 50;

/** How many steps Page Up and Page Down move the target. */
export const PAGE_STEPS = 10;
