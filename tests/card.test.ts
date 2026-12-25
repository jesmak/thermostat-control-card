import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { partsOffered, tidyConfig, withChoices } from "../src/editor";
import type { HassEntity, HomeAssistant } from "../src/hass";
import "../src/thermostat-control-card";
import type { ThermostatControlCard } from "../src/thermostat-control-card";
import type { ThermostatControlCardConfig } from "../src/types";

const ID = "climate.example";

const thermostat = (attributes: Record<string, unknown> = {}, state = "heat"): HassEntity => ({
    entity_id: ID,
    state,
    attributes: {
        friendly_name: "Example",
        hvac_modes: ["off", "heat", "cool"],
        fan_modes: ["auto", "low", "high"],
        fan_mode: "low",
        min_temp: 16,
        max_temp: 30,
        target_temp_step: 0.5,
        temperature: 21,
        current_temperature: 19.5,
        ...attributes,
    },
});

const callService = vi.fn<HomeAssistant["callService"]>();

const hassOf = (...entities: HassEntity[]): HomeAssistant => ({
    states: Object.fromEntries(entities.map((entity) => [entity.entity_id, entity])),
    language: "en",
    callService,
});

async function cardWith(hass: HomeAssistant, config: Partial<ThermostatControlCardConfig> = {}): Promise<ThermostatControlCard> {
    const card = document.createElement("thermostat-control-card");
    card.setConfig({ type: "custom:thermostat-control-card", entity: ID, ...config });
    card.hass = hass;
    document.body.append(card);
    await card.updateComplete;
    return card;
}

const find = <T extends HTMLElement>(card: ThermostatControlCard, selector: string) => card.shadowRoot!.querySelector<T>(selector)!;
const raise = (card: ThermostatControlCard) => find(card, ".numbers .round:last-child").click();
const big = (card: ThermostatControlCard) => find(card, ".big").textContent!.replace(/\s+/g, "");

beforeEach(() => {
    vi.useFakeTimers();
    callService.mockReset().mockResolvedValue(undefined);
});

afterEach(() => {
    document.body.replaceChildren();
    vi.useRealTimers();
});

