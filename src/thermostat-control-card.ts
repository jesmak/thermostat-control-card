/**
 * A dashboard card that controls a thermostat: a heat pump, an air conditioner, a radiator or a water heater. The target
 * is on a scale with the current temperature, the fan and the flaps are drawn when their names are known, and the user's
 * own entities are tiles on the card or rows in a group behind one line. What doesn't fit on the card opens in a dialog.
 * The card's height follows from its config, as src/size.ts counts it.
 */
import { LitElement, html, nothing } from "lit";
import type { CSSResultGroup, PropertyValues, TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { GestureDetector, isTappable } from "./actions";
import { CARD_VERSION, DEFAULT_POWER_LIMIT, PAGE_STEPS, PENDING_MS, STEP_DELAY_MS } from "./const";
import { callFor, domainOf, kindOf, numberWithin, usable } from "./controls";
import { ACTION_MODES, doing } from "./doing";
import { drawing } from "./draw";
import "./editor";
import type { HassEntity, HomeAssistant } from "./hass";
import { modeIcon, readIcons } from "./icons";
import type { ChoiceIcons } from "./icons";
import { browserLanguage, translate } from "./localize/localize";
import { idsInfo, markBar, nothingToShow, placeDialog, problem } from "./look";
import { placesOf } from "./places";
import type { Place } from "./places";
import { heightOf, rowsOf } from "./size";
import { styles } from "./styles";
import { decimalsOf, limitsOf, moved, numberOf, placeOn, snap, stretchOf, targetsOf, ticksOf } from "./target";
import type { Handle, Limits, Targets } from "./target";
import { AIR, CHOICE_OPTIONS, LAYOUTS, choicesOf, controlsOf, iconModeOf } from "./types";
import type { Air, ChoiceConfig, Choices, ControlConfig, GroupConfig, Part, ThermostatControlCardConfig } from "./types";

console.info(
    `%c  THERMOSTAT-CONTROL-CARD \n%c  ${CARD_VERSION}     `,
    "color: orange; font-weight: bold; background: black",
    "color: white; font-weight: bold; background: dimgray",
);

interface CardRegistration {
    type: string;
    name: string;
    description: string;
    documentationURL?: string;
    preview?: boolean;
}

const registry = window as unknown as { customCards?: CardRegistration[] };
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
    type: "thermostat-control-card",
    name: translate(browserLanguage(), "common.name"),
    description: translate(browserLanguage(), "common.description"),
    documentationURL: "https://github.com/jesmak/thermostat-control-card",
    preview: true,
});

const DOMAINS = ["climate", "water_heater"];

/** What the dialog shows. A control is named by its group, -1 for one directly on the card, and its place there. */
type View =
    { kind: "all" } | { kind: "air"; air: Air } | { kind: "group"; group: number } | { kind: "control"; group: number; index: number };

interface Pending {
    value: unknown;
    /** What the entity can still say before it reports the change: its value then, and those of earlier changes on their way. */
    before: unknown[];
    /** The entity as it was when the change was made. */
    entity: HassEntity;
    /** The change waits for more presses, and isn't sent yet. */
    queued: boolean;
    timer?: number;
}

interface Drag {
    handle: Handle;
    pointer: number;
    x: number;
    /** A touch moves the target only once it has gone sideways, so scrolling the page over the scale changes nothing. */
    moving: boolean;
    targets: Targets;
}

/** The options that are lists, besides the controls. */
const LISTS = ["hide", "in_order", "groups", "modes", ...Object.values(CHOICE_OPTIONS)] as const;

/** Kept by the language and the decimals, as making a formatter takes far longer than using it. */
const formatters = new Map<string, Intl.NumberFormat>();

/** How far a touch goes sideways before it is a drag. */
const TOUCH_SLACK_PX = 6;

@customElement("thermostat-control-card")
export class ThermostatControlCard extends LitElement {
    static styles: CSSResultGroup = styles;

    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config?: ThermostatControlCardConfig;
    /** The dialog's views, the one shown last. Closing one goes back to the one before it. */
    @state() private views: View[] = [];
    @state() private drag?: Drag;
    @state() private icons?: ChoiceIcons;
    /** Which of two targets the − and + change. */
    @state() private chosen: Handle = "target_temp_low";
    /** Changes shown as made until the entity reports them, by the entity and the attribute. */
    private readonly pending = new Map<string, Pending>();
    private iconsFor?: string;
    private stepTimer?: number;
    private readonly numberTimers = new Map<string, number>();
    private readonly gestures = new GestureDetector(
        () => this.config,
        (gesture) => this.fire("hass-action", { config: this.config, action: gesture }),
    );
    private readonly resizes = new ResizeObserver(() => this.fit());

    public static getStubConfig(hass?: HomeAssistant): Record<string, unknown> {
        const ids = Object.keys(hass?.states ?? {});
        const entity = ids.find((id) => domainOf(id) === "climate") ?? ids.find((id) => domainOf(id) === "water_heater");
        return { entity: entity ?? "" };
    }

    public static getConfigElement(): HTMLElement {
        return document.createElement("thermostat-control-card-editor");
    }

    public setConfig(config: ThermostatControlCardConfig): void {
        if (config.entity && !DOMAINS.includes(domainOf(config.entity))) {
            throw new Error(this.text("card.wrong_kind"));
        }
        if (config.layout && !LAYOUTS.includes(config.layout)) {
            throw new Error(this.text("card.wrong_layout").replace("{layout}", String(config.layout)));
        }
        const groups = Array.isArray(config.groups) ? config.groups : [];
        const lists = {
            ...Object.fromEntries(LISTS.map((option) => [option, config[option]])),
            controls: [config.controls, ...groups.map((group) => group.controls)].find((list) => list && !Array.isArray(list)),
            summary: groups.map((group) => group.summary).find((list) => list && !Array.isArray(list)),
        };
        const wrong = Object.entries(lists).find(([, list]) => list && !Array.isArray(list));
        if (wrong) throw new Error(this.text("card.wrong_list").replace("{option}", wrong[0]));
        if (this.config?.entity !== config.entity) {
            this.forget();
            this.icons = undefined;
            this.iconsFor = undefined;
        }
        // YAML reads a title of only digits as a number.
        this.config = typeof config.title === "number" ? { ...config, title: String(config.title) } : config;
        this.views = [];
    }

    public getCardSize(): number {
        return this.rows();
    }

    public getGridOptions(): Record<string, number> {
        const rows = this.rows();
        return {
            columns: 12,
            min_columns: this.config?.layout === "compact" ? 9 : 12,
            max_columns: 12,
            rows,
            min_rows: rows,
            max_rows: rows,
        };
    }

