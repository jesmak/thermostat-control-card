# Thermostat control card

Home Assistant dashboard card for controlling a heat pump, an air conditioner or any other thermostat, with the fan and
the air's directions drawn, and room for your own controls.

[![GitHub Release][releases-shield]][releases] [![GitHub Release Date][release-date-shield]][releases] [![Downloads][downloads-shield]][releases] [![Marketplace][marketplace-shield]][marketplace] [![License][license-shield]](LICENSE)

<p>
<img src="https://raw.githubusercontent.com/jesmak/thermostat-control-card/main/docs/images/living-room-light.png#gh-light-mode-only" width="400" alt="A living room heat pump heating to 21.5 degrees, with its modes, fan, air directions and preset, two switches, two sensors and a price control group">
<img src="https://raw.githubusercontent.com/jesmak/thermostat-control-card/main/docs/images/living-room-dark.png#gh-dark-mode-only" width="400" alt="A living room heat pump heating to 21.5 degrees, with its modes, fan, air directions and preset, two switches, two sensors and a price control group">
<img src="https://raw.githubusercontent.com/jesmak/thermostat-control-card/main/docs/images/office-light.png#gh-light-mode-only" width="400" alt="An office air conditioner cooling to 23 degrees, with seven fan speeds, its air directions and two buttons of the user's own">
<img src="https://raw.githubusercontent.com/jesmak/thermostat-control-card/main/docs/images/office-dark.png#gh-dark-mode-only" width="400" alt="An office air conditioner cooling to 23 degrees, with seven fan speeds, its air directions and two buttons of the user's own">
</p>

## What is it?

A custom card that puts everything about a heat pump in one place. The target temperature is on a straight scale with
the current temperature, so the distance left between them shows at a glance. The fan's speed and the direction of the
air are small drawings rather than lists of words. What the thermostat itself doesn't offer, such as a switch for a
quiet mode, the power it draws or an automation's settings, can be added to the card as controls of your own.

It works with every `climate` and `water_heater` entity, from a heat pump with five fan speeds to a radiator thermostat
with only a target. The card shows what the entity has, and nothing is lost when something is added, as the card grows
instead of shrinking its buttons.

## Installation

### With the Marketplace

1. Open Settings › Marketplace, choose Add from link and paste `https://github.com/jesmak/thermostat-control-card`
2. Open Thermostat control card in the Marketplace and choose Install
3. Refresh your browser

### Manual

1. Take `dist/thermostat-control-card.js` from the source code of the [latest release][releases] and copy it to the
   `config/www` folder of your Home Assistant installation
2. In Home Assistant settings, open dashboards, click the three dots at the top right and open resources
3. Add a new resource with the path `/local/thermostat-control-card.js` and type JavaScript
4. Refresh your browser

## Options

