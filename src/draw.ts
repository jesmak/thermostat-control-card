/** The small drawings of a fan's speed and a flap's position, for any number of them. */
import { svg } from "lit";
import type { SVGTemplateResult } from "lit";

import type { Drawn, Place } from "./places";

/** More bars than this would run together. */
const MOST_BARS = 10;

const between = (from: number, to: number, index: number, count: number): number =>
    count < 2 ? (from + to) / 2 : from + ((to - from) * index) / (count - 1);

const AUTO = svg`<text class="auto" x="40" y="23" text-anchor="end">A</text>`;

/** The point that far from another, the angle counted down from the right. */
const point = (x: number, y: number, length: number, degrees: number): string => {
    const angle = (degrees * Math.PI) / 180;
    return `${(x + length * Math.cos(angle)).toFixed(2)} ${(y + length * Math.sin(angle)).toFixed(2)}`;
};

function fan(place: Place, speeds: number): SVGTemplateResult {
    if (place.kind === "off") return svg`<line class="detail" x1="5" y1="22" x2="30" y2="22"></line>`;
    const bars = Math.min(MOST_BARS, Math.max(1, speeds));
    const lit = place.kind === "at" ? Math.ceil(((place.index + 1) / place.count) * bars) : 0;
    const apart = 32 / bars;
    return svg`${Array.from({ length: bars }, (_, index) => {
        const height = between(5, 20, index, bars);
        return svg`<rect class="bar ${index < lit ? "lit" : ""}" x=${1 + index * apart} y=${22 - height}
            width=${Math.min(5, apart * 0.68)} height=${height} rx="1"></rect>`;
    })}${place.kind === "auto" ? AUTO : ""}`;
}

/** The outlet at the unit's lower front edge, from the side. */
const OUTLET = [18, 10.5] as const;
/** The flaps' angles at their highest and their lowest. */
const HIGHEST = 0;
const LOWEST = 82;

/** The indoor unit from the side, with the flap in its outlet. Swinging and automatic show where it can turn. */
function upright(place: Place): SVGTemplateResult {
    const unit = svg`<path class="unit" d="M4 1.5H13Q19.5 1.5 19.5 6.5L14.5 11.5H4Q2 11.5 2 9.5V3.5Q2 1.5 4 1.5Z"></path>`;
    const flap = (degrees: number, faint = "") =>
        svg`<path class="vane ${faint}" d="M${point(...OUTLET, 4, degrees)}L${point(...OUTLET, 11.5, degrees)}"></path>`;
    if (place.kind === "off") return unit;
    if (place.kind === "at") return svg`${unit}${flap(between(HIGHEST, LOWEST, place.index, place.count))}`;
    const spread = [HIGHEST, (HIGHEST + LOWEST) / 2, LOWEST];
    if (place.kind === "swing") return svg`${unit}${spread.map((angle) => flap(angle))}`;
    return svg`${unit}${spread.map((angle) => flap(angle, "faint"))}${AUTO}`;
}

/** The indoor unit from the front, with three vanes in its outlet that turn together. */
function sideways(place: Place): SVGTemplateResult {
    const unit = svg`<rect class="unit" x="3" y="1.5" width="34" height="10" rx="2.5"></rect>
        <path class="detail" d="M7 8.8H33"></path>`;
    const vanes = (angles: number[], faint = "") =>
        svg`${angles.map((degrees, index) => {
            const x = 11 + index * 9;
            return svg`<path class="vane ${faint}" d="M${x} 14.5L${point(x, 14.5, 7.5, degrees)}"></path>`;
        })}`;
    if (place.kind === "off") return unit;
    if (place.kind === "at") return svg`${unit}${vanes(Array<number>(3).fill(between(145, 35, place.index, place.count)))}`;
    if (place.kind === "swing") return svg`${unit}${vanes([130, 90, 50])}`;
    return svg`${unit}${vanes([90, 90, 90], "faint")}${AUTO}`;
}

/** The drawing's inside, for a 40 × 24 box. `speeds` is how many the fan has. */
export function drawing(control: Drawn, place: Place, speeds: number): SVGTemplateResult {
    if (control === "swing_horizontal_mode") return sideways(place);
    const drawn = control === "fan_mode" ? fan(place, speeds) : upright(place);
    // These two lean left to leave room for the A, so without it they are moved to the middle.
    return place.kind === "auto" ? drawn : svg`<g transform="translate(3.5 0)">${drawn}</g>`;
}