describe("the target", () => {
    it("is sent once, a second after the last of several presses, and shown at once", async () => {
        const card = await cardWith(hassOf(thermostat()));
        for (let press = 0; press < 3; press++) {
            vi.advanceTimersByTime(600);
            raise(card);
        }
        await card.updateComplete;
        expect(big(card)).toBe("22.5°C");
        vi.advanceTimersByTime(900);
        expect(callService).not.toHaveBeenCalled();
        vi.advanceTimersByTime(200);
        expect(callService.mock.calls).toEqual([["climate", "set_temperature", { entity_id: ID, temperature: 22.5 }]]);
    });

    it("holds while the entity reports other news, and goes when it reports another target", async () => {
        const card = await cardWith(hassOf(thermostat()));
        find(card, ".numbers .round:last-child").click();
        vi.advanceTimersByTime(1000);
        card.hass = hassOf(thermostat({ current_temperature: 20 }));
        await card.updateComplete;
        expect(big(card)).toBe("21.5°C");
        card.hass = hassOf(thermostat({ temperature: 18 }));
        await card.updateComplete;
        expect(big(card)).toBe("18.0°C");
    });

    it("goes back when the entity never reports it", async () => {
        const card = await cardWith(hassOf(thermostat()));
        raise(card);
        vi.advanceTimersByTime(30_900);
        await card.updateComplete;
        expect(big(card)).toBe("21.5°C");
        vi.advanceTimersByTime(200);
        await card.updateComplete;
        expect(big(card)).toBe("21.0°C");
    });

    it("stays when an earlier one is reported or fails", async () => {
        let fail = (): void => {};
        callService.mockReturnValueOnce(new Promise((_, reject) => (fail = () => reject(new Error("no")))));
        const card = await cardWith(hassOf(thermostat()));
        raise(card);
        vi.advanceTimersByTime(1000);
        raise(card);
        fail();
        await vi.advanceTimersByTimeAsync(1000);
        card.hass = hassOf(thermostat({ temperature: 21.5 }));
        await card.updateComplete;
        expect(big(card)).toBe("22.0°C");
        expect(callService.mock.calls.map(([, , data]) => data?.temperature)).toEqual([21.5, 22]);
    });

    it("is sent at once when the card goes away, and never to another entity", async () => {
        const card = await cardWith(hassOf(thermostat()));
        raise(card);
        card.remove();
        expect(callService).toHaveBeenCalledTimes(1);
        document.body.append(card);
        raise(card);
        card.setConfig({ type: "x", entity: "climate.other" });
        vi.advanceTimersByTime(2000);
        expect(callService).toHaveBeenCalledTimes(1);
    });

    it("goes back when the call fails", async () => {
        callService.mockRejectedValue(new Error("no"));
        const card = await cardWith(hassOf(thermostat()));
        find(card, ".numbers .round:last-child").click();
        await vi.advanceTimersByTimeAsync(1000);
        await card.updateComplete;
        expect(big(card)).toBe("21.0°C");
    });

    it("is sent as both of two", async () => {
        const card = await cardWith(hassOf(thermostat({ temperature: null, target_temp_low: 19, target_temp_high: 24 })));
        find(card, ".pick:nth-of-type(2)").click();
        await card.updateComplete;
        find(card, ".numbers .round:last-child").click();
        vi.advanceTimersByTime(1000);
        expect(callService.mock.calls[0]?.[2]).toEqual({ entity_id: ID, target_temp_low: 19, target_temp_high: 24.5 });
    });

    it("is taken back when the thermostat becomes unavailable or changes to two targets before it is sent", async () => {
        const unavailable = thermostat({}, "unavailable");
        const two = thermostat({ temperature: null, target_temp_low: 19, target_temp_high: 24 }, "heat_cool");
        for (const between of [unavailable, two]) {
            const card = await cardWith(hassOf(thermostat()));
            raise(card);
            card.hass = hassOf(between);
            await card.updateComplete;
            vi.advanceTimersByTime(1000);
            card.hass = hassOf(thermostat());
            await card.updateComplete;
            expect(big(card)).toBe("21.0°C");
        }
        expect(callService).not.toHaveBeenCalled();
    });

    it("is sent when it is one of two, though a single one waiting before it is taken back", async () => {
        const card = await cardWith(hassOf(thermostat()));
        raise(card);
        card.hass = hassOf(thermostat({ temperature: null, target_temp_low: 19, target_temp_high: 24 }, "heat_cool"));
        await card.updateComplete;
        raise(card);
        vi.advanceTimersByTime(1000);
        expect(callService.mock.calls.map(([, , data]) => data)).toEqual([{ entity_id: ID, target_temp_low: 19.5, target_temp_high: 24 }]);
    });

    it("goes before a mode picked while it waits", async () => {
        const card = await cardWith(hassOf(thermostat()));
        raise(card);
        find(card, ".modes button").click();
        vi.advanceTimersByTime(2000);
        expect(callService.mock.calls.map(([, service]) => service)).toEqual(["set_temperature", "set_hvac_mode"]);
    });

    it.each([{ layout: "compact" }, { current_primary: true, hide: ["scale"] }] as Partial<ThermostatControlCardConfig>[])(
        "has both of two to pick from with %j",
        async (config) => {
            const card = await cardWith(hassOf(thermostat({ temperature: null, target_temp_low: 19, target_temp_high: 24 })), config);
            find(card, ".pick:last-of-type").click();
            find(card, `[title="Raise the target temperature"]`).click();
            vi.advanceTimersByTime(1000);
            expect(callService.mock.calls[0]?.[2]).toEqual({ entity_id: ID, target_temp_low: 19, target_temp_high: 24.5 });
        },
    );

    it("is written in the number format of the user's profile", async () => {
        const card = await cardWith({ ...hassOf(thermostat()), locale: { language: "en", number_format: "decimal_comma" } });
        expect(big(card)).toBe("21,0°C");
    });

    it("shows a room at exactly 0 degrees", async () => {
        const card = await cardWith(hassOf(thermostat({ current_temperature: 0 })));
        expect(find(card, ".under").textContent).toContain("0 °C");
    });
});