    private rows(): number {
        const config = this.config;
        const entity = this.entity();
        return rowsOf({
            layout: config?.layout ?? "full",
            header: this.hasHeader(),
            scale: this.shows("scale"),
            modes: this.shows("modes") && (!entity || this.modes(entity).length > 0),
            air: entity ? this.airs(entity).length > 0 : AIR.some((air) => this.shows(air)),
            tiles: config?.controls?.length ?? 0,
            groups: config?.groups?.length ?? 0,
        });
    }

    public connectedCallback(): void {
        super.connectedCallback();
        this.resizes.observe(this);
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        this.resizes.disconnect();
        this.gestures.dispose();
        this.stopFollowing();
        this.dialog()?.close();
        this.drag = undefined;
        this.sendTarget();
        for (const id of [...this.numberTimers.keys()]) this.sendNumber(id);
    }

    /* Reading the entity */

    private text(key: string): string {
        return translate(this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage(), key);
    }

    private entity(): HassEntity | undefined {
        return this.config?.entity ? this.hass?.states[this.config.entity] : undefined;
    }

    private shows(part: Part): boolean {
        return !this.config?.hide?.includes(part);
    }

    private hasHeader(): boolean {
        const config = this.config;
        return typeof config?.title !== "string" || config.title.trim() !== "" || iconModeOf(config) === "auto" || !!config.icon;
    }

    /** A value of the entity's, or the one a change not reported yet gives it. `state` is the state itself. */
    private valueShown(entity: HassEntity, attribute: string): unknown {
        const pending = this.pending.get(`${entity.entity_id}|${attribute}`);
        return pending ? pending.value : actualOf(entity, attribute);
    }

    private modeOf(entity: HassEntity): string {
        return String(this.valueShown(entity, "state"));
    }

    private targets(entity: HassEntity): Targets {
        if (this.drag) return this.drag.targets;
        const targets = targetsOf(entity);
        return Object.fromEntries(Object.keys(targets).map((key) => [key, numberOf(this.valueShown(entity, key))])) as Targets;
    }

    private unit(): string {
        return this.hass?.config?.unit_system?.temperature ?? "°C";
    }

    private current(entity: HassEntity): number | undefined {
        const sensor = this.config?.current_temperature;
        return numberOf(sensor ? this.hass?.states[sensor]?.state : entity.attributes.current_temperature);
    }

    /** The current temperature with the decimals its source gives it, at most one, so 21.0 doesn't turn into 21. */
    private currentText(entity: HassEntity): string {
        const sensor = this.config?.current_temperature;
        const raw = String(sensor ? this.hass?.states[sensor]?.state : entity.attributes.current_temperature);
        const current = this.current(entity);
        return current === undefined ? "–" : this.number(current, Math.min(1, decimalsOf(raw)));
    }

    private watts(): number | undefined {
        const sensor = this.config?.power ? this.hass?.states[this.config.power] : undefined;
        const value = numberOf(sensor?.state);
        return value === undefined ? undefined : value * (sensor!.attributes.unit_of_measurement === "kW" ? 1000 : 1);
    }

    private number(value: number, least: number, most = Math.max(least, 1)): string {
        const language = this.hass?.locale?.language ?? this.hass?.language;
        const key = `${language} ${least} ${most}`;
        let formatter = formatters.get(key);
        if (!formatter) {
            formatter = new Intl.NumberFormat(language, { minimumFractionDigits: least, maximumFractionDigits: most });
            formatters.set(key, formatter);
        }
        return formatter.format(value);
    }

    /** The choices in the config's order, or all of the entity's. One the entity doesn't have is left out. */
    private choices(has: unknown, chosen: Choices | undefined): ChoiceConfig[] {
        const values = Array.isArray(has) ? has.map(String) : [];
        return chosen ? choicesOf(chosen).filter(({ value }) => values.includes(value)) : values.map((value) => ({ value }));
    }

    private modes(entity: HassEntity): ChoiceConfig[] {
        const { hvac_modes, operation_list } = entity.attributes;
        return this.choices(domainOf(entity.entity_id) === "climate" ? hvac_modes : operation_list, this.config?.modes);
    }

    private airChoices(entity: HassEntity, air: Air): ChoiceConfig[] {
        return this.choices(entity.attributes[`${air}s`], this.config?.[CHOICE_OPTIONS[air]]);
    }

    /** The controls the entity has and the config doesn't hide. */
    private airs(entity: HassEntity): Air[] {
        return AIR.filter((air) => this.shows(air) && this.airChoices(entity, air).length > 0);
    }

    private modeColor(entity: HassEntity, mode: string): string {
        if (mode === "off" || !usable(entity) || mode === "unknown") return "var(--secondary-text-color)";
        if (domainOf(entity.entity_id) === "water_heater") return `var(--state-water_heater-${mode}-color, #ff8100)`;
        const fallback: Record<string, string> = { heat: "#ff8100", cool: "#2b9af9", dry: "#efbd07", fan_only: "#00bcd4", auto: "#43a047" };
        return `var(--state-climate-${mode}-color, ${fallback[mode] ?? "#ffa600"})`;
    }

    private modeName(entity: HassEntity, mode: string): string {
        const choice = this.modes(entity).find(({ value }) => value === mode);
        return choice?.name ?? this.hass?.formatEntityState?.(entity, mode) ?? mode;
    }

    private modeIcon(entity: HassEntity, mode: string): string {
        const choice = this.modes(entity).find(({ value }) => value === mode);
        return choice?.icon ?? modeIcon(mode) ?? this.icons?.("operation_mode", mode) ?? "mdi:thermostat";
    }

    private airName(entity: HassEntity, air: Air, value: string): string {
        const choice = this.airChoices(entity, air).find((one) => one.value === value);
        return choice?.name ?? this.hass?.formatEntityAttributeValue?.(entity, air, value) ?? value;
    }

    /** Each position's place, read from all of the entity's names, so that hiding one moves none. */
    private places(entity: HassEntity, air: Air): Map<string, Place> | undefined {
        if (air === "preset_mode") return undefined;
        const names = entity.attributes[`${air}s`];
        const inOrder = this.config?.in_order?.includes(air) ?? false;
        // The order trusted is the config's own where it gives one.
        const listed = inOrder && this.config?.[CHOICE_OPTIONS[air]] ? this.airChoices(entity, air).map(({ value }) => value) : undefined;
        return placesOf(air, listed ?? (Array.isArray(names) ? names.map(String) : []), inOrder);
    }

