import { describe, expect, it } from "vitest";

import { callFor, numberWithin } from "../src/controls";
import { doing } from "../src/doing";
import { formatNumber, readNumber } from "../src/format";
import type { HassEntity } from "../src/hass";
import { placesOf } from "../src/places";
import type { Drawn } from "../src/places";
import { rowsOf } from "../src/size";
import { limitsOf, moved, placeOn, snap, stretchOf, targetsOf, ticksOf } from "../src/target";

const entity = (entity_id: string, state: string, attributes: Record<string, unknown> = {}): HassEntity => ({
    entity_id,
    state,
    attributes,
});

/** The names from one end to the other, or undefined when the control isn't drawn. */
function order(control: Drawn, names: string[], inOrder = false): string[] | undefined {
    const places = placesOf(control, names, inOrder);
    if (!places) return undefined;
    const at = [...places].flatMap(([name, place]) => (place.kind === "at" ? [{ name, index: place.index }] : []));
    return at.sort((a, b) => a.index - b.index).map(({ name }) => name);
}

describe("names of fan speeds and flap positions", () => {
    it("are put in order whatever order they are listed in", () => {
        expect(order("fan_mode", ["Auto", "High", "Low", "HighMid", "Mid", "LowMid"])).toEqual(["Low", "LowMid", "Mid", "HighMid", "High"]);
        expect(order("fan_mode", ["auto", "low", "medium_low", "medium", "medium_high", "high", "quiet"])?.[0]).toBe("quiet");
        expect(order("fan_mode", ["10", "9", "1"])).toEqual(["1", "9", "10"]);
        expect(order("swing_mode", ["Down", "Up", "Mid", "Swing", "DownMid", "UpMid"])).toEqual(["Up", "UpMid", "Mid", "DownMid", "Down"]);
        expect(order("swing_mode", ["lowest", "low", "middle", "high", "highest"])).toEqual(["highest", "high", "middle", "low", "lowest"]);
    });

    it("have left outermost, unless there is a far left", () => {
        expect(order("swing_horizontal_mode", ["Left", "LeftMid", "Mid", "RightMid", "Right"])?.[0]).toBe("Left");
        expect(order("swing_horizontal_mode", ["left", "far_left", "middle", "far_right", "right"])).toEqual([
            "far_left",
            "left",
            "middle",
            "right",
            "far_right",
        ]);
    });

    it("give no drawing when one isn't known, two mean the same, or numbers and words are mixed", () => {
        expect(order("fan_mode", ["low", "breeze", "high"])).toBeUndefined();
        expect(order("fan_mode", ["mid", "medium"])).toBeUndefined();
        expect(order("fan_mode", ["low", "3"])).toBeUndefined();
    });

    it("go by their order when the user says so, auto and swing aside", () => {
        expect(order("swing_mode", ["auto", "pos_a", "pos_b", "swing"], true)).toEqual(["pos_a", "pos_b"]);
    });
});

describe("targets", () => {
    const limits = { min: 16, max: 30, step: 0.5 };

    it("are one or two, and none when the entity has none", () => {
        expect(targetsOf(entity("climate.a", "heat", { temperature: 0, target_temp_low: null }))).toEqual({ temperature: 0 });
        expect(targetsOf(entity("climate.a", "heat_cool", { temperature: null, target_temp_low: 18, target_temp_high: 24 }))).toEqual({
            target_temp_low: 18,
            target_temp_high: 24,
        });
        expect(targetsOf(entity("climate.a", "fan_only", { temperature: null }))).toEqual({});
    });

    it("stay on the steps and within the limits", () => {
        expect(snap(21.26, limits)).toBe(21.5);
        expect(snap(99, limits)).toBe(30);
        expect(snap(20.3, { min: 7, max: 35, step: 0.1 })).toBe(20.3);
    });

    it("never pass each other", () => {
        const two = { target_temp_low: 20, target_temp_high: 21 };
        expect(moved(two, "target_temp_low", 25, limits)).toEqual({ target_temp_low: 21, target_temp_high: 21 });
        expect(moved(two, "target_temp_high", 17, limits)).toEqual({ target_temp_low: 20, target_temp_high: 20 });
    });

    it("step by half a degree, or a whole one in Fahrenheit, when the entity has no step", () => {
        expect(limitsOf(entity("climate.a", "heat"), "°C").step).toBe(0.5);
        expect(limitsOf(entity("climate.a", "heat"), "°F").step).toBe(1);
    });

    it("have the stretch from the current temperature to the target, or between the two", () => {
        expect(stretchOf({ temperature: 30 }, 23, limits)).toEqual([0.5, 1]);
        expect(stretchOf({ temperature: 16 }, 23, limits)).toEqual([0, 0.5]);
        expect(stretchOf({ temperature: 20 }, undefined, limits)).toBeUndefined();
        expect(stretchOf({ target_temp_low: 16, target_temp_high: 23 }, 40, limits)).toEqual([0, 0.5]);
        expect(placeOn(40, limits)).toBe(1);
    });

    it("have at most eight whole numbers under the scale", () => {
        expect(ticksOf(limits)).toEqual([16, 18, 20, 22, 24, 26, 28, 30]);
        expect(ticksOf({ min: 8, max: 15, step: 1 })).toHaveLength(8);
        expect(ticksOf({ min: 4.5, max: 30.5, step: 0.5 })).toEqual([5, 10, 15, 20, 25, 30]);
        expect(ticksOf({ min: 110, max: 140, step: 1 }).length).toBeLessThanOrEqual(8);
    });
});

