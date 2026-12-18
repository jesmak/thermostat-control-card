// What the device is doing, from its own word for it or from its power.

/** The actions the card has its own words for, and the mode whose colour each has. */
export const ACTION_MODES: Record<string, string | undefined> = {
    heating: "heat",
    preheating: "heat",
    defrosting: "heat",
    cooling: "cool",
    drying: "dry",
    fan: "fan_only",
    running: "auto",
    idle: undefined,
    off: undefined,
};

const RUNNING: Record<string, string | undefined> = { heat: "heating", cool: "cooling", dry: "drying" };

/**
 * The action, or undefined when only the mode is known. With a power sensor the device's own word is left out, as some
 * integrations only reckon it from the temperatures. Power tells that a device runs, not whether it heats or cools, so in
 * a mode that can do either it is only `running`.
 */
export function doing(mode: string, action: string | undefined, watts: number | undefined, limit: number): string | undefined {
    if (mode === "off" || mode === "unavailable" || mode === "unknown") return mode === "off" ? "off" : undefined;
    if (watts === undefined) return action;
    if (mode === "fan_only") return "fan";
    return watts > limit ? (RUNNING[mode] ?? "running") : "idle";
}
