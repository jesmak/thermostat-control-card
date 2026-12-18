import { css } from "lit";
import type { CSSResultGroup } from "lit";

import { lookDialog, lookHeader, lookMessage, lookScroll } from "./look";

/** The heights here are the ones size.ts counts the card's rows from. */
export const styles: CSSResultGroup = [
    lookHeader,
    lookMessage,
    lookScroll,
    lookDialog,
    css`
        :host {
            display: block;
            height: 100%;
            --tint: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
            --lit: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        }

        ha-card {
            box-sizing: border-box;
            display: flex;
            flex-direction: column;
            padding: 16px;
            transition: none;
            --look-pad: 16px;
        }

        :host(.narrow) ha-card,
        ha-card.compact {
            padding-inline: 12px;
            --look-pad: 12px;
        }

        ha-card.compact {
            padding-block: 12px;
        }

        button,
        select,
        input {
            font: inherit;
            color: inherit;
        }

        button {
            border: 0;
            background: none;
            padding: 0;
            cursor: pointer;
        }

        button:disabled {
            cursor: default;
            opacity: 0.4;
        }

        ha-icon,
        ha-state-icon {
            flex: none;
            display: flex;
            line-height: 0;
        }

        :is(button, select, input, .handle):focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: 1px;
        }

        .group:focus-visible {
            outline-offset: -2px;
        }

        .name {
            flex: 1 1 auto;
            min-width: 0;
            display: flex;
            align-items: center;
            gap: 8px;
            text-align: start;
            border-radius: 8px;
            position: relative;
        }

        /* The lit area reaches 4 px past the title at both ends. */
        button.name::after {
            content: "";
            position: absolute;
            inset: 0 -4px;
            border-radius: 8px;
            pointer-events: none;
        }

        .pill {
            flex: none;
            max-width: 50%;
            box-sizing: border-box;
            padding: 0 8px;
            border-radius: 999px;
            font-size: 12px;
            line-height: 18px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            color: var(--tone);
            background: color-mix(in srgb, var(--tone) 15%, transparent);
        }

        .reading {
            flex: none;
            font-size: 24px;
            line-height: 30px;
            white-space: nowrap;
        }

        .reading small {
            font-size: 13px;
            color: var(--secondary-text-color);
        }

        .sub {
            height: 16px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .look-header:has(.look-disc) + .sub {
            padding-inline-start: 40px;
        }

        .sub.warns {
            color: var(--warning-color, #ffa600);
        }

        .dim {
            opacity: 0.45;
        }

        /* What whole rows leave over goes into the gaps, each growing by up to 12 px, and the rest above and below. */
        .body {
            flex: 1 1 0;
            min-height: 0;
            display: flex;
            flex-direction: column;
            justify-content: center;
        }

        .body > * {
            flex: none;
        }

        .body > i {
            flex: 1 0 8px;
            max-height: 20px;
        }

        .body > i:first-child {
            flex-basis: 6px;
            max-height: 18px;
        }

        .numbers {
            height: 68px;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }

        .round {
            flex: none;
            width: 44px;
            height: 44px;
            display: grid;
            place-items: center;
            border-radius: 50%;
            border: 1px solid var(--divider-color);
            --mdc-icon-size: 22px;
        }

        .number {
            min-width: 0;
            text-align: center;
        }

        .big {
            display: flex;
            justify-content: center;
            align-items: flex-start;
            gap: 2px;
            font-size: 52px;
            line-height: 52px;
            letter-spacing: -1px;
            white-space: nowrap;
        }

        .big small {
            font-size: 16px;
            line-height: 26px;
            letter-spacing: 0;
            color: var(--secondary-text-color);
            /* As wide as nothing, so the number itself is in the middle. */
            width: 0;
        }

        .big.two {
            font-size: 34px;
            gap: 12px;
        }

        .pick {
            letter-spacing: inherit;
            color: var(--secondary-text-color);
            border-radius: 8px;
        }

        .pick.on {
            color: var(--primary-text-color);
            box-shadow: inset 0 -2px var(--mode);
            border-radius: 0;
        }

        .under {
            height: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 3px;
            font-size: 13px;
            line-height: 16px;
            white-space: nowrap;
            color: var(--secondary-text-color);
            --mdc-icon-size: 14px;
        }

        .scale {
            position: relative;
            height: 42px;
            margin-top: 2px;
            padding: 0 11px;
            cursor: pointer;
            touch-action: pan-y;
            user-select: none;
        }

        .scale.still {
            pointer-events: none;
        }

        .bed,
        .stretch {
            position: absolute;
            top: 8px;
            height: 8px;
            border-radius: 4px;
        }

        .bed {
            inset-inline: 0;
            background: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
        }

        .track {
            position: relative;
            height: 100%;
        }

        .stretch {
            background: var(--mode);
        }

        .now {
            position: absolute;
            top: 2px;
            width: 2px;
            height: 20px;
            margin-inline-start: -1px;
            border-radius: 1px;
            background: var(--primary-text-color);
        }

        .handle {
            position: absolute;
            top: 1px;
            box-sizing: border-box;
            width: 22px;
            height: 22px;
            margin-inline-start: -11px;
            border-radius: 50%;
            background: var(--card-background-color, #fff);
            border: 5px solid var(--mode);
        }

        .stretch,
        .now,
        .handle {
            transition:
                left 0.6s ease-out,
                width 0.6s ease-out,
                background-color 0.6s ease-out,
                border-color 0.6s ease-out;
        }

        .dragging :is(.stretch, .now, .handle) {
            transition: none;
        }

        .tick {
            position: absolute;
            top: 27px;
            transform: translateX(-50%);
            font-size: 10.5px;
            line-height: 15px;
            color: var(--secondary-text-color);
            pointer-events: none;
        }

        .modes {
            box-sizing: border-box;
            height: 42px;
            display: flex;
            gap: 3px;
            padding: 3px;
            border-radius: 10px;
            background: var(--tint);
        }

        .modes button {
            flex: 1 1 0;
            min-width: 30px;
            height: 36px;
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 5px;
            padding: 0 4px;
            overflow: hidden;
            border-radius: 8px;
            font-size: 12px;
            white-space: nowrap;
            color: var(--secondary-text-color);
            --mdc-icon-size: 18px;
        }

        .modes .on {
            color: var(--tone);
            font-weight: 500;
            background: color-mix(in srgb, var(--tone) 14%, transparent);
        }

        .modes:not(.named) .on {
            flex: 0 1 auto;
            padding-inline: 10px;
        }

        .label {
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        /* Out of the way but laid out, so it can still be measured. */
        .modes:not(.named) button:not(.on) .label {
            position: absolute;
            visibility: hidden;
        }

        .modes button:focus-visible {
            outline-offset: -2px;
        }

        .air {
            display: grid;
            grid-auto-flow: column;
            grid-auto-columns: minmax(0, 1fr);
            gap: 6px;
        }

        .tile {
            box-sizing: border-box;
            height: 58px;
            min-width: 0;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 3px;
            padding: 0 4px;
            border-radius: 10px;
            font-size: 11px;
            line-height: 14px;
            background: var(--tint);
        }

        .value,
        .what {
            max-width: 100%;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .what {
            color: var(--secondary-text-color);
        }

        .picture {
            flex: none;
            width: 45px;
            height: 27px;
            color: var(--state-icon-color, var(--secondary-text-color));
            justify-content: center;
            align-items: center;
            --mdc-icon-size: 24px;
        }

        .picture :is(.unit, .detail, .vane) {
            fill: none;
            stroke: currentColor;
            stroke-width: 1.5;
            stroke-linecap: round;
            stroke-linejoin: round;
        }

        .picture .unit {
            fill: color-mix(in srgb, currentColor 14%, transparent);
        }

        .picture .detail {
            stroke-width: 1.2;
        }

        .picture .vane {
            stroke-width: 2.4;
        }

        .picture .faint {
            opacity: 0.45;
        }

        .bar {
            fill: currentColor;
            opacity: 0.22;
        }

        .bar.lit {
            opacity: 1;
        }

        .auto {
            font-size: 9px;
            font-weight: 700;
            fill: currentColor;
        }

        .controls {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 6px;
        }

        .control {
            box-sizing: border-box;
            height: 30px;
            min-width: 0;
            display: flex;
            align-items: center;
            gap: 6px;
            padding: 0 9px 0 7px;
            border-radius: 8px;
            border: 1px solid var(--divider-color);
            font-size: 12px;
            line-height: 16px;
            text-align: start;
            --mdc-icon-size: 16px;
        }

        .control.kind-value {
            border-color: transparent;
            background: var(--tint);
        }

        .control > :is(ha-icon, ha-state-icon),
        .group > ha-icon:not(.chevron),
        .row > :is(ha-icon, ha-state-icon) {
            color: var(--state-icon-color, var(--secondary-text-color));
        }

        .control.on {
            border-color: color-mix(in srgb, var(--primary-color) 60%, transparent);
            background: color-mix(in srgb, var(--primary-color) 12%, transparent);
        }

        .control.on > :is(ha-icon, ha-state-icon) {
            color: var(--primary-color);
        }

        .control.kind-button:active:not(:disabled) {
            background: color-mix(in srgb, var(--primary-color) 25%, transparent);
        }

        .control-name {
            flex: 1 1 auto;
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            text-align: start;
        }

        .control b {
            flex: none;
            max-width: 65%;
            text-align: end;
            font-weight: 500;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .group {
            box-sizing: border-box;
            width: 100%;
            height: 40px;
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 0 6px 0 10px;
            border-radius: 10px;
            font-size: 13px;
            background: var(--tint);
            --mdc-icon-size: 18px;
        }

        .group .control-name {
            flex: 0 1 auto;
        }

        .summary {
            flex: 1 1 0;
            min-width: 40%;
            text-align: end;
            font-size: 12px;
            color: var(--secondary-text-color);
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .chevron {
            color: var(--secondary-text-color);
            --mdc-icon-size: 20px;
        }

        .line {
            height: 36px;
            margin-top: auto;
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .line .round {
            width: 36px;
            height: 36px;
            --mdc-icon-size: 18px;
        }

        .target {
            flex: none;
            min-width: 60px;
            text-align: center;
            font-size: 24px;
            line-height: 30px;
            white-space: nowrap;
        }

        .target.two {
            font-size: 17px;
        }

        .more {
            flex: 1 1 0;
            min-width: 0;
            height: 36px;
            display: flex;
            align-items: center;
            gap: 6px;
            padding: 0 6px 0 10px;
            overflow: hidden;
            border-radius: 10px;
            font-size: 12px;
            background: var(--tint);
        }

        .more .mode {
            flex: none;
            margin-inline-end: auto;
            display: flex;
            align-items: center;
            gap: 5px;
            color: var(--mode);
            --mdc-icon-size: 18px;
        }

        .mode-name {
            white-space: nowrap;
        }

        .more .picture {
            width: 37px;
            height: 22px;
        }

        .more .out {
            display: none;
        }

        .look-dialog {
            padding: 0;
        }

        .dialog-head {
            flex: none;
            display: flex;
            align-items: center;
            justify-content: space-between;
            height: 40px;
            padding: 8px 8px 0 16px;
            font-size: 14px;
            font-weight: 500;
        }

        .dialog-head span {
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .close {
            flex: none;
            width: 40px;
            height: 40px;
            display: grid;
            place-items: center;
            border-radius: 50%;
            color: var(--secondary-text-color);
            --mdc-icon-size: 20px;
        }

        .dialog-body {
            --look-pad: 16px;
            /* Scrolling clips what is outside the padding, which a focus ring reaches into by 3 px. */
            margin: 2px 0 12px 12px;
            margin-inline-end: calc(16px - var(--look-before-bar) - var(--look-bar, 0px));
            padding-block: 4px;
            padding-inline-start: 4px;
            display: flex;
            flex-direction: column;
            gap: 8px;
        }

        .dialog-body > * {
            flex: none;
        }

        .choices {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 6px;
        }

        .tile.word {
            height: 40px;
            font-size: 12px;
        }

        .choices .on {
            color: var(--mode);
            font-weight: 500;
            background: color-mix(in srgb, var(--mode) 14%, transparent);
        }

        .choices .on .picture {
            color: var(--mode);
        }

        .panel {
            padding: 8px 10px;
            border-radius: 10px;
            background: var(--tint);
        }

        .panel-name {
            font-size: 14px;
            line-height: 20px;
            font-weight: 600;
        }

        .row {
            min-height: 40px;
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 13px;
            --mdc-icon-size: 18px;
        }

        .row-value {
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            font-weight: 500;
        }

        .row + .row {
            border-top: 1px solid var(--divider-color);
        }

        .gone {
            flex: none;
            color: var(--secondary-text-color);
        }

        .switch {
            flex: none;
            box-sizing: border-box;
            width: 38px;
            height: 22px;
            padding: 3px;
            border-radius: 11px;
            background: color-mix(in srgb, var(--secondary-text-color) 35%, transparent);
        }

        .switch::after {
            content: "";
            display: block;
            width: 16px;
            height: 16px;
            border-radius: 50%;
            background: var(--card-background-color, #fff);
            transition: transform 0.2s ease;
        }

        .switch.on {
            background: var(--primary-color);
        }

        .switch.on::after {
            transform: translateX(16px);
        }

        .press,
        .field {
            flex: none;
            box-sizing: border-box;
            height: 28px;
            border: 1px solid var(--divider-color);
            border-radius: 8px;
            padding: 0 8px;
            font-size: 12px;
            background: var(--card-background-color, #fff);
        }

        .press {
            border-radius: 999px;
            padding: 0 12px;
        }

        select.field,
        .field.text {
            max-width: 55%;
        }

        .stepper {
            flex: none;
            display: flex;
            align-items: center;
            gap: 6px;
        }

        .stepper small {
            font-size: 12px;
            color: var(--secondary-text-color);
        }

        .round.small {
            width: 32px;
            height: 32px;
            border-radius: 8px;
            --mdc-icon-size: 18px;
        }

        .number-field {
            height: 32px;
            width: 56px;
            text-align: end;
        }

        @media (hover: hover) {
            .round:not(:disabled):hover,
            .control:not(.kind-value, :disabled):hover,
            .field:hover,
            .press:hover {
                border-color: var(--secondary-text-color);
            }

            .modes button:not(.on, :disabled):hover,
            .close:hover,
            .group:hover .chevron,
            .more:hover .chevron {
                color: var(--primary-text-color);
            }

            button.name:hover::after,
            .tile:not(.on, :disabled):hover,
            button.control.kind-value:hover,
            .group:hover,
            .more:hover,
            .close:hover {
                background: var(--lit);
            }

            .scale:not(.still):hover .bed {
                background: color-mix(in srgb, var(--secondary-text-color) 20%, transparent);
            }

            .pick:hover {
                color: var(--primary-text-color);
            }

            .switch:hover {
                background: color-mix(in srgb, var(--secondary-text-color) 50%, transparent);
            }

            .switch.on:hover {
                background: var(--secondary-text-color);
            }

            .row button.control-name:hover {
                text-decoration: underline;
            }
        }

        @media (prefers-reduced-motion: reduce) {
            .stretch,
            .now,
            .handle,
            .switch::after {
                transition: none;
            }
        }
    `,
];
