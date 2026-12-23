/** Numbers as the user's Home Assistant writes them, and as the user types them. */
import { numberOf } from "./target";

export interface NumberFormat {
    language: string;
    /** "language", "system", "comma_decimal", "decimal_comma", "space_comma", "quote_decimal" or "none". */
    number_format?: string;
}

/**
 * The locales the number format setting asks for, as Home Assistant's own frontend reads it: `numberFormatToLocale`, except
 * none, which `formatNumberToParts` writes in en-US without grouping.
 */
function numberLocale({ language, number_format }: NumberFormat): string | string[] | undefined {
    switch (number_format) {
        case "comma_decimal":
            return ["en-US", "en"];
        case "decimal_comma":
            return ["de", "es", "it"];
        case "space_comma":
            return ["fr", "sv", "cs"];
        case "quote_decimal":
            return ["de-CH"];
        case "none":
            return "en-US";
        case "system":
            return undefined;
        default:
            return language;
    }
}

/** Making a formatter takes far longer than using it, so each kind is made once. */
const made = new Map<string, Intl.NumberFormat>();

/** A number with at least and at most as many decimals as given. */
export function formatNumber(format: NumberFormat, value: number, least: number, most: number, grouped = true): string {
    const key = [format.language, format.number_format, least, most, grouped].join("|");
    let formatter = made.get(key);
    if (!formatter) {
        formatter = new Intl.NumberFormat(numberLocale(format), {
            minimumFractionDigits: least,
            maximumFractionDigits: most,
            useGrouping: grouped && format.number_format !== "none" ? undefined : false,
        });
        made.set(key, formatter);
    }
    return formatter.format(value);
}

/**
 * A number as typed, with a comma or a dot for the decimals and any minus sign. Spaces and apostrophes only ever group.
 * A comma or a dot that is the format's own grouping is taken out first, as 1,600 is over a thousand in English and under
 * two in Finnish.
 */
export function readNumber(format: NumberFormat, typed: string): number | undefined {
    const text = typed.replace(/[\s'\u2019]/g, "").replace("\u2212", "-");
    const parts = new Intl.NumberFormat(numberLocale(format), { useGrouping: format.number_format !== "none" }).formatToParts(1_000_000);
    const group = parts.find(({ type }) => type === "group")?.value ?? "";
    const grouped = /^[.,]$/.test(group) && new RegExp(`^-?[1-9]\\d{0,2}([${group}]\\d{3})+(?!\\d)`).test(text);
    return numberOf((grouped ? text.replaceAll(group, "") : text).replace(",", "."));
}
