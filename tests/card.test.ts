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

    it("holds until the entity reports it, and other news doesn't drop it", async () => {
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
                power_limit: 50,
                status_normal: "",
            }),
        ).toEqual({ type: "x", entity: ID });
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