    private entityName(entity: HassEntity): string {
        const name = this.hass?.formatEntityName?.(entity, [{ type: "device" }, { type: "entity" }]);
        return name || String(entity.attributes.friendly_name ?? entity.entity_id);
    }

    /* Changing things */

    /** Shows a change as made. It goes when the entity reports it or anything else, when the call fails, or in time. */
    private hold(entity: HassEntity, attribute: string, value: unknown, queued = false): void {
        const key = `${entity.entity_id}|${attribute}`;
        const last = this.pending.get(key);
        window.clearTimeout(last?.timer);
        const before = last ? [...last.before, ...(last.queued ? [] : [last.value])] : [actualOf(entity, attribute)];
        this.pending.set(key, { value, before, entity, queued });
        if (!queued) this.expire(key);
        this.requestUpdate();
    }

    private expire(key: string): void {
        const pending = this.pending.get(key);
        if (!pending) return;
        pending.queued = false;
        pending.timer = window.setTimeout(() => this.drop(key), PENDING_MS);
    }

    private drop(key: string): void {
        window.clearTimeout(this.pending.get(key)?.timer);
        if (this.pending.delete(key)) this.requestUpdate();
    }

    private forget(): void {
        for (const key of [...this.pending.keys()]) this.drop(key);
        window.clearTimeout(this.stepTimer);
        this.stepTimer = undefined;
        this.drag = undefined;
    }

    /** Home Assistant tells the user itself when a call fails. The card only takes back what it showed, unless it has changed since. */
    private call(domain: string, service: string, data: Record<string, unknown>, held: string[]): void {
        const sent = held.map((key) => [key, this.pending.get(key)] as const);
        this.hass!.callService(domain, service, data).catch(() => {
            for (const [key, pending] of sent) if (this.pending.get(key) === pending) this.drop(key);
        });
    }

    private setMode(entity: HassEntity, mode: string): void {
        const id = entity.entity_id;
        this.hold(entity, "state", mode);
        if (domainOf(id) === "climate") this.call("climate", "set_hvac_mode", { entity_id: id, hvac_mode: mode }, [`${id}|state`]);
        else this.call("water_heater", "set_operation_mode", { entity_id: id, operation_mode: mode }, [`${id}|state`]);
    }

    private setAir(entity: HassEntity, air: Air, value: string): void {
        this.hold(entity, air, value);
        this.call("climate", `set_${air}`, { entity_id: entity.entity_id, [air]: value }, [`${entity.entity_id}|${air}`]);
        this.back();
    }

    private handleOf(targets: Targets): Handle {
        return targets.temperature !== undefined ? "temperature" : this.chosen;
    }

    private holdTargets(entity: HassEntity, targets: Targets): void {
        for (const [key, value] of Object.entries(targets)) this.hold(entity, key, value, true);
    }

    private step(by: number, handle?: Handle): void {
        const entity = this.entity();
        if (!entity) return;
        const limits = limitsOf(entity, this.unit());
        const targets = this.targets(entity);
        const moves = handle ?? this.handleOf(targets);
        const from = targets[moves];
        if (from === undefined) return;
        this.holdTargets(entity, moved(targets, moves, from + by * limits.step, limits));
        window.clearTimeout(this.stepTimer);
        this.stepTimer = window.setTimeout(() => this.sendTarget(), STEP_DELAY_MS);
    }

    /** Sends the targets waiting. Two go together, as Home Assistant takes them only so. */
    private sendTarget(): void {
        window.clearTimeout(this.stepTimer);
        this.stepTimer = undefined;
        const entity = this.entity();
        if (!entity) return;
        const keys = Object.keys(targetsOf(entity)).map((attribute) => `${entity.entity_id}|${attribute}`);
        if (!keys.some((key) => this.pending.get(key)?.queued)) return;
        const targets = Object.fromEntries(keys.map((key) => [key.split("|")[1], this.pending.get(key)?.value]));
        keys.forEach((key) => this.expire(key));
        this.call(domainOf(entity.entity_id), "set_temperature", { entity_id: entity.entity_id, ...targets }, keys);
    }

    /* The scale */

    private valueAt(event: PointerEvent, limits: Limits): number {
        const track = this.renderRoot.querySelector(".track")!.getBoundingClientRect();
        return snap(limits.min + ((event.clientX - track.left) / track.width) * (limits.max - limits.min), limits);
    }

    private scaleDown = (event: PointerEvent): void => {
        const entity = this.entity();
        if (!entity || event.button > 0 || !usable(entity)) return;
        const targets = this.targets(entity);
        const value = this.valueAt(event, limitsOf(entity, this.unit()));
        const { target_temp_low: low, target_temp_high: high } = targets;
        let handle: Handle = "temperature";
        if (targets.temperature === undefined) {
            if (low === undefined || high === undefined) return;
            // The nearer of the two, and of two in one place the one on the pointer's side.
            handle = value - low < high - value || (low === high && value < low) ? "target_temp_low" : "target_temp_high";
            this.chosen = handle;
        }
        const scale = event.currentTarget as HTMLElement;
        scale.setPointerCapture?.(event.pointerId);
        this.drag = { handle, pointer: event.pointerId, x: event.clientX, moving: event.pointerType !== "touch", targets };
        if (this.drag.moving) this.scaleMove(event);
    };

    private scaleMove = (event: PointerEvent): void => {
        const entity = this.entity();
        const drag = this.drag;
        if (!entity || !drag || drag.pointer !== event.pointerId) return;
        if (!drag.moving && Math.abs(event.clientX - drag.x) < TOUCH_SLACK_PX) return;
        const limits = limitsOf(entity, this.unit());
        this.drag = { ...drag, moving: true, targets: moved(drag.targets, drag.handle, this.valueAt(event, limits), limits) };
    };

    private scaleUp = (): void => {
        const entity = this.entity();
        const drag = this.drag;
        this.drag = undefined;
        if (!entity || !drag?.moving) return;
        this.holdTargets(entity, drag.targets);
        this.sendTarget();
    };

    /** The browser took the touch to scroll the page: the target stays. */
    private scaleCancel = (): void => {
        this.drag = undefined;
    };