describe("a drag on the scale", () => {
    const pointer = (card: ThermostatControlCard, type: string, clientX: number, pointerType = "touch") => {
        find(card, ".track").getBoundingClientRect = () => ({ left: 0, width: 140 }) as DOMRect;
        find(card, ".scale").dispatchEvent(new PointerEvent(type, { clientX, pointerId: 1, pointerType, button: 0 }));
    };

    it("moves by touch only once the finger has gone sideways", async () => {
        const card = await cardWith(hassOf(thermostat()));
        pointer(card, "pointerdown", 100);
        pointer(card, "pointermove", 105);
        pointer(card, "pointerup", 105);
        expect(callService).not.toHaveBeenCalled();
        pointer(card, "pointerdown", 93);
        pointer(card, "pointermove", 100);
        pointer(card, "pointerup", 100);
        expect(callService.mock.calls).toEqual([["climate", "set_temperature", { entity_id: ID, temperature: 26 }]]);
    });

    it("changes nothing when the page scrolls, the card goes away or its entity changes in the middle", async () => {
        const card = await cardWith(hassOf(thermostat(), { ...thermostat(), entity_id: "climate.other" }));
        const begin = async () => {
            pointer(card, "pointerdown", 100, "mouse");
            await card.updateComplete;
            expect(big(card)).toBe("26.0°C");
        };
        await begin();
        pointer(card, "pointercancel", 100);
        pointer(card, "pointerup", 100);
        expect(callService).not.toHaveBeenCalled();
        await begin();
        card.remove();
        document.body.append(card);
        await card.updateComplete;
        expect(big(card)).toBe("21.0°C");
        await begin();
        card.setConfig({ type: "x", entity: "climate.other" });
        await card.updateComplete;
        pointer(card, "pointerup", 100);
        expect(callService).not.toHaveBeenCalled();
    });

    // The scale is 10 px a degree from 16.
    it.each([
        [50, 19, 24, { target_temp_low: 21, target_temp_high: 24 }],
        [60, 19, 24, { target_temp_low: 19, target_temp_high: 22 }],
        [30, 20, 20, { target_temp_low: 19, target_temp_high: 20 }],
        [50, 20, 20, { target_temp_low: 20, target_temp_high: 21 }],
    ])("at %i px takes the nearer of targets at %i and %i", async (at, target_temp_low, target_temp_high, sent) => {
        const card = await cardWith(hassOf(thermostat({ temperature: null, target_temp_low, target_temp_high }, "heat_cool")));
        pointer(card, "pointerdown", at, "mouse");
        pointer(card, "pointerup", at, "mouse");
        expect(callService.mock.calls[0]?.[2]).toEqual({ entity_id: ID, ...sent });
    });

    it.each([
        ["down", [30, 20], { target_temp_low: 18, target_temp_high: 20 }],
        ["up", [50, 60], { target_temp_low: 20, target_temp_high: 22 }],
        ["down and then up past where it began", [20, 60], { target_temp_low: 20, target_temp_high: 20 }],
    ])("from two targets in one place goes %s with one handle", async (_, path, sent) => {
        const card = await cardWith(hassOf(thermostat({ temperature: null, target_temp_low: 20, target_temp_high: 20 }, "heat_cool")));
        pointer(card, "pointerdown", 40, "mouse");
        for (const at of path) pointer(card, "pointermove", at, "mouse");
        pointer(card, "pointerup", path.at(-1)!, "mouse");
        expect(callService.mock.calls.map(([, , data]) => data)).toEqual([{ entity_id: ID, ...sent }]);
    });

    it("ends without a change when the thermostat goes away in the middle", async () => {
        const card = await cardWith(hassOf(thermostat()));
        pointer(card, "pointerdown", 100, "mouse");
        for (const hass of [hassOf(), hassOf(thermostat())]) {
            card.hass = hass;
            await card.updateComplete;
        }
        expect(big(card)).toBe("21.0°C");
        pointer(card, "pointermove", 120, "mouse");
        pointer(card, "pointerup", 120, "mouse");
        expect(callService).not.toHaveBeenCalled();
    });

    it("doesn't change which of two − and + move when the page scrolls over it", async () => {
        const card = await cardWith(hassOf(thermostat({ temperature: null, target_temp_low: 19, target_temp_high: 24 }, "heat_cool")));
        pointer(card, "pointerdown", 85);
        pointer(card, "pointercancel", 85);
        raise(card);
        vi.advanceTimersByTime(1000);
        expect(callService.mock.calls[0]?.[2]).toEqual({ entity_id: ID, target_temp_low: 19.5, target_temp_high: 24 });
    });
});

