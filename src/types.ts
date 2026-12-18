import type { ActionConfig, LovelaceCardConfig } from "./hass";

export const LAYOUTS = ["full", "compact"] as const;
export type Layout = (typeof LAYOUTS)[number];

export const ICON_MODES = ["auto", "custom"] as const;
type IconMode = (typeof ICON_MODES)[number];

/** The choices a device can have besides its mode, named by the attribute that tells the current one. */
export const AIR = ["fan_mode", "swing_mode", "swing_horizontal_mode", "preset_mode"] as const;
export type Air = (typeof AIR)[number];

/** The config option with each control's choices. */
export const CHOICE_OPTIONS = {
    fan_mode: "fan_modes",
    swing_mode: "swing_modes",
    swing_horizontal_mode: "swing_horizontal_modes",
    preset_mode: "preset_modes",
} as const;

/** The parts of the card that can be left out, in the order the card shows them. */
export const PARTS = ["scale", "modes", ...AIR] as const;
export type Part = (typeof PARTS)[number];

/** One choice of a mode, a fan speed and so on: its value, and a name or an icon in place of Home Assistant's. */
export interface ChoiceConfig {
    value: string;
    name?: string;
    icon?: string;
}

/** An entity of the user's own on the card. */
export interface ControlConfig {
    entity: string;
    name?: string;
    icon?: string;
    /** Only shows the state, whatever the entity could do. */
    read_only?: boolean;
}

/** Controls behind one line of the card. */
export interface GroupConfig {
    name?: string;
    icon?: string;
    /** The entities whose states the line shows. */
    summary?: string[];
    controls?: Array<string | ControlConfig>;
}

export type Choices = Array<string | ChoiceConfig>;

export interface ActionsConfig {
    tap_action?: ActionConfig;
    hold_action?: ActionConfig;
    double_tap_action?: ActionConfig;
}

export interface ThermostatControlCardConfig extends LovelaceCardConfig, ActionsConfig {
    entity?: string;
    layout?: Layout;
    /** Replaces the entity's name. One of only spaces is no name. */
    title?: string;
    icon_mode?: IconMode;
    icon?: string;
    icon_color?: boolean;
    /** A sensor whose state is shown as the current temperature. */
    current_temperature?: string;
    /** The current temperature as the big number, and the target under it. */
    current_primary?: boolean;
    /** A power sensor that tells whether the device runs, and the watts over which it does. */
    power?: string;
    power_limit?: number;
    /** An entity whose state is shown in place of what the device is doing, unless it is `status_normal`. */
    status?: string;
    status_normal?: string;
    hide?: Part[];
    /** The choices offered, in this order. All of the entity's when left out. */
    modes?: Choices;
    fan_modes?: Choices;
    swing_modes?: Choices;
    swing_horizontal_modes?: Choices;
    preset_modes?: Choices;
    /** The controls whose choices go from one end to the other in their order, so they are drawn whatever they are called. */
    in_order?: Air[];
    controls?: Array<string | ControlConfig>;
    groups?: GroupConfig[];
}

/** An icon without a mode is the user's own. */
export function iconModeOf(config: Pick<ThermostatControlCardConfig, "icon_mode" | "icon">): IconMode {
    return config.icon_mode ?? (config.icon ? "custom" : "auto");
}

export function controlsOf(controls: Array<string | ControlConfig> | undefined): ControlConfig[] {
    return (controls ?? []).map((control) => (typeof control === "string" ? { entity: control } : control));
}

export function choicesOf(choices: Choices): ChoiceConfig[] {
    return choices.map((choice) => (typeof choice === "object" ? choice : { value: String(choice) }));
}