describe("what the device is doing", () => {
    it("is its own word without a power sensor", () => {
        expect(doing("heat", "idle", undefined, 50)).toBe("idle");
        expect(doing("heat", undefined, undefined, 50)).toBeUndefined();
        expect(doing("off", "heating", undefined, 50)).toBe("off");
    });

    it("comes from the power, which doesn't say which way an automatic mode goes", () => {
        expect(doing("heat", "idle", 600, 50)).toBe("heating");
        expect(doing("cool", "cooling", 4, 50)).toBe("idle");
        expect(doing("heat_cool", "idle", 600, 50)).toBe("running");
        expect(doing("dry", "idle", 600, 50)).toBe("drying");
        expect(doing("auto", "heating", 4, 50)).toBe("idle");
        expect(doing("heat", "heating", 50, 50)).toBe("idle");
        expect(doing("fan_only", undefined, 4, 50)).toBe("fan");
        expect(doing("off", undefined, 600, 50)).toBe("off");
        expect(doing("unavailable", undefined, 600, 50)).toBeUndefined();
    });
});

describe("the user's own controls", () => {
    it("call the service of their kind", () => {
        expect(callFor(entity("switch.a", "on")).service).toBe("turn_off");
        expect(callFor(entity("button.a", "unknown")).service).toBe("press");
        expect(callFor(entity("script.a", "off"))).toEqual({ domain: "script", service: "turn_on", data: { entity_id: "script.a" } });
        expect(callFor(entity("input_select.a", "x"), "y").data).toEqual({ entity_id: "input_select.a", option: "y" });
        expect(callFor(entity("input_text.a", ""), "").data).toEqual({ entity_id: "input_text.a", value: "" });
    });

    it("keep a number within its limits and on its steps", () => {
        const limit = entity("input_number.a", "17", { min: 0, max: 100, step: 0.1 });
        expect(numberWithin(limit, 17.04)).toBe(17);
        expect(numberWithin(limit, 0.1 + 0.2)).toBe(0.3);
        expect(numberWithin(limit, 400)).toBe(100);
    });
});

describe("numbers", () => {
    it("are written in the number format of the user's profile, and in the language's without one", () => {
        const written = (number_format?: string) => formatNumber({ language: "en", number_format }, 1234.5, 1, 1);
        expect(written()).toBe("1,234.5");
        expect(written("decimal_comma")).toBe("1.234,5");
        expect(written("none")).toBe("1234.5");
        expect(formatNumber({ language: "en" }, 1234.5, 1, 1, false)).toBe("1234.5");
    });

    it("are read back as typed, grouped or not, with either decimal sign and any minus", () => {
        const read = (typed: string, language = "en", number_format?: string) => readNumber({ language, number_format }, typed);
        expect(["1600", "1,600", "1,600.5", "17,5", "17.5"].map((typed) => read(typed))).toEqual([1600, 1600, 1600.5, 17.5, 17.5]);
        expect(["1 600", "1\u00a0600", "\u22124", "1,600", "0,125"].map((typed) => read(typed, "fi"))).toEqual([
            1600, 1600, -4, 1.6, 0.125,
        ]);
        expect(["1.600", "1.600,5", "1.5"].map((typed) => read(typed, "en", "decimal_comma"))).toEqual([1600, 1600.5, 1.5]);
        expect(["1'600", "1\u2019600.5"].map((typed) => read(typed, "en", "quote_decimal"))).toEqual([1600, 1600.5]);
        expect(["1,125", "1125"].map((typed) => read(typed, "en", "none"))).toEqual([1.125, 1125]);
        expect(["", "x", "-"].map((typed) => read(typed))).toEqual([undefined, undefined, undefined]);
    });
});

describe("the card's height", () => {
    it("is the rows its parts need", () => {
        const all = { layout: "full", header: true, scale: true, modes: true, air: true, tiles: 4, groups: 1 } as const;
        const bare = { layout: "full", header: false, scale: false, modes: false, air: false, tiles: 0, groups: 0 } as const;
        expect(rowsOf(all)).toBe(7);
        expect(rowsOf({ ...all, tiles: 0, groups: 0 })).toBe(6);
        expect(rowsOf({ ...all, layout: "compact" })).toBe(2);
        expect(rowsOf(bare)).toBe(2);
        expect(rowsOf({ ...bare, scale: true, modes: true, air: true })).toBe(5);
        // 254 px of parts, which is 6 more than four rows have.
        expect(rowsOf({ ...bare, tiles: 8 })).toBe(5);
    });
});