describe("a control of the user's own", () => {
    it("switches back on a second tap before the entity has answered", async () => {
        const card = await cardWith(hassOf(thermostat(), { entity_id: "switch.a", state: "off", attributes: {} }), {
            controls: ["switch.a"],
        });
        find(card, ".control").click();
        await card.updateComplete;
        find(card, ".control").click();
        expect(callService.mock.calls.map(([, service]) => service)).toEqual(["turn_on", "turn_off"]);
    });

    it("steps a number, sent once after the last press", async () => {
        const limit = { entity_id: "input_number.a", state: "17", attributes: { min: 0, max: 100, step: 0.5 } };
        const card = await cardWith(hassOf(thermostat(), limit), { groups: [{ controls: ["input_number.a"] }] });
        find(card, ".group").click();
        await card.updateComplete;
        const more = find(card, "dialog .round:last-of-type");
        more.click();
        vi.advanceTimersByTime(600);
        more.click();
        vi.advanceTimersByTime(1000);
        expect(callService.mock.calls).toEqual([["input_number", "set_value", { entity_id: "input_number.a", value: 18 }]]);
    });

    const opened = async (control: HassEntity, field: string) => {
        const card = await cardWith(hassOf(thermostat(), control), { groups: [{ controls: [control.entity_id] }] });
        find(card, ".group").click();
        await card.updateComplete;
        const input = find<HTMLInputElement>(card, field);
        const type = (value: string) => {
            input.value = value;
            input.dispatchEvent(new Event("change"));
        };
        return { card, input, type };
    };

    it("has a number of thousands in its field so that an edit of it is read back", async () => {
        const big = { entity_id: "input_number.a", state: "1500", attributes: { min: 0, max: 3000, step: 100 } };
        const { input, type } = await opened(big, ".number-field");
        expect(input.value).toBe("1500");
        type(input.value.replace("5", "6"));
        expect(callService.mock.calls[0]?.[2]).toEqual({ entity_id: "input_number.a", value: 1600 });
    });

    it("still sends the presses when something that isn't a number is typed after them", async () => {
        const small = { entity_id: "input_number.a", state: "1", attributes: { min: 0, max: 10, step: 1 } };
        const { card, input, type } = await opened(small, ".number-field");
        find(card, "dialog .round:last-of-type").click();
        type("x");
        expect(input.value).toBe("2");
        vi.advanceTimersByTime(1000);
        expect(callService.mock.calls.map(([, , data]) => data?.value)).toEqual([2]);
    });

    it("takes a number's presses back when it becomes unavailable before they are sent", async () => {
        const small = { entity_id: "input_number.a", state: "1", attributes: { min: 0, max: 10, step: 1 } };
        const { card } = await opened(small, ".number-field");
        find(card, "dialog .round:last-of-type").click();
        card.hass = hassOf(thermostat(), { ...small, state: "unavailable" });
        vi.advanceTimersByTime(1000);
        card.hass = hassOf(thermostat(), small);
        await card.updateComplete;
        expect(callService).not.toHaveBeenCalled();
        expect(find<HTMLInputElement>(card, ".number-field").value).toBe("1");
    });

    it("has an empty field again when a text is refused and there was none", async () => {
        const { input, type } = await opened(
            { entity_id: "input_text.a", state: "unknown", attributes: { min: 3, max: 10 } },
            "input.text",
        );
        type("a");
        expect(input.value).toBe("");
        expect(callService).not.toHaveBeenCalled();
    });

    it("never shows a password outside its field", async () => {
        const secret = { entity_id: "input_text.a", state: "hunter2", attributes: { mode: "password" } };
        const card = await cardWith(hassOf(thermostat(), secret), {
            controls: ["input_text.a"],
            groups: [{ summary: ["input_text.a"] }],
        });
        expect(find(card, ".control").title).toContain("•");
        expect(card.shadowRoot!.innerHTML).not.toContain("hunter2");
    });
});

