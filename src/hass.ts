/** The little of Home Assistant a card needs, so the unmaintained custom-card-helpers isn't a dependency. */

export interface HassEntity {
    entity_id: string;
    state: string;
    attributes: Record<string, unknown>;
}

interface EntityEntry {
    entity_id: string;
    /** The integration. */
    platform?: string;
    translation_key?: string | null;
}

/** One part of an entity's name, as `formatEntityName` puts them together. */
export interface NamePart {
    type: "entity" | "device" | "area" | "floor";
}

export interface HomeAssistant {
    states: Record<string, HassEntity | undefined>;
    entities?: Record<string, EntityEntry | undefined>;
    config?: { unit_system?: { temperature?: string } };
    language?: string;
    locale?: { language?: string; number_format?: string };
    callService(domain: string, service: string, data?: Record<string, unknown>, target?: Record<string, unknown>): Promise<unknown>;
    callWS?<T>(message: Record<string, unknown>): Promise<T>;
    formatEntityName?(state: HassEntity, parts: NamePart[]): string;
    formatEntityState?(state: HassEntity, value?: string): string;
    formatEntityAttributeValue?(state: HassEntity, attribute: string, value?: unknown): string;
    formatEntityAttributeName?(state: HassEntity, attribute: string): string;
}

export interface LovelaceCardConfig {
    type: string;
    [key: string]: unknown;
}

export interface ActionConfig {
    action: string;
    [key: string]: unknown;
}
