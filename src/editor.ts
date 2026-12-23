/**
 * The card's visual editor: its layout first, its title and icon, the thermostat and the entities that tell more of it,
 * the parts shown, each part's choices, the user's own controls and the groups.
 */
import { LitElement, css, html, nothing } from "lit";
import type { CSSResultGroup, TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { DEFAULT_POWER_LIMIT } from "./const";
import { domainOf, kindOf } from "./controls";
import {
    Typing,
    dropdown,
    editorList,
    editorListStyle,
    editorTools,
    helperOf,
    hiddenOf,
    layoutField,
    shownField,
    shownOf,
    typedOnly,
} from "./editor-parts";
import type { ItemRow } from "./editor-parts";
import type { HassEntity, HomeAssistant } from "./hass";
import { browserLanguage, translate } from "./localize/localize";
import { lookPills } from "./look";
import { placesOf } from "./places";
import { AIR, CHOICE_OPTIONS, ICON_MODES, LAYOUTS, PARTS, choicesOf, controlsOf, iconModeOf } from "./types";
import type { Air, ChoiceConfig, ControlConfig, GroupConfig, Part, ThermostatControlCardConfig } from "./types";

interface SchemaEntry {
    name: string;
}

/** The parts of the card with choices, and the option each one's are in. */
type Chooser = "modes" | Air;

const optionOf = (chooser: Chooser) => (chooser === "modes" ? "modes" : CHOICE_OPTIONS[chooser]);

/** The options that list a part's choices. */
const CHOICES: string[] = ["modes", ...Object.values(CHOICE_OPTIONS)];

const TYPED = ["title", "power_limit", "name"];

/** The choices the entity has for a part, in its own order. */
function entityChoices(entity: HassEntity | undefined, chooser: Chooser): string[] {
    if (!entity) return [];
    const climate = domainOf(entity.entity_id) === "climate";
    const has = entity.attributes[chooser === "modes" ? (climate ? "hvac_modes" : "operation_list") : `${chooser}s`];
    return Array.isArray(has) ? has.map(String) : [];
}

/** An object without its empty fields. */
function tidy<T extends object>(value: T): T {
    const kept = Object.entries(value).filter(
        ([, field]) => field !== undefined && field !== null && field !== "" && field !== false && !(Array.isArray(field) && !field.length),
    );
    return Object.fromEntries(kept) as T;
}

/** The items with one of them replaced. */
const replaced = <T>(items: T[], index: number, item: T): T[] => items.map((one, i) => (i === index ? item : one));

/** A choice or a control as short as it goes: its value or its entity alone when it has nothing else. */
function short<T extends object>(item: T, key: keyof T & string): T | string {
    const kept = tidy(item);
    return Object.keys(kept).length === 1 && kept[key] ? String(kept[key]) : ({ [key]: item[key] ?? "", ...kept } as T);
}

/** The config with a part's choices, left out when they are all of the entity's as it has them. */
export function withChoices(
    config: ThermostatControlCardConfig,
    chooser: Chooser,
    all: string[],
    choices: ChoiceConfig[],
): ThermostatControlCardConfig {
    const next = { ...config };
    const kept = choices.map((choice) => short(choice, "value"));
    if (JSON.stringify(kept) === JSON.stringify(all)) delete next[optionOf(chooser)];
    else next[optionOf(chooser)] = kept;
    return next;
}

/** The config without the defaults and the empty fields the form fills in. */
export function tidyConfig(value: ThermostatControlCardConfig): ThermostatControlCardConfig {
    const config = { ...value };
    if (config.layout === LAYOUTS[0]) delete config.layout;
    if (config.icon_mode === ICON_MODES[0]) {
        delete config.icon_mode;
        delete config.icon;
    }
    if (config.icon_color !== false) delete config.icon_color;
    if (!config.current_primary) delete config.current_primary;
    if (!config.power || config.power_limit === DEFAULT_POWER_LIMIT) delete config.power_limit;
    if (!config.status) delete config.status_normal;
    for (const key of Object.keys(config)) {
        const field = config[key];
        // An empty title, which only YAML can have, is no title. The field reports a cleared one as unset.
        if (key === "title" && field === "") continue;
        // An emptied list of choices offers none, while one left out offers them all.
        if (CHOICES.includes(key) && Array.isArray(field)) continue;
        if (field === undefined || field === null || field === "" || (Array.isArray(field) && !field.length)) delete config[key];
    }
    return config;
}

/** The parts the layout and the entity have. Without an entity, all of them. */
export function partsOffered(config: ThermostatControlCardConfig, entity: HassEntity | undefined): Part[] {
    return PARTS.filter((part) => (part === "scale" ? config.layout !== "compact" : !entity || entityChoices(entity, part).length > 0));
}

@customElement("thermostat-control-card-editor")
export class ThermostatControlCardEditor extends LitElement {
    static styles: CSSResultGroup = [
        editorListStyle,
        lookPills,
        css`
            ha-expansion-panel {
                display: block;
                margin: 8px 0;
                --expansion-panel-content-padding: 0 12px;
            }

            .look-pills {
                margin-top: 8px;
            }

            .tools {
                display: flex;
                justify-content: flex-end;
            }
        `,
    ];

    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config: ThermostatControlCardConfig = { type: "custom:thermostat-control-card" };
    /** The item open in each list, by the list's name. */
    @state() private open: Record<string, number | undefined> = {};
    /** The part whose left-out choices are offered. */
    @state() private adding?: Chooser;
    private readonly typing = new Typing(this, () => this.send());

    public setConfig(config: ThermostatControlCardConfig): void {
        this.config = { ...config };
    }

    private readonly text = (key: string): string =>
        translate(this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage(), key);

    private entity(): HassEntity | undefined {
        return this.config.entity ? this.hass?.states[this.config.entity] : undefined;
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass) return nothing;
        const { config } = this;
        const entity = this.entity();
        const offered = partsOffered(config, entity);
        const shown = shownOf(offered, config.hide) as Part[];
        const custom = iconModeOf(config) === "custom";
        const sensor = (device_class: string) => ({ entity: { filter: { domain: "sensor", device_class } } });
        const schema = [
            layoutField(LAYOUTS, this.text),
            { name: "title", selector: { text: {} } },
            dropdown("icon_mode", ICON_MODES, this.text),
            ...(custom ? [{ name: "icon", selector: { icon: {} } }] : []),
            ...(custom && !config.icon ? [] : [{ name: "icon_color", selector: { boolean: {} } }]),
            { name: "entity", required: true, selector: { entity: { filter: { domain: ["climate", "water_heater"] } } } },
            { name: "current_temperature", selector: sensor("temperature") },
            { name: "power", selector: sensor("power") },
            ...(config.power
                ? [{ name: "power_limit", required: true, selector: { number: { min: 0, mode: "box", unit_of_measurement: "W" } } }]
                : []),
            { name: "status", selector: { entity: {} } },
            ...(config.status ? [{ name: "status_normal", selector: { state: { entity_id: config.status } } }] : []),
            shownField(offered, (part) => this.text(`editor.part_${part}`)),
            ...(config.layout === "compact" ? [] : [{ name: "current_primary", selector: { boolean: {} } }]),
        ];
        const choosers = shown.filter((part): part is Chooser => part !== "scale" && entityChoices(entity, part).length > 0);
        return html`${this.form(
            {
                ...config,
                layout: config.layout ?? LAYOUTS[0],
                icon_mode: iconModeOf(config),
                icon_color: config.icon_color ?? true,
                power_limit: config.power_limit ?? DEFAULT_POWER_LIMIT,
                shown,
            },
            schema,
            (value) => this.setTop(value as ThermostatControlCardConfig & { shown?: string[] }, offered),
        )}
        ${choosers.map((chooser) => this.choicesPanel(chooser, entity!))} ${this.controlList(undefined)} ${this.groupList()}`;
    }

    private form(data: object, schema: unknown[], changed: (value: object) => void, prefix = ""): TemplateResult {
        return html`<ha-form
            .hass=${this.hass}
            .data=${data}
            .schema=${schema}
            .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${prefix}${entry.name}`)}
            .computeHelper=${(entry: SchemaEntry) => helperOf(this.text, `${prefix}${entry.name}`)}
            @value-changed=${(event: CustomEvent<{ value: object }>) => {
                event.stopPropagation();
                changed(event.detail.value);
            }}
        ></ha-form>`;
    }

    private setTop(value: ThermostatControlCardConfig & { shown?: string[] }, offered: Part[]): void {
        const { shown, ...rest } = value;
        const next = tidyConfig({ ...rest, hide: hiddenOf(PARTS, offered, shown ?? offered, this.config.hide) as Part[] });
        // The choices and the parts are one entity's, and mean nothing on another.
        if (this.config.entity && next.entity !== this.config.entity) {
            for (const chooser of ["modes", ...AIR] as const) delete next[optionOf(chooser)];
            delete next.in_order;
            this.open = {};
        }
        this.commit(next, typedOnly(next, this.config, TYPED));
    }

    /* Choices */

    private choiceName(entity: HassEntity, chooser: Chooser, value: string): string {
        const name =
            chooser === "modes"
                ? this.hass?.formatEntityState?.(entity, value)
                : this.hass?.formatEntityAttributeValue?.(entity, chooser, value);
        return name ?? value;
    }

    /** A part's choices in their order, each with a name and an icon of its own, and the ones left out to add back. */
    private choicesPanel(chooser: Chooser, entity: HassEntity): TemplateResult {
        const all = entityChoices(entity, chooser);
        const stored = this.config[optionOf(chooser)];
        const choices: ChoiceConfig[] = stored ? choicesOf(stored) : all.map((value) => ({ value }));
        const left = all.filter((value) => !choices.some((choice) => choice.value === value));
        const set = (next: ChoiceConfig[], typed = false) => this.commit(withChoices(this.config, chooser, all, next), typed);
        const inOrder = chooser !== "modes" && (this.config.in_order?.includes(chooser) ?? false);
        // Asked only where the names alone don't tell the order.
        const asks = chooser !== "modes" && chooser !== "preset_mode" && (inOrder || !placesOf(chooser, all));
        const rows = choices.map((choice, index) => ({
            icon: choice.icon || "mdi:circle-medium",
            title: choice.name || this.choiceName(entity, chooser, choice.value),
            ...this.opening(chooser, index),
            tools: this.tools(chooser, index, choices, set),
            form: () =>
                this.form(
                    choice,
                    [
                        { name: "name", selector: { text: {} } },
                        { name: "icon", selector: { icon: {} } },
                    ],
                    (value) => {
                        const next = { ...(value as ChoiceConfig), value: choice.value };
                        set(replaced(choices, index, next), typedOnly(next, choice, TYPED));
                    },
                    "choice_",
                ),
        }));
        const adding = this.adding === chooser;
        return html`<ha-expansion-panel outlined .header=${this.text(`editor.part_${chooser}`)}>
            ${asks ? this.form({ in_order: inOrder }, [{ name: "in_order", selector: { boolean: {} } }], () => this.flipOrder(chooser)) : nothing}
            ${editorList(
                rows,
                { heading: this.text("editor.choices"), none: this.text("editor.choices_none"), add: this.text("editor.choice_add") },
                () => (this.adding = adding ? undefined : chooser),
                {
                    adding,
                    after: !adding
                        ? nothing
                        : left.length
                          ? html`<div class="look-pills">
                                ${left.map(
                                    (value) =>
                                        html`<button class="look-pill" @click=${() => set([...choices, { value }])}>
                                            ${this.choiceName(entity, chooser, value)}
                                        </button>`,
                                )}
                            </div>`
                          : html`<div class="editor-none">${this.text("editor.choices_all")}</div>`,
                },
            )}
        </ha-expansion-panel>`;
    }

    private flipOrder(air: Air): void {
        const before = this.config.in_order ?? [];
        const in_order = before.includes(air) ? before.filter((one) => one !== air) : [...before, air];
        this.commit(tidyConfig({ ...this.config, in_order }), false);
    }

    /* The user's own controls and the groups */

    private controls(group: number | undefined): ControlConfig[] {
        return controlsOf(group === undefined ? this.config.controls : this.config.groups?.[group]?.controls);
    }

    private setControls(group: number | undefined, controls: ControlConfig[], typed = false): void {
        const kept = controls.map((control) => short(control, "entity"));
        if (group === undefined) this.commit(tidyConfig({ ...this.config, controls: kept }), typed);
        else this.setGroup(group, { ...this.config.groups![group], controls: kept }, typed);
    }

    private setGroup(index: number, group: GroupConfig, typed: boolean): void {
        this.commit({ ...this.config, groups: replaced(this.config.groups!, index, tidy(group)) }, typed);
    }

    /** The controls on the card itself, or those of a group. */
    private controlList(group: number | undefined): TemplateResult {
        const list = group === undefined ? "controls" : "group_controls";
        const controls = this.controls(group);
        const set = (next: ControlConfig[], typed = false) => this.setControls(group, next, typed);
        const rows = controls.map((control, index): ItemRow => {
            const entity = this.hass!.states[control.entity];
            const own = entity && (this.hass!.formatEntityName?.(entity, [{ type: "entity" }]) || entity.attributes.friendly_name);
            const tools = this.tools(list, index, controls, set);
            return {
                icon: control.icon || (entity?.attributes.icon as string | undefined) || "mdi:gesture-tap-button",
                title: control.name || String(own || control.entity || this.text("editor.control_new")),
                sub: control.entity,
                ...this.opening(list, index),
                tools: group === undefined ? tools : nothing,
                form: () =>
                    html`${this.form(
                        control,
                        [
                            { name: "entity", required: true, selector: { entity: {} } },
                            { name: "name", selector: { text: {} } },
                            { name: "icon", selector: { icon: {} } },
                            // Only what could do something else is asked.
                            ...(kindOf({ ...control, read_only: false }) === "value"
                                ? []
                                : [{ name: "read_only", selector: { boolean: {} } }]),
                        ],
                        (value) => {
                            const next = value as ControlConfig;
                            set(replaced(controls, index, next), typedOnly(next, control, TYPED));
                        },
                        "control_",
                    )}${group === undefined ? nothing : html`<div class="tools">${tools}</div>`}`,
            };
        });
        return editorList(
            rows,
            {
                heading: this.text(`editor.${list}`),
                none: this.text(`editor.${list}_none`),
                add: this.text("editor.control_add"),
            },
            () => {
                this.open = { ...this.open, [list]: controls.length };
                set([...controls, { entity: "" }]);
            },
            { nested: group !== undefined },
        );
    }

    private groupList(): TemplateResult {
        const groups = this.config.groups ?? [];
        const set = (next: GroupConfig[]) => this.commit(tidyConfig({ ...this.config, groups: next }), false);
        const rows = groups.map((group, index) => {
            const count = group.controls?.length ?? 0;
            return {
                icon: group.icon || "mdi:tune-variant",
                title: group.name || this.text("card.group"),
                sub: this.text(count === 1 ? "editor.count_one" : "editor.count_other").replace("{count}", String(count)),
                ...this.opening("groups", index),
                tools: this.tools("groups", index, groups, set),
                form: () =>
                    html`${this.form(
                        group,
                        [
                            { name: "name", selector: { text: {} } },
                            { name: "icon", selector: { icon: {} } },
                            { name: "summary", selector: { entity: { multiple: true } } },
                        ],
                        (value) => this.setGroup(index, value, typedOnly(value, group, TYPED)),
                        "group_",
                    )}${this.controlList(index)}`,
            };
        });
        return editorList(
            rows,
            { heading: this.text("editor.groups"), none: this.text("editor.groups_none"), add: this.text("editor.group_add") },
            () => {
                this.open = { ...this.open, groups: groups.length, group_controls: undefined };
                set([...groups, {}]);
            },
        );
    }

    /* Lists */

    private opening(list: string, index: number): { open: boolean; toggle: () => void } {
        const open = this.open[list] === index;
        return {
            open,
            // Another group's controls are other ones, so none of them is open.
            toggle: () =>
                (this.open = {
                    ...this.open,
                    [list]: open ? undefined : index,
                    ...(list === "groups" ? { group_controls: undefined } : {}),
                }),
        };
    }

    private tools<T>(list: string, index: number, items: T[], set: (items: T[]) => void): TemplateResult {
        return editorTools(
            index,
            items.length,
            { up: this.text("editor.move_up"), down: this.text("editor.move_down"), remove: this.text("editor.remove") },
            (by) => {
                const next = [...items];
                [next[index], next[index + by]] = [next[index + by]!, next[index]!];
                if (this.open[list] === index) this.open = { ...this.open, [list]: index + by };
                else if (this.open[list] === index + by) this.open = { ...this.open, [list]: index };
                set(next);
            },
            () => {
                const open = this.open[list];
                const after = open === undefined || open === index ? undefined : open > index ? open - 1 : open;
                this.open = { ...this.open, [list]: after };
                set(items.filter((_, i) => i !== index));
            },
        );
    }

    private commit(config: ThermostatControlCardConfig, typed: boolean): void {
        this.config = config;
        this.typing.changed(typed);
    }

    private send(): void {
        this.dispatchEvent(new CustomEvent("config-changed", { bubbles: true, composed: true, detail: { config: this.config } }));
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "thermostat-control-card-editor": ThermostatControlCardEditor;
    }
}