describe("the dialog", () => {
    it("closes without a command when the choice already on is picked", async () => {
        const card = await cardWith(hassOf(thermostat()));
        find(card, ".air .tile").click();
        await card.updateComplete;
        find(card, ".choices .on").click();
        await card.updateComplete;
        expect(find<HTMLDialogElement>(card, "dialog").open).toBe(false);
        expect(callService).not.toHaveBeenCalled();
    });

    it("stays open, and sends nothing, when a press in a field ends beside it", async () => {
        const field = { entity_id: "input_text.a", state: "old", attributes: { min: 0, max: 60 } };
        const card = await cardWith(hassOf(thermostat(), field), { groups: [{ controls: ["input_text.a"] }] });
        find(card, ".group").click();
        await card.updateComplete;
        const dialog = find<HTMLDialogElement>(card, "dialog");
        const press = (target: HTMLElement, clientX: number) =>
            target.dispatchEvent(new PointerEvent("pointerdown", { clientX, bubbles: true }));
        press(find(card, "input.text"), 0);
        dialog.dispatchEvent(new MouseEvent("click", { clientX: 50 }));
        expect(dialog.open).toBe(true);
        expect(callService).not.toHaveBeenCalled();
        press(dialog, 50);
        dialog.dispatchEvent(new MouseEvent("click", { clientX: 50 }));
        expect(dialog.open).toBe(false);
    });

    it("turns a group's switch from the state it shows, and not at all while the state isn't known", async () => {
        const pressed = async (state: string) => {
            const entity = { entity_id: "switch.a", state, attributes: {} };
            const card = await cardWith(hassOf(thermostat(), entity), { groups: [{ controls: ["switch.a"] }] });
            find(card, ".group").click();
            await card.updateComplete;
            callService.mockClear();
            find(card, "[role=switch]").click();
            return callService.mock.calls.map(([, service]) => service);
        };
        expect(await pressed("on")).toEqual(["turn_off"]);
        expect(await pressed("off")).toEqual(["turn_on"]);
        expect(await pressed("unknown")).toEqual([]);
    });

    it("doesn't open again by itself when the thermostat has been gone", async () => {
        const card = await cardWith(hassOf(thermostat()));
        find(card, ".air .tile").click();
        await card.updateComplete;
        expect(find<HTMLDialogElement>(card, "dialog").open).toBe(true);
        for (const hass of [hassOf(), hassOf(thermostat())]) {
            card.hass = hass;
            await card.updateComplete;
        }
        expect(find<HTMLDialogElement>(card, "dialog").open).toBe(false);
    });

    it("has no tray of modes when there are none", async () => {
        const card = await cardWith(hassOf(thermostat({ hvac_modes: [] })), { layout: "compact" });
        find(card, ".more").click();
        await card.updateComplete;
        expect(find(card, "dialog .tile")).not.toBeNull();
        expect(find(card, "dialog .modes")).toBeNull();
    });
});

