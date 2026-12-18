/** The target temperatures: one or a low and a high one, their limits and steps, and their places on the scale. */
import type { HassEntity } from "./hass";

export type Handle = "temperature" | "target_temp_low" | "target_temp_high";

/** The targets shown, by the attribute each is in. */
export type Targets = Partial<Record<Handle, number>>;

export interface Limits {
    min: number;
    max: number;
    step: number;
}

export function numberOf(value: unknown): number | undefined {
    if (value === null || value === undefined || value === "") return undefined;
    const number = Number(value);
    return Number.isFinite(number) ? number : undefined;
}

/** A single target wins, as an entity that can have either leaves the one not in use empty. */
export function targetsOf(entity: HassEntity): Targets {
    const one = numberOf(entity.attributes.temperature);
    if (one !== undefined) return { temperature: one };
    const low = numberOf(entity.attributes.target_temp_low);
    const high = numberOf(entity.attributes.target_temp_high);
    return low !== undefined && high !== undefined ? { target_temp_low: low, target_temp_high: high } : {};
}

export function limitsOf(entity: HassEntity, unit: string): Limits {
    const min = numberOf(entity.attributes.min_temp) ?? (unit === "°F" ? 45 : 7);
    const max = numberOf(entity.attributes.max_temp) ?? (unit === "°F" ? 95 : 35);
    const step = numberOf(entity.attributes.target_temp_step);
    return { min, max: Math.max(max, min), step: step && step > 0 ? step : unit === "°F" ? 1 : 0.5 };
}

/** How many decimals a number is written with, such as a step's, which the target is then shown with. */
export function decimalsOf(step: number | string): number {
    return (String(step).split(".")[1] ?? "").length;
}

/** The nearest step within the limits. The steps are counted from the lowest target. */
export function snap(value: number, { min, max, step }: Limits): number {
    const stepped = min + Math.round((value - min) / step) * step;
    return Number(Math.min(max, Math.max(min, stepped)).toFixed(4));
}

/** The targets with one of them moved, which can't pass the other. */
export function moved(targets: Targets, handle: Handle, value: number, limits: Limits): Targets {
    const next = snap(value, limits);
    const { target_temp_low: low, target_temp_high: high } = targets;
    if (handle === "target_temp_low" && high !== undefined) return { ...targets, [handle]: Math.min(next, high) };
    if (handle === "target_temp_high" && low !== undefined) return { ...targets, [handle]: Math.max(next, low) };
    return { ...targets, [handle]: next };
}

/** Where a temperature is on the scale, 0 to 1. Past either end counts as the end. */
export function placeOn(value: number, { min, max }: Limits): number {
    return max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0;
}

/** The numbers under the scale: whole ones, evenly apart, at most eight. */
export function ticksOf({ min, max }: Limits): number[] {
    const apart = [1, 2, 5, 10, 20, 50].find((size) => (max - min) / size <= 7) ?? 100;
    const ticks: number[] = [];
    for (let tick = Math.ceil(min / apart) * apart; tick <= max; tick += apart) ticks.push(tick);
    return ticks;
}

/** The stretch drawn in the mode's colour: from the current temperature to the target, or between the two targets. */
export function stretchOf(targets: Targets, current: number | undefined, limits: Limits): [number, number] | undefined {
    const ends = targets.temperature === undefined ? [targets.target_temp_low, targets.target_temp_high] : [current, targets.temperature];
    const [a, b] = ends;
    if (a === undefined || b === undefined) return undefined;
    const places = [placeOn(a, limits), placeOn(b, limits)].sort((x, y) => x - y);
    return [places[0]!, places[1]!];
}