    private scaleKey(event: KeyboardEvent, handle: Handle): void {
        const steps: Record<string, number> = {
            ArrowRight: 1,
            ArrowUp: 1,
            ArrowLeft: -1,
            ArrowDown: -1,
            PageUp: PAGE_STEPS,
            PageDown: -PAGE_STEPS,
            Home: -Infinity,
            End: Infinity,
        };
        const by = steps[event.key];
        if (by === undefined) return;
        event.preventDefault();
        if (handle !== "temperature") this.chosen = handle;
        if (Number.isFinite(by)) {
            this.step(by, handle);
            return;
        }
        const entity = this.entity()!;
        const limits = limitsOf(entity, this.unit());
        this.step((by < 0 ? limits.min - limits.max : limits.max - limits.min) / limits.step, handle);
    }

    /* The user's own controls */

    private controlAt(group: number, index: number): ControlConfig | undefined {
        return controlsOf(group < 0 ? this.config?.controls : this.config?.groups?.[group]?.controls)[index];
    }

    private changeControl(entity: HassEntity, value?: string | number): void {
        const { domain, service, data } = callFor(entity, value, String(this.valueShown(entity, "state")));
        const shown = service === "turn_on" ? "on" : service === "turn_off" ? "off" : value;
        const held = value !== undefined || domain === "homeassistant";
        if (held) this.hold(entity, "state", String(shown));
        this.call(domain, service, data, held ? [`${entity.entity_id}|state`] : []);
    }

    private stepNumber(entity: HassEntity, by: number): void {
        const id = entity.entity_id;
        const from = numberOf(this.valueShown(entity, "state")) ?? numberOf(entity.attributes.min) ?? 0;
        this.hold(entity, "state", String(numberWithin(entity, from + by * (numberOf(entity.attributes.step) ?? 1))), true);
        window.clearTimeout(this.numberTimers.get(id));
        this.numberTimers.set(
            id,
            window.setTimeout(() => this.sendNumber(id), STEP_DELAY_MS),
        );
    }

    private sendNumber(id: string): void {
        window.clearTimeout(this.numberTimers.get(id));
        this.numberTimers.delete(id);
        const entity = this.hass?.states[id];
        const value = numberOf(this.pending.get(`${id}|state`)?.value);
        if (entity && value !== undefined) this.changeControl(entity, value);
    }

    /** A value typed. One that isn't a number, or that the entity wouldn't take, puts the field back. */
    private typeNumber(entity: HassEntity, field: HTMLInputElement): void {
        window.clearTimeout(this.numberTimers.get(entity.entity_id));
        this.numberTimers.delete(entity.entity_id);
        const typed = numberOf(field.value.trim().replace(",", "."));
        if (typed === undefined) {
            field.value = this.numberText(entity);
            return;
        }
        const value = numberWithin(entity, typed);
        this.changeControl(entity, value);
        field.value = this.numberText(entity);
    }

    private numberText(entity: HassEntity): string {
        const value = numberOf(this.valueShown(entity, "state"));
        const least = decimalsOf(numberOf(entity.attributes.step) ?? 1);
        return value === undefined ? "" : this.number(value, least, Math.max(least, 2));
    }

    private controlName(control: ControlConfig, entity: HassEntity | undefined): string {
        return control.name || (entity ? this.ownName(entity) : "");
    }

    /** A control whose entity isn't there: its own name if it has one, and the entity's ID behind a button. */
    private missingControl(control: ControlConfig, classes: string): TemplateResult {
        const gone = this.text("card.missing_short");
        return html`<div class=${classes}>
            <ha-icon icon=${control.icon || "mdi:help-circle-outline"}></ha-icon>
            <span class="control-name" title=${control.name || gone}>${control.name || gone}</span>
            ${control.name ? html`<span class="gone">${gone}</span>` : nothing} ${control.entity ? idsInfo([control.entity]) : nothing}
        </div>`;
    }

    /** An entity's own name without its device's, as the card is mostly about one device. */
    private ownName(entity: HassEntity): string {
        return this.hass?.formatEntityName?.(entity, [{ type: "entity" }]) || this.entityName(entity);
    }

    private stateText(entity: HassEntity): string {
        const value = String(this.valueShown(entity, "state"));
        return this.hass?.formatEntityState?.(entity, value) ?? value;
    }

    private controlIcon(control: ControlConfig, entity: HassEntity | undefined): TemplateResult {
        return control.icon
            ? html`<ha-icon icon=${control.icon}></ha-icon>`
            : html`<ha-state-icon .hass=${this.hass} .stateObj=${entity}></ha-state-icon>`;
    }

    /* The dialog */

    private dialog(): HTMLDialogElement | null {
        return this.renderRoot?.querySelector<HTMLDialogElement>("dialog") ?? null;
    }

    private show(view: View): void {
        this.views = [...this.views, view];
    }

    private back(): void {
        this.views = this.views.slice(0, -1);
    }

    private readonly closed = (): void => {
        this.stopFollowing();
        this.views = [];
    };

    private readonly dialogClicked = (event: MouseEvent): void => {
        const dialog = event.currentTarget as HTMLDialogElement;
        if (event.target !== dialog) return;
        const box = dialog.getBoundingClientRect();
        const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
        if (!inside) dialog.close();
    };

    /** Over the card, or under a compact one when there is room, so its two lines stay in view. */
    private readonly place = (): void => {
        const dialog = this.dialog();
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (!dialog?.open || !card) return;
        placeDialog(dialog, card);
        if (this.config?.layout === "compact") {
            const top = card.getBoundingClientRect().bottom + 4;
            if (top + dialog.offsetHeight <= window.innerHeight - 8) dialog.style.top = `${top}px`;
        }
    };

    private readonly dialogResizes = new ResizeObserver(this.place);

    private follow(dialog: HTMLDialogElement): void {
        this.dialogResizes.observe(dialog);
        window.addEventListener("resize", this.place);
        window.addEventListener("scroll", this.place, true);
    }

    private stopFollowing(): void {
        this.dialogResizes.disconnect();
        window.removeEventListener("resize", this.place);
        window.removeEventListener("scroll", this.place, true);
    }

    /* Updating */

    protected shouldUpdate(changed: PropertyValues): boolean {
        if (changed.size !== 1 || !changed.has("hass") || !this.config) return true;
        const before = changed.get("hass") as HomeAssistant | undefined;
        // The functions are new ones once the translations they use have loaded.
        if (!before || before.locale !== this.hass?.locale || before.formatEntityState !== this.hass?.formatEntityState) return true;
        return this.watched().some((id) => before.states[id] !== this.hass?.states[id]);
    }

    private watched(): string[] {
        const config = this.config!;
        const controls = [config.controls, ...(config.groups ?? []).map((group) => group.controls)].flatMap(controlsOf);
        return [
            config.entity,
            config.current_temperature,
            config.power,
            config.status,
            ...(config.groups ?? []).flatMap((group) => group.summary ?? []),
            ...controls.map(({ entity }) => entity),
        ].filter((id): id is string => !!id);
    }

