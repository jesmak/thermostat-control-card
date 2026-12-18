/** The user's own controls: what kind of control an entity is, and the service each change calls. */
import type { HassEntity } from "./hass";
import { numberOf } from "./target";
import type { ControlConfig } from "./types";

export type Kind = "toggle" | "button" | "select" | "number" | "text" | "value";

const KINDS: Record<string, Kind> = {
    switch: "toggle",
    input_boolean: "toggle",
    light: "toggle",
    fan: "toggle",
    humidifier: "toggle",
    automation: "toggle",
    siren: "toggle",
    button: "button",
    input_button: "button",
    script: "button",
    scene: "button",
    select: "select",
    input_select: "select",
    number: "number",
    input_number: "number",
    text: "text",
    input_text: "text",
};

export function domainOf(entity: string): string {
    return entity.split(".")[0] ?? "";
}

export function kindOf(control: ControlConfig): Kind {
    return control.read_only ? "value" : (KINDS[domainOf(control.entity)] ?? "value");
}

/** A button's state is when it was last pressed, so it is usable while that is unknown. */
export function usable(entity: HassEntity | undefined): boolean {
    return !!entity && entity.state !== "unavailable";
}

export interface Call {
    domain: string;
    service: string;
    data: Record<string, unknown>;
}

/** The service that makes the change: a toggle flips from the state shown, a button is pressed, and the rest take the value. */
export function callFor(entity: HassEntity, value?: string | number, shown = entity.state): Call {
    const id = entity.entity_id;
    const domain = domainOf(id);
    const data = { entity_id: id };
    switch (KINDS[domain]) {
        case "toggle":
            return { domain: "homeassistant", service: shown === "on" ? "turn_off" : "turn_on", data };
        case "button":
            return { domain, service: domain === "script" || domain === "scene" ? "turn_on" : "press", data };
        case "select":
            return { domain, service: "select_option", data: { ...data, option: value } };
        default:
            return { domain, service: "set_value", data: { ...data, value } };
    }
}

/** A number's value within its limits and on its steps. */
export function numberWithin(entity: HassEntity, value: number): number {
    const min = numberOf(entity.attributes.min) ?? -Infinity;
    const max = numberOf(entity.attributes.max) ?? Infinity;
    const step = numberOf(entity.attributes.step) ?? 1;
    const from = Number.isFinite(min) ? min : 0;
    return Number(Math.min(max, Math.max(min, from + Math.round((value - from) / step) * step)).toFixed(6));
}
