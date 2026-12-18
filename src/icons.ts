/**
 * The icons Home Assistant has for an entity's modes and other choices: the integration's own first, then those of the
 * climate and water heater entities in general. They are asked once for each integration.
 */
import { domainOf } from "./controls";
import type { HassEntity, HomeAssistant } from "./hass";

interface AttributeIcons {
    default?: string;
    state?: Record<string, string>;
}

interface EntityIcons {
    state_attributes?: Record<string, AttributeIcons | undefined>;
}

type Resources = Record<string, Record<string, Record<string, EntityIcons | undefined> | EntityIcons | undefined> | undefined>;

/** The modes' icons, which Home Assistant's frontend has of its own, in no list a card can ask for. */
const MODE_ICONS: Record<string, string> = {
    off: "mdi:power",
    heat: "mdi:fire",
    cool: "mdi:snowflake",
    heat_cool: "mdi:sun-snowflake-variant",
    auto: "mdi:thermostat-auto",
    dry: "mdi:water-percent",
    fan_only: "mdi:fan",
};

const asked = new Map<string, Promise<Resources>>();

/** Answers kept between cards. One that fails leaves the choices without icons of their own, and is asked again later. */
function ask(hass: HomeAssistant, category: string, integration: string): Promise<Resources> {
    const key = `${category}.${integration}`;
    let answer = asked.get(key);
    if (!answer) {
        answer = hass.callWS!<{ resources: Resources }>({ type: "frontend/get_icons", category, integration }).then(
            ({ resources }) => resources,
        );
        answer.catch(() => asked.delete(key));
        asked.set(key, answer);
    }
    return answer;
}

/** The icon of a choice, by its attribute and its value. */
export type ChoiceIcons = (attribute: string, value: string) => string | undefined;

export const modeIcon = (mode: string): string | undefined => MODE_ICONS[mode];

export async function readIcons(hass: HomeAssistant, entity: HassEntity): Promise<ChoiceIcons> {
    const domain = domainOf(entity.entity_id);
    const entry = hass.entities?.[entity.entity_id];
    const read = async (category: string, integration: string | undefined) =>
        hass.callWS && integration ? ask(hass, category, integration).catch(() => undefined) : undefined;
    const [own, general] = await Promise.all([read("entity", entry?.platform), read("entity_component", domain)]);
    const ownIcons = entry?.translation_key
        ? (own?.[entry.platform!]?.[domain] as Record<string, EntityIcons | undefined> | undefined)?.[entry.translation_key]
        : undefined;
    const generalIcons = general?.[domain]?._ as EntityIcons | undefined;
    return (attribute, value) => {
        const [mine, common] = [ownIcons, generalIcons].map((icons) => icons?.state_attributes?.[attribute]);
        return mine?.state?.[value] ?? common?.state?.[value] ?? mine?.default ?? common?.default;
    };
}