    protected willUpdate(): void {
        for (const [key, pending] of this.pending) {
            const [id, attribute] = key.split("|") as [string, string];
            const entity = this.hass?.states[id];
            if (pending.queued || !entity) continue;
            const actual = actualOf(entity, attribute);
            // Back at the value the entity still has, with the change before it on its way: not a report yet.
            if (entity === pending.entity && pending.before.length > 1) continue;
            if (String(actual) === String(pending.value) || !pending.before.some((value) => String(value) === String(actual))) {
                window.clearTimeout(pending.timer);
                this.pending.delete(key);
            }
        }
        const entity = this.entity();
        if (entity && this.hass && this.iconsFor !== entity.entity_id) {
            this.iconsFor = entity.entity_id;
            void readIcons(this.hass, entity).then((icons) => {
                if (this.iconsFor === entity.entity_id) this.icons = icons;
            });
        }
    }

    protected updated(): void {
        const dialog = this.dialog();
        if (dialog && this.views.length && !dialog.open) {
            dialog.showModal();
            this.follow(dialog);
        } else if (dialog?.open && !this.views.length) {
            dialog.close();
        }
        if (dialog?.open) {
            markBar(this, dialog.querySelector<HTMLElement>(".look-scroll"));
            this.place();
        }
        this.fit();
    }

    /** Names every mode where all of the names fit, and otherwise only the chosen one. */
    private fit(): void {
        this.classList.toggle("narrow", this.offsetWidth > 0 && this.offsetWidth < 400);
        for (const tray of this.renderRoot.querySelectorAll<HTMLElement>(".modes")) {
            const buttons = [...tray.querySelectorAll<HTMLElement>("button")];
            if (!tray.clientWidth || !buttons.length) continue;
            // The tray's padding and the gaps between the buttons are 3 px, and a button's icon, gap and air 35 px.
            const room = (tray.clientWidth - 3 * (buttons.length + 1)) / buttons.length - 35;
            const widest = Math.max(...buttons.map((button) => button.querySelector<HTMLElement>(".label")!.scrollWidth));
            tray.classList.toggle("named", widest * 1.04 <= room);
        }
        const more = this.renderRoot.querySelector<HTMLElement>(".more");
        if (!more) return;
        // What goes first when the room runs out: the mode's name, then the drawings from the last one.
        const parts = [...more.querySelectorAll(".picture"), more.querySelector(".mode-name")!];
        parts.forEach((part) => part.classList.remove("out"));
        while (more.scrollWidth > more.clientWidth && parts.length) parts.pop()!.classList.add("out");
    }

    private fire(type: string, detail: object): void {
        this.dispatchEvent(new CustomEvent(type, { bubbles: true, composed: true, detail }));
    }

    private moreInfo(entityId: string): void {
        this.fire("hass-more-info", { entityId });
    }

    /* Drawing */

    protected render(): TemplateResult | typeof nothing {
        const config = this.config;
        if (!config || !this.hass) return nothing;
        const height = `height: ${heightOf(this.rows())}px`;
        const entity = this.entity();
        if (!entity) {
            const name = config.title?.trim();
            const icon = iconModeOf(config) === "custom" ? config.icon : undefined;
            return html`<ha-card style=${height}>
                ${
                    name || icon
                        ? html`<div class="look-header">
                              ${icon ? html`<span class="look-disc"><ha-icon icon=${icon}></ha-icon></span>` : nothing}
                              ${name ? html`<div class="look-title" title=${name}>${name}</div>` : nothing}
                          </div>`
                        : nothing
                }
                ${
                    config.entity
                        ? problem("missing", this.text("card.missing"), { ids: [config.entity] })
                        : problem("setup", this.text("card.choose"))
                }
            </ha-card>`;
        }
        const compact = config.layout === "compact";
        const color = this.modeColor(entity, this.modeOf(entity));
        return html`<ha-card class=${compact ? "compact" : "look-dims"} style="${height}; --mode: ${color}">
            ${this.hasHeader() ? this.header(entity, compact) : nothing} ${compact ? this.line(entity) : this.full(entity)}
            <dialog class="look-dialog" aria-label=${this.viewTitle(entity)} @close=${this.closed} @click=${this.dialogClicked}>
                ${this.views.length ? this.dialogContent(entity) : nothing}
            </dialog>
        </ha-card>`;
    }

    private header(entity: HassEntity, compact: boolean): TemplateResult {
        const config = this.config!;
        const name = (config.title ?? this.entityName(entity)).trim();
        const mode = this.modeOf(entity);
        const icon = iconModeOf(config) === "custom" ? config.icon : this.modeIcon(entity, mode);
        const colored = config.icon_color !== false ? "--look-state: var(--mode)" : "";
        const tappable = isTappable(config);
        const title = html`${icon ? html`<span class="look-disc" style=${colored}><ha-icon icon=${icon}></ha-icon></span>` : nothing}
            <span class="look-title" title=${name}>${name}</span>`;
        const status = this.status();
        const sub = compact && status ? status : entity.attributes.assumed_state ? this.text("card.assumed") : "";
        const current = this.current(entity);
        return html`<div class="look-header">
                ${
                    tappable
                        ? html`<button
                              class="name"
                              aria-label=${name || this.entityName(entity)}
                              @pointerdown=${(event: PointerEvent) => this.gestures.pointerDown(event)}
                              @pointerup=${() => this.gestures.pointerUp()}
                              @pointercancel=${() => this.gestures.pointerUp()}
                              @click=${() => this.gestures.click()}
                          >
                              ${title}
                          </button>`
                        : html`<div class="name">${title}</div>`
                }
                ${
                    compact
                        ? current === undefined
                            ? nothing
                            : html`<span class="reading" title=${this.text("card.current")}
                                  >${this.currentText(entity)}<small> ${this.unit()}</small></span
                              >`
                        : this.pill(entity, status)
                }
            </div>
            <div class="look-sub sub ${compact && status ? "warns" : ""}" title=${sub || nothing}>${sub}</div>`;
    }

    /** The status entity's state while it isn't the normal one. */
    private status(): string | undefined {
        const id = this.config?.status;
        const entity = id ? this.hass?.states[id] : undefined;
        if (!entity || ["unavailable", "unknown", this.config?.status_normal].includes(entity.state)) return undefined;
        return this.stateText(entity);
    }