describe("the config", () => {
    it.each([{ modes: "heat" }, { controls: "switch.a" }, { groups: {} }, { groups: [{ controls: "switch.a" }] }])(
        "is refused when a list isn't one: %j",
        (config) => {
            const card = document.createElement("thermostat-control-card");
            expect(() => card.setConfig({ type: "x", entity: ID, ...config } as never)).toThrow("must be a list");
        },
    );
});

describe("what the card shows", () => {
    it("has the status entity's state in place of the device's, except the normal one", async () => {
        const reason = (state: string): HassEntity => ({ entity_id: "input_select.reason", state, attributes: {} });
        const config = { status: "input_select.reason", status_normal: "Allowed" };
        const card = await cardWith(hassOf(thermostat({ hvac_action: "idle" }), reason("Price")), config);
        expect(find(card, ".pill").textContent).toBe("Price");
        card.hass = hassOf(thermostat({ hvac_action: "idle" }), reason("Allowed"));
        await card.updateComplete;
        expect(find(card, ".pill").textContent).toBe("Idle");
    });

    it("tells a water heater over the power limit is heating, whatever its mode is called", async () => {
        const boiler = { entity_id: "water_heater.a", state: "eco", attributes: { operation_list: ["eco", "off"], temperature: 55 } };
        const power = { entity_id: "sensor.power", state: "1.2", attributes: { unit_of_measurement: "kW" } };
        const card = await cardWith(hassOf(boiler, power), { entity: "water_heater.a", power: "sensor.power" });
        expect(find(card, ".pill").textContent).toBe("Heating");
    });

    it("keeps its height whatever the states are", async () => {
        const config = { controls: ["switch.gone"], groups: [{ name: "More" }] };
        const card = await cardWith(hassOf(thermostat()), config);
        const rows = card.getGridOptions().rows;
        card.hass = hassOf(thermostat({ temperature: null, current_temperature: null }, "unavailable"));
        await card.updateComplete;
        expect(card.getGridOptions().rows).toBe(rows);
    });
});

describe("a change taken back before the entity has answered", () => {
    const toggle = (state: string): HassEntity => ({ entity_id: "switch.a", state, attributes: {} });

    it("stays as last pressed while the reports come in", async () => {
        const climate = thermostat();
        const card = await cardWith(hassOf(climate, toggle("off")), { controls: ["switch.a"] });
        const shown = () => find(card, ".control").getAttribute("aria-pressed");
        for (const pressed of ["true", "false"]) {
            find(card, ".control").click();
            await card.updateComplete;
            expect(shown()).toBe(pressed);
        }
        for (const state of ["on", "off"]) {
            card.hass = hassOf(climate, toggle(state));
            await card.updateComplete;
            expect(shown()).toBe("false");
        }
        card.hass = hassOf(climate, toggle("on"));
        await card.updateComplete;
        expect(shown()).toBe("true");
    });
});

describe("a switch's tile", () => {
    it("tells the state only when it is neither on nor off, and can still be pressed", async () => {
        const tile = async (state: string) => {
            const card = await cardWith(hassOf(thermostat(), { entity_id: "switch.a", state, attributes: {} }), { controls: ["switch.a"] });
            return { card, button: find<HTMLButtonElement>(card, ".control") };
        };
        for (const state of ["on", "off"]) expect((await tile(state)).button.querySelector("b")).toBeNull();
        const { card, button } = await tile("unknown");
        expect(button.querySelector("b")!.textContent).toBe("unknown");
        button.click();
        await card.updateComplete;
        expect(callService.mock.calls.map(([, service]) => service)).toEqual(["turn_on"]);
        expect(find(card, ".control").querySelector("b")).toBeNull();
    });
});