| Name                     | Type    | Description                                                                                                                                                                    | Default                                   |
| ------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------- |
| `type`                   | string  | `custom:thermostat-control-card`                                                                                                                                               | required                                  |
| `entity`                 | string  | A `climate` or a `water_heater` entity                                                                                                                                         | required                                  |
| `layout`                 | string  | `full` or `compact`. See [layouts](#layouts)                                                                                                                                   | `full`                                    |
| `title`                  | string  | Replaces the title. An empty one or only spaces hides it, and with no icon either the whole header is hidden                                                                   | the entity's name                         |
| `icon_mode`              | string  | `auto` is the mode's icon. `custom` is `icon`, and without one the card has no icon                                                                                            | `custom` with an `icon`, otherwise `auto` |
| `icon`                   | string  | An icon of your own, such as `mdi:sofa`                                                                                                                                        |                                           |
| `icon_color`             | boolean | Colours the icon by the mode                                                                                                                                                   | `true`                                    |
| `current_temperature`    | string  | A sensor whose temperature is shown instead of the thermostat's own                                                                                                            |                                           |
| `current_primary`        | boolean | Shows the current temperature as the big number, and the target under it                                                                                                       | `false`                                   |
| `power`                  | string  | A power sensor that tells whether the device is running. See [what the device is doing](#what-the-device-is-doing)                                                             |                                           |
| `power_limit`            | number  | The power in watts over which the device counts as running                                                                                                                     | `50`                                      |
| `status`                 | string  | An entity whose state is shown in place of what the device is doing                                                                                                            |                                           |
| `status_normal`          | string  | The state of `status` in which what the device is doing is shown after all                                                                                                     |                                           |
| `hide`                   | list    | Parts to leave out, any of `scale`, `modes`, `fan_mode`, `swing_mode`, `swing_horizontal_mode` and `preset_mode`                                                               |                                           |
| `modes`                  | list    | The modes offered, in this order. See [choices](#choices)                                                                                                                      | all of the entity's                       |
| `fan_modes`              | list    | The fan speeds offered                                                                                                                                                         | all of the entity's                       |
| `swing_modes`            | list    | The up and down directions offered                                                                                                                                             | all of the entity's                       |
| `swing_horizontal_modes` | list    | The left and right directions offered                                                                                                                                          | all of the entity's                       |
| `preset_modes`           | list    | The presets offered                                                                                                                                                            | all of the entity's                       |
| `in_order`               | list    | Any of `fan_mode`, `swing_mode` and `swing_horizontal_mode`, whose choices are in order and so can be drawn whatever they are called. See [the drawings](#the-fan-and-the-air) |                                           |
| `controls`               | list    | Your own controls as tiles on the card. See [your own controls](#your-own-controls)                                                                                            |                                           |
| `groups`                 | list    | Groups of your own controls, each a line that opens them                                                                                                                       |                                           |
| `tap_action`             | action  | What a tap on the title does                                                                                                                                                   | `more-info`                               |
| `hold_action`            | action  | What holding the title does                                                                                                                                                    | `none`                                    |
| `double_tap_action`      | action  | What a double tap on the title does                                                                                                                                            | `none`                                    |

Every option can be set in the card's visual editor.

### Choices

Each item of `modes`, `fan_modes`, `swing_modes`, `swing_horizontal_modes` and `preset_modes` is one of the entity's
values, such as `heat`, or an object with these keys:

| Name    | Type   | Description                             | Default          |
| ------- | ------ | --------------------------------------- | ---------------- |
| `value` | string | The value, as the entity has it         | required         |
| `name`  | string | Replaces the name                       | Home Assistant's |
| `icon`  | string | Replaces the icon or the card's drawing |                  |

### Controls and groups

Each item of `controls` is an entity ID, or an object with these keys:

| Name        | Type    | Description                                               | Default      |
| ----------- | ------- | --------------------------------------------------------- | ------------ |
| `entity`    | string  | The entity                                                | required     |
| `name`      | string  | Replaces the entity's name                                | the entity's |
| `icon`      | string  | Replaces the entity's icon                                | the entity's |
| `read_only` | boolean | Only shows the state, even if the entity could be changed | `false`      |

Each item of `groups` is an object with these keys:

| Name       | Type   | Description                                            | Default            |
| ---------- | ------ | ------------------------------------------------------ | ------------------ |
| `name`     | string | The group's name                                       | "Controls"         |
| `icon`     | string | The group's icon                                       | `mdi:tune-variant` |
| `summary`  | list   | Entities whose states are shown at the end of the line |                    |
| `controls` | list   | The group's controls, as above                         |                    |

## What it shows

- **The header:** the mode's icon in its colour, the name, and what the device is doing. A tap on the name opens the
  thermostat's own dialog. A device that never confirms its commands, such as one controlled over infrared, says so
  under its name.
- **The target temperature,** with − and + on its sides and the current temperature under it. Presses in a row are sent
  as one command, a second after the last. The new target is shown at once, and goes back if the command fails.
- **The scale,** from the lowest to the highest target the device takes. A line marks the current temperature and a
  handle the target, and the stretch between them is in the mode's colour. Drag the handle or tap the scale to set the
  target. On a touch screen it moves only when the finger goes sideways, so scrolling the page over it changes nothing.
  With the keyboard, the arrow keys move the target by a step, Page Up and Page Down by ten, and Home and End to the
  ends.
- **The modes,** each chosen one in its own colour. All of them are named when the names fit, and otherwise the chosen one.
- **The fan, the two air directions and the preset,** a tile for each that the device has. A tap opens the choices, and
  another picks one.
- **Your own controls and groups.**

A thermostat with a low and a high target has both numbers and both handles. A tap on a number picks which one − and +
change, and neither can pass the other. While the device is off, the temperatures, the scale and the tiles of the fan, the air and the preset are dimmed, and still work.

### The fan and the air

Manufacturers have different numbers of fan speeds and air directions and call them what they like. The card draws as
many as there are, the fan as that many bars and the directions at even angles.

It finds the order from the names it knows, such as `low`, `medium_high`, `UpMid`, `far_left` or plain numbers. When
even one name of a control isn't known, the whole control is shown as words, as a wrong drawing would be worse than none.
If its choices are listed in order, from the slowest to the fastest, from the top down or from left to right, add the
control to `in_order` and they are drawn by that order. The order is the one in the card's own list, such as
`swing_modes`, when there is one.

### What the device is doing

The text at the right of the header is what the device itself reports, such as "Heating" or "Idle". For a device that
doesn't report it, it is the mode.

Some integrations only work it out from the temperatures. If the device's power is measured, set the sensor as `power`,
and the card tells from it.

| Mode              | Over `power_limit`         | Under it |
| ----------------- | -------------------------- | -------- |
| Heat, cool or dry | Heating, Cooling or Drying | Idle     |
| Automatic         | Running                    | Idle     |
| Fan only          | Blowing                    | Blowing  |
| Off               | Off                        | Off      |

A water heater over the limit is heating, whatever its mode is called.

An automation that turns the device off can have its reason shown there. Set an entity with the reason as `status`, and
its state when there is none as `status_normal`.

## Your own controls

Any entity can be on the card in two ways, as a tile in `controls` or as a row in a group of `groups`.

| Entity                                                                         | As a tile                  | In a group                 |
| ------------------------------------------------------------------------------ | -------------------------- | -------------------------- |
| `switch`, `input_boolean`, `light`, `fan`, `humidifier`, `automation`, `siren` | A tap switches it          | A switch                   |
| `button`, `input_button`, `script`, `scene`                                    | A tap presses or starts it | A button                   |
| `select`, `input_select`                                                       | A tap opens its options    | A dropdown                 |
| `number`, `input_number`                                                       | A tap opens its control    | − and + and a number field |
| `text`, `input_text`                                                           | A tap opens its field      | A text field               |
| Anything else, such as a sensor                                                | Its state, a tap opens it  | Its state                  |

Tiles are two on a line. A group is one line on the card, with its name and the states in its `summary`, and a tap opens
its controls over the card. An entity that is unavailable can't be changed, and its tile is dimmed.

## Layouts

**`full`** shows everything on the card, and takes a whole section's width in a sections view.

**`compact`** is two rows high, with the name, the current temperature and the target. The button at its end shows the mode,
the fan and the air, and opens everything else under the card, or over it when there is no room below. The reason from `status` is shown under the name.

<img src="https://raw.githubusercontent.com/jesmak/thermostat-control-card/main/docs/images/compact-light.png#gh-light-mode-only" width="410" alt="The living room's heat pump in the compact layout, two rows high">
<img src="https://raw.githubusercontent.com/jesmak/thermostat-control-card/main/docs/images/compact-dark.png#gh-dark-mode-only" width="410" alt="The living room's heat pump in the compact layout, two rows high">

The card's height follows from what is on it and ends on a whole row of a sections view. It never changes with the
card's width or with what the device is doing. Texts that don't fit are cut short, with the whole text as a tooltip.

The card follows the theme. The modes have Home Assistant's own colours, such as `--state-climate-heat-color`.

## Examples

### A heat pump with everything

```yaml
type: custom:thermostat-control-card
entity: climate.living_room
current_temperature: sensor.living_room_temperature
power: sensor.heat_pump_power
preset_modes:
  - none
  - quiet
  - powerful
controls:
  - switch.heat_pump_fireplace_mode
  - entity: sensor.outdoor_temperature
    name: Outdoors
groups:
  - name: Price control
    icon: mdi:cash-clock
    summary:
      - input_number.price_limit
    controls:
      - input_boolean.price_control
      - input_number.price_limit
      - sensor.electricity_price
status: input_select.heat_pump_blocked_by
status_normal: Nothing
```

### Two rows on a busy dashboard

```yaml
type: custom:thermostat-control-card
entity: climate.bedroom
layout: compact
```

### Air directions with names of their own

```yaml
type: custom:thermostat-control-card
entity: climate.office
swing_modes:
  - value: position_1
    name: Ceiling
  - position_2
  - position_3
  - value: position_4
    name: Floor
in_order:
  - swing_mode
```

### A radiator thermostat with no frills

```yaml
type: custom:thermostat-control-card
entity: climate.hallway_radiator
hide:
  - modes
  - preset_mode
```

## Translating

The card's texts are in `src/localize/languages/`, one JSON file per language, named by its language code, such as
`en.json` and `fi.json`. To add a language, copy `en.json` to the new language's code, such as `sv.json`, and translate
the values. A file may name a region, such as `pt-br.json`. It is used for `pt-BR`, falling back to a file for the
language alone (`pt.json`), and then to English. Nothing else needs changing. The card finds the file by itself and uses
it when Home Assistant is set to that language. A text left out falls back to English. The names of modes, fan speeds,
directions and entities come from Home Assistant.

| Language | State      |
| -------- | ---------- |
| English  | Up to date |
| Finnish  | Up to date |

## Development

Requires Node 22.13 or newer.

```
npm install
npm run check
```

`npm run check` typechecks, lints, checks formatting, runs the tests and builds `dist/thermostat-control-card.js`, which
is the file the Marketplace installs and is committed to the repository.

| Path                             | What it contains                                               |
| -------------------------------- | -------------------------------------------------------------- |
| `src/thermostat-control-card.ts` | The card itself                                                |
| `src/styles.ts`, `src/size.ts`   | Its styles, and its height in rows from the same measures      |
| `src/editor.ts`                  | The visual editor                                              |
| `src/places.ts`, `src/draw.ts`   | The order of fan speeds and air directions, and their drawings |
| `src/target.ts`                  | One or two targets, their limits and steps, and the scale      |
| `src/doing.ts`                   | What the device is doing                                       |
| `src/controls.ts`                | The user's own controls and the services they call             |
| `src/localize/languages/`        | The card's texts, one JSON file per language                   |
| `docs/screenshots.json`          | The made-up data the README's screenshots are taken from       |
| `tests/`                         | Tests, run with vitest                                         |

## Support

Hey dude! Help me out for a couple of :beers: or a :coffee:!

[![coffee](https://www.buymeacoffee.com/assets/img/custom_images/black_img.png)](https://www.buymeacoffee.com/jesmak)

## License

MIT, see [LICENSE](LICENSE).

[releases-shield]: https://img.shields.io/github/release/jesmak/thermostat-control-card.svg?style=for-the-badge
[release-date-shield]: https://img.shields.io/github/release-date/jesmak/thermostat-control-card?style=for-the-badge
[releases]: https://github.com/jesmak/thermostat-control-card/releases
[downloads-shield]: https://img.shields.io/github/downloads/jesmak/thermostat-control-card/total.svg?style=for-the-badge
[marketplace-shield]: https://img.shields.io/badge/Marketplace-Custom-orange.svg?style=for-the-badge
[marketplace]: https://my.home-assistant.io/redirect/marketplace_repository/?owner=jesmak&repository=thermostat-control-card&category=plugin
[license-shield]: https://img.shields.io/github/license/jesmak/thermostat-control-card.svg?style=for-the-badge