    /** What the device is doing, the mode when that isn't known, or the status in their place. */
    private pill(entity: HassEntity, status: string | undefined): TemplateResult {
        if (status) return html`<span class="pill" style="--tone: var(--warning-color, #ffa600)" title=${status}>${status}</span>`;
        const mode = this.modeOf(entity);
        const own = entity.attributes.hvac_action;
        let action = doing(mode, own ? String(own) : undefined, this.watts(), this.config?.power_limit ?? DEFAULT_POWER_LIMIT);
        // A water heater that draws power is heating, whatever its mode is called.
        if (action === "running" && domainOf(entity.entity_id) === "water_heater") action = "heating";
        const known = action !== undefined && action in ACTION_MODES;
        const text = known
            ? this.text(`action.${action}`)
            : action
              ? (this.hass?.formatEntityAttributeValue?.(entity, "hvac_action", action) ?? action)
              : this.modeName(entity, mode);
        const toned = known ? ACTION_MODES[action!] : mode;
        const tone = action === "running" ? "var(--mode)" : toned ? this.modeColor(entity, toned) : "var(--secondary-text-color)";
        return html`<span class="pill" style="--tone: ${tone}" title=${text}>${text}</span>`;
    }

    private full(entity: HassEntity): TemplateResult {
        const config = this.config!;
        const dim = this.modeOf(entity) === "off" ? "dim" : "";
        const controls = controlsOf(config.controls);
        const airs = this.airs(entity);
        return html`<div class="body">
            <i></i>${this.numbers(entity, dim)} ${this.shows("scale") ? this.scale(entity, dim) : nothing}
            ${this.shows("modes") && this.modes(entity).length ? html`<i></i>${this.modeTray(entity)}` : nothing}
            ${airs.length ? html`<i></i>${this.airTiles(entity, airs, dim)}` : nothing}
            ${controls.length ? html`<i></i>${this.controlTiles(controls)}` : nothing}
            ${(config.groups ?? []).map((group, index) => html`<i></i>${this.groupLine(group, index)}`)}
        </div>`;
    }

    private stepButton(entity: HassEntity, by: 1 | -1): TemplateResult {
        const targets = this.targets(entity);
        const value = targets[this.handleOf(targets)];
        const { min, max } = limitsOf(entity, this.unit());
        const label = this.text(by > 0 ? "card.raise" : "card.lower");
        return html`<button
            class="round"
            aria-label=${label}
            title=${label}
            ?disabled=${!usable(entity) || value === undefined || (by > 0 ? value >= max : value <= min)}
            @click=${() => this.step(by)}
        >
            <ha-icon icon=${by > 0 ? "mdi:plus" : "mdi:minus"}></ha-icon>
        </button>`;
    }

    /** The target as the big number and the current temperature under it, or the other way round. */
    private numbers(entity: HassEntity, dim: string): TemplateResult {
        const targets = this.targets(entity);
        const current = this.current(entity);
        const decimals = decimalsOf(limitsOf(entity, this.unit()).step);
        const shown = (Object.keys(targets) as Handle[]).map((handle) => ({ handle, text: this.number(targets[handle]!, decimals) }));
        const currentText = this.currentText(entity);
        const targetText = shown.map(({ text }) => text).join(" – ");
        const unit = html`<small>${this.unit()}</small>`;
        let big: TemplateResult;
        let under: TemplateResult;
        if (!shown.length) {
            big = html`<span title=${this.text("card.current")}>${currentText}</span>${unit}`;
            under = html`${usable(entity) ? this.text("card.no_target") : ""}`;
        } else if (this.config?.current_primary) {
            big = html`<span title=${this.text("card.current")}>${currentText}</span>${unit}`;
            under = html`<ha-icon icon="mdi:target"></ha-icon><span title=${this.text("card.target")}>${targetText} ${this.unit()}</span>`;
        } else {
            big = html`${
                shown.length > 1
                    ? shown.map(
                          ({ handle, text }) =>
                              html`<button
                                  class="pick ${handle === this.chosen ? "on" : ""}"
                                  aria-pressed=${handle === this.chosen ? "true" : "false"}
                                  title=${this.text(`card.${handle}`)}
                                  @click=${() => (this.chosen = handle)}
                              >
                                  ${text}
                              </button>`,
                      )
                    : html`<span title=${this.text("card.target")}>${shown[0]!.text}</span>`
            }${unit}`;
            under =
                current === undefined
                    ? html``
                    : html`<ha-icon icon="mdi:thermometer"></ha-icon
                          ><span title=${this.text("card.current")}>${currentText} ${this.unit()}</span>`;
        }
        return html`<div class="numbers ${dim}">
            ${this.stepButton(entity, -1)}
            <div class="number">
                <div class="big ${shown.length > 1 && !this.config?.current_primary ? "two" : ""}">${big}</div>
                <div class="under">${under}</div>
            </div>
            ${this.stepButton(entity, 1)}
        </div>`;
    }

    private scale(entity: HassEntity, dim: string): TemplateResult {
        const limits = limitsOf(entity, this.unit());
        const targets = this.targets(entity);
        const current = this.current(entity);
        const stretch = this.modeOf(entity) === "off" ? undefined : stretchOf(targets, current, limits);
        const at = (value: number) => `left: ${placeOn(value, limits) * 100}%`;
        const decimals = decimalsOf(limits.step);
        const still = !usable(entity);
        return html`<div
            class="scale ${dim} ${this.drag ? "dragging" : ""} ${still ? "still" : ""}"
            @pointerdown=${this.scaleDown}
            @pointermove=${this.scaleMove}
            @pointerup=${this.scaleUp}
            @pointercancel=${this.scaleCancel}
        >
            <div class="bed"></div>
            <div class="track">
                ${
                    stretch
                        ? html`<div class="stretch" style="left: ${stretch[0] * 100}%; width: ${(stretch[1] - stretch[0]) * 100}%"></div>`
                        : nothing
                }
                ${current === undefined ? nothing : html`<div class="now" style=${at(current)}></div>`}
                ${(Object.keys(targets) as Handle[]).map((handle) => {
                    const value = targets[handle]!;
                    return html`<div
                        class="handle ${handle}"
                        style=${at(value)}
                        role="slider"
                        tabindex=${still ? -1 : 0}
                        aria-label=${this.text(handle === "temperature" ? "card.target" : `card.${handle}`)}
                        aria-valuemin=${limits.min}
                        aria-valuemax=${limits.max}
                        aria-valuenow=${value}
                        aria-valuetext="${this.number(value, decimals)} ${this.unit()}"
                        aria-disabled=${still ? "true" : "false"}
                        @keydown=${(event: KeyboardEvent) => !still && this.scaleKey(event, handle)}
                    ></div>`;
                })}
                ${ticksOf(limits).map((tick) => html`<span class="tick" style=${at(tick)}>${tick}</span>`)}
            </div>
        </div>`;
    }