describe("the header and what is missing", () => {
    it("takes a title that YAML reads as a number", async () => {
        const card = await cardWith(hassOf(thermostat()), { title: 123 as unknown as string });
        expect(find(card, ".look-title").textContent).toBe("123");
    });

    it("has no title when it is empty or only spaces, and the entity's name when it isn't set", async () => {
        for (const [title, shown] of [
            ["", ""],
            [" ", ""],
            [undefined, "Example"],
        ]) {
            const card = await cardWith(hassOf(thermostat()), { title });
            expect(find(card, ".look-title").textContent).toBe(shown);
            expect(find(card, ".look-disc")).not.toBeNull();
            const bare = await cardWith(hassOf(thermostat()), { title, icon_mode: "custom" });
            expect(!!find(bare, ".look-header")).toBe(!!shown);
        }
    });

    it("keeps the title and the icon the user gave when the thermostat is missing", async () => {
        const card = await cardWith(hassOf(), { title: "Sofa", icon: "mdi:sofa" });
        expect(find(card, ".look-title").textContent).toBe("Sofa");
        expect(find(card, ".look-disc ha-icon").getAttribute("icon")).toBe("mdi:sofa");
        expect(find(card, ".look-message-words").textContent).toBe("Thermostat not found");
        expect(find(await cardWith(hassOf()), ".look-header")).toBeNull();
    });

    it("tells on the card that the entity is of the wrong kind", async () => {
        const card = await cardWith(hassOf({ entity_id: "light.a", state: "on", attributes: {} }), { entity: "light.a" });
        expect(find(card, ".look-message-words").textContent).toBe("The selected entity is neither a thermostat nor a water heater");
    });

    it("tells a missing control's ID only behind its button", async () => {
        const card = await cardWith(hassOf(thermostat()), { controls: ["switch.gone", { entity: "switch.away", name: "Heater" }] });
        const texts = [...card.shadowRoot!.querySelectorAll(".control")].map((tile) =>
            [...tile.querySelectorAll("span")].map((span) => span.textContent).join(" "),
        );
        expect(texts).toEqual(["Not found", "Heater Not found"]);
        expect([...card.shadowRoot!.querySelectorAll(".look-ids")].map((ids) => ids.textContent.trim())).toEqual([
            "switch.gone",
            "switch.away",
        ]);
    });
});

describe("the editor", () => {
    it("leaves the defaults out of the YAML", () => {
        expect(
            tidyConfig({
                type: "x",
                entity: ID,
                layout: "full",
                icon_mode: "auto",
                icon: "mdi:fan",
                icon_color: true,
                power: "sensor.power",
                power_limit: 50,
                status_normal: "",
            }),
        ).toEqual({ type: "x", entity: ID, power: "sensor.power" });
    });

    it("keeps a list of choices that has been emptied", () => {
        const none = withChoices({ type: "x" }, "fan_mode", ["auto", "low"], []);
        expect(tidyConfig({ ...none, title: "New", controls: [] })).toEqual({ type: "x", title: "New", fan_modes: [] });
    });

    it("keeps an empty title, which hides the title", () => {
        expect(tidyConfig({ type: "x", entity: ID, title: "" })).toEqual({ type: "x", entity: ID, title: "" });
        expect(tidyConfig({ type: "x", entity: ID, title: undefined })).toEqual({ type: "x", entity: ID });
    });

    it("leaves out choices that are the entity's own, and keeps others as short as they go", () => {
        const config = { type: "x", fan_modes: ["low"] };
        const all = ["auto", "low"];
        expect(withChoices(config, "fan_mode", all, [{ value: "auto" }, { value: "low" }])).toEqual({ type: "x" });
        expect(
            withChoices(config, "fan_mode", all, [
                { value: "low", name: "Slow" },
                { value: "auto", name: "" },
            ]).fan_modes,
        ).toEqual([{ value: "low", name: "Slow" }, "auto"]);
    });

    it("offers the parts the entity has", () => {
        expect(partsOffered({ type: "x" }, thermostat())).toEqual(["scale", "modes", "fan_mode"]);
        expect(partsOffered({ type: "x", layout: "compact" }, thermostat())).toEqual(["modes", "fan_mode"]);
    });
});