    private modeTray(entity: HassEntity): TemplateResult {
        const now = this.modeOf(entity);
        return html`<div class="modes" role="group" aria-label=${this.text("card.mode")}>
            ${this.modes(entity).map(({ value }) => {
                const name = this.modeName(entity, value);
                const on = value === now;
                return html`<button
                    class=${on ? "on" : ""}
                    style="--tone: ${this.modeColor(entity, value)}"
                    aria-pressed=${on ? "true" : "false"}
                    aria-label=${name}
                    title=${name}
                    ?disabled=${!usable(entity)}
                    @click=${() => !on && this.setMode(entity, value)}
                >
                    <ha-icon icon=${this.modeIcon(entity, value)}></ha-icon><span class="label">${name}</span>
                </button>`;
            })}
        </div>`;
    }

    /** A choice's drawing, or its icon where it has no place to draw. A control with unknown names has neither. */
    private airPicture(entity: HassEntity, air: Air, value: string): TemplateResult | typeof nothing {
        const choice = this.airChoices(entity, air).find((one) => one.value === value);
        const icon = choice?.icon ?? (air === "preset_mode" ? (this.icons?.(air, value) ?? "mdi:tune-variant") : undefined);
        if (icon) return html`<ha-icon class="picture" icon=${icon}></ha-icon>`;
        const places = this.places(entity, air);
        const place = places?.get(value);
        if (!place || air === "preset_mode") return nothing;
        const speeds = [...places!.values()].filter(({ kind }) => kind === "at").length;
        return html`<svg class="picture" viewBox="0 0 40 24" aria-hidden="true">${drawing(air, place, speeds)}</svg>`;
    }

    private airTitle(air: Air): string {
        return this.text(`air.${air}`);
    }

    private airTiles(entity: HassEntity, airs: Air[], dim: string): TemplateResult {
        return html`<div class="air ${dim}">
            ${airs.map((air) => {
                const now = this.valueShown(entity, air);
                const value = now === undefined || now === null ? "" : String(now);
                const picture = value ? this.airPicture(entity, air, value) : nothing;
                const name = value ? this.airName(entity, air, value) : "–";
                const title = this.airTitle(air);
                return html`<button
                    class="tile"
                    title="${title}: ${name}"
                    aria-haspopup="dialog"
                    ?disabled=${!usable(entity)}
                    @click=${() => this.show({ kind: "air", air })}
                >
                    ${picture === nothing ? html`<span class="what">${title}</span>` : picture}
                    <span class="value">${name}</span>
                </button>`;
            })}
        </div>`;
    }

    private controlTiles(controls: ControlConfig[]): TemplateResult {
        return html`<div class="controls">
            ${controls.map((control, index) => {
                const entity = this.hass!.states[control.entity];
                if (!entity) return this.missingControl(control, "control kind-value");
                const kind = kindOf(control);
                const name = this.controlName(control, entity);
                const on = kind === "toggle" && this.valueShown(entity, "state") === "on";
                const value = (kind === "toggle" || kind === "button") && usable(entity) ? "" : this.stateText(entity);
                const press = () => {
                    if (kind === "toggle" || kind === "button") this.changeControl(entity);
                    else if (kind === "value") this.moreInfo(control.entity);
                    else this.show({ kind: "control", group: -1, index });
                };
                return html`<button
                    class="control kind-${kind} ${on ? "on" : ""}"
                    title="${name}${value ? `: ${value}` : ""}"
                    aria-pressed=${kind === "toggle" ? (on ? "true" : "false") : nothing}
                    ?disabled=${kind !== "value" && !usable(entity)}
                    @click=${press}
                >
                    ${this.controlIcon(control, entity)}<span class="control-name">${name}</span>${value ? html`<b>${value}</b>` : nothing}
                </button>`;
            })}
        </div>`;
    }

    private groupName(group: GroupConfig): string {
        return group.name || this.text("card.group");
    }

    private groupLine(group: GroupConfig, index: number): TemplateResult {
        const summary = (group.summary ?? [])
            .map((id) => this.hass!.states[id])
            .filter((entity): entity is HassEntity => !!entity)
            .map((entity) => this.stateText(entity))
            .join(", ");
        return html`<button class="group" aria-haspopup="dialog" @click=${() => this.show({ kind: "group", group: index })}>
            <ha-icon icon=${group.icon || "mdi:tune-variant"}></ha-icon>
            <span class="control-name" title=${this.groupName(group)}>${this.groupName(group)}</span>
            <span class="summary" title=${summary || nothing}>${summary}</span>
            <ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>
        </button>`;
    }

    /** The compact layout's second line: the target, and a button that opens the rest. */
    private line(entity: HassEntity): TemplateResult {
        const targets = this.targets(entity);
        const decimals = decimalsOf(limitsOf(entity, this.unit()).step);
        const shown = (Object.keys(targets) as Handle[]).map((handle) => this.number(targets[handle]!, decimals));
        const mode = this.modeOf(entity);
        const airs = this.airs(entity).filter((air) => air !== "preset_mode");
        return html`<div class="line">
            ${this.stepButton(entity, -1)}
            <span class="target ${shown.length > 1 ? "two" : ""}" title=${this.text("card.target")}>${shown.join("–") || "–"}</span>
            ${this.stepButton(entity, 1)}
            <button class="more" aria-haspopup="dialog" aria-label=${this.text("card.more")} @click=${() => this.show({ kind: "all" })}>
                <span class="mode"
                    ><ha-icon icon=${this.modeIcon(entity, mode)}></ha-icon
                    ><span class="mode-name">${this.modeName(entity, mode)}</span></span
                >
                ${airs.map((air) => this.airPicture(entity, air, String(this.valueShown(entity, air) ?? "")))}
                <ha-icon class="chevron" icon="mdi:chevron-down"></ha-icon>
            </button>
        </div>`;
    }

    private viewTitle(entity: HassEntity): string {
        const view = this.views.at(-1);
        if (view?.kind === "air") return this.airTitle(view.air);
        if (view?.kind === "group") return this.groupName(this.config?.groups?.[view.group] ?? {});
        if (view?.kind === "control") {
            const control = this.controlAt(view.group, view.index);
            return control ? this.controlName(control, this.hass?.states[control.entity]) : "";
        }
        return this.config?.title?.trim() || this.entityName(entity);
    }

    private dialogContent(entity: HassEntity): TemplateResult {
        const view = this.views.at(-1)!;
        return html`<div class="dialog-head">
                <span title=${this.viewTitle(entity)}>${this.viewTitle(entity)}</span>
                <button class="close" aria-label=${this.text("card.close")} title=${this.text("card.close")} @click=${() => this.back()}>
                    <ha-icon icon="mdi:close"></ha-icon>
                </button>
            </div>
            <div class="dialog-body look-scroll">${this.viewContent(entity, view)}</div>`;
    }

    private viewContent(entity: HassEntity, view: View): TemplateResult | typeof nothing {
        if (view.kind === "air") return this.picker(entity, view.air);
        if (view.kind === "group") {
            return this.controlRows(controlsOf(this.config?.groups?.[view.group]?.controls));
        }
        if (view.kind === "control") {
            const control = this.controlAt(view.group, view.index);
            return control ? this.controlRows([control]) : nothing;
        }
        const controls = controlsOf(this.config?.controls);
        const airs = this.airs(entity);
        return html`${this.shows("modes") ? this.modeTray(entity) : nothing} ${airs.length ? this.airTiles(entity, airs, "") : nothing}
        ${controls.length ? this.controlTiles(controls) : nothing}
        ${(this.config?.groups ?? []).map(
            (group) =>
                html`<div class="panel">
                    <div class="panel-name">${this.groupName(group)}</div>
                    ${this.controlRows(controlsOf(group.controls))}
                </div>`,
        )}`;
    }

    private picker(entity: HassEntity, air: Air): TemplateResult {
        const now = String(this.valueShown(entity, air));
        return html`<div class="choices">
            ${this.airChoices(entity, air).map(({ value }) => {
                const picture = this.airPicture(entity, air, value);
                const name = this.airName(entity, air, value);
                return html`<button
                    class="tile ${picture === nothing ? "word" : ""} ${value === now ? "on" : ""}"
                    aria-pressed=${value === now ? "true" : "false"}
                    title=${name}
                    ?disabled=${!usable(entity)}
                    @click=${() => this.setAir(entity, air, value)}
                >
                    ${picture}<span class="value">${name}</span>
                </button>`;
            })}
        </div>`;
    }

    private controlRows(controls: ControlConfig[]): TemplateResult {
        if (!controls.length) return nothingToShow("mdi:tune-variant", this.text("card.group_empty"));
        return html`<div class="rows">${controls.map((control) => this.controlRow(control))}</div>`;
    }

    private controlRow(control: ControlConfig): TemplateResult {
        const entity = this.hass!.states[control.entity];
        if (!entity) return this.missingControl(control, "row");
        const name = this.controlName(control, entity);
        return html`<div class="row">
            ${this.controlIcon(control, entity)}
            <button class="control-name" title=${name} @click=${() => this.moreInfo(control.entity)}>${name}</button>
            ${this.rowControl(control, entity, name)}
        </div>`;
    }

    private rowControl(control: ControlConfig, entity: HassEntity, name: string): TemplateResult {
        const kind = kindOf(control);
        if (kind === "value" || !usable(entity)) {
            const text = this.stateText(entity);
            return html`<span class="row-value" title=${text}>${text}</span>`;
        }
        const now = String(this.valueShown(entity, "state"));
        if (kind === "toggle") {
            return html`<button
                class="switch ${now === "on" ? "on" : ""}"
                role="switch"
                aria-checked=${now === "on" ? "true" : "false"}
                aria-label=${name}
                @click=${() => this.changeControl(entity)}
            ></button>`;
        }
        if (kind === "button") {
            return html`<button class="press" @click=${() => this.changeControl(entity)}>${this.text("card.press")}</button>`;
        }
        if (kind === "select") {
            const options = Array.isArray(entity.attributes.options) ? entity.attributes.options.map(String) : [];
            return html`<select
                class="field"
                aria-label=${name}
                @change=${(event: Event) => this.changeControl(entity, (event.target as HTMLSelectElement).value)}
            >
                ${options.includes(now) ? nothing : html`<option value="" selected disabled>–</option>`}
                ${options.map(
                    (option) =>
                        html`<option value=${option} .selected=${option === now}>
                            ${this.hass?.formatEntityState?.(entity, option) ?? option}
                        </option>`,
                )}
            </select>`;
        }
        if (kind === "text") {
            const { min, max, pattern, mode } = entity.attributes;
            return html`<input
                class="field text"
                type=${mode === "password" ? "password" : "text"}
                aria-label=${name}
                minlength=${numberOf(min) ?? nothing}
                maxlength=${numberOf(max) ?? nothing}
                pattern=${pattern ? String(pattern) : nothing}
                .value=${now === "unknown" ? "" : now}
                @keydown=${blurOnEnter}
                @change=${(event: Event) => this.typeText(entity, event.target as HTMLInputElement)}
            />`;
        }
        const step = (by: 1 | -1) =>
            html`<button
                class="round small"
                aria-label=${this.text(by > 0 ? "card.more_of" : "card.less_of")}
                @click=${() => this.stepNumber(entity, by)}
            >
                <ha-icon icon=${by > 0 ? "mdi:plus" : "mdi:minus"}></ha-icon>
            </button>`;
        return html`<span class="stepper"
            >${step(-1)}<input
                class="field number-field"
                inputmode="decimal"
                aria-label=${name}
                .value=${this.numberText(entity)}
                @keydown=${blurOnEnter}
                @change=${(event: Event) => this.typeNumber(entity, event.target as HTMLInputElement)}
            />${entity.attributes.unit_of_measurement ? html`<small>${entity.attributes.unit_of_measurement}</small>` : nothing}${step(1)}</span
        >`;
    }

    /** A text the entity wouldn't take, by its length or its pattern, puts the field back. */
    private typeText(entity: HassEntity, field: HTMLInputElement): void {
        const least = numberOf(entity.attributes.min) ?? 0;
        if (!field.checkValidity() || field.value.length < least) {
            field.value = String(this.valueShown(entity, "state"));
            return;
        }
        this.changeControl(entity, field.value);
    }
}

function actualOf(entity: HassEntity, attribute: string): unknown {
    return attribute === "state" ? entity.state : entity.attributes[attribute];
}

function blurOnEnter(event: KeyboardEvent): void {
    if (event.key === "Enter") (event.target as HTMLElement).blur();
}

declare global {
    interface HTMLElementTagNameMap {
        "thermostat-control-card": ThermostatControlCard;
    }
}
