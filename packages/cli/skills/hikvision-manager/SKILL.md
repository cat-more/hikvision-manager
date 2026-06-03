---
name: hikvision-manager
description: "Manage Hikvision platform resources: personnel, cards, vehicles, organizations, groups, bindings, and system diagnostics via hikvision-manager CLI."
---

# Hikvision Manager

Use this skill to interact with Hikvision platform management system.

## Requirements

- Node.js 18+
- `hikvision-manager` CLI installed globally: `npm install -g hikvision-manager`
- Platform credentials configured: `hikvision-cli config set host <host>`, `hikvision-cli config set appKey <key>`, `hikvision-cli config set appSecret <secret>`

## Workflow

1. **Check configuration** — verify credentials and platform connectivity
2. **Identify the operation** — personnel, card, vehicle, org, group, binding, sync, system, service
3. **Execute via CLI** — run the appropriate `hikvision-cli <command>` with options
4. **Format output** — default output format is `table`, use `-f json|yaml` for programmatic use

## Operations

### Personnel Management
- `hikvision-cli person add` — create person with name, phone, org
- `hikvision-cli person list` — list persons with pagination
- `hikvision-cli person search` — search by name/phone/ID card
- `hikvision-cli person delete` — delete person by ID

### Card Management
- `hikvision-cli card add` — bind card to person
- `hikvision-cli card list` — list cards
- `hikvision-cli card unbind` — unbind card

### Vehicle Management
- `hikvision-cli vehicle add` — add vehicle with plate, person
- `hikvision-cli vehicle list` — list vehicles
- `hikvision-cli vehicle delete` — delete vehicle

### Organization
- `hikvision-cli org list` — list org tree
- `hikvision-cli org find` — find org by path

### Groups
- `hikvision-cli group list` — list resource groups
- `hikvision-cli group create` — create group

### Bindings
- `hikvision-cli binding list` — list person-card/person-vehicle/person-group bindings

### System & Diagnostics
- `hikvision-cli system info` — platform system info
- `hikvision-cli system health` — health check
- `hikvision-cli service start|stop|restart` — manage platform service

### Data Sync
- `hikvision-cli sync org` — sync org tree
- `hikvision-cli sync person` — sync person data

## Output Formats

Use `-f table` (default) for human readability, `-f json` for programmatic use.

## Common Options

| Option | Description |
|--------|-------------|
| `-h, --host <host>` | Override platform host |
| `-f, --format <format>` | Output format: table\|json\|yaml |
| `-v, --verbose` | Verbose output |

## Safety

- Never output raw `appKey`/`appSecret` values
- Use `hikvision-cli config show` to verify configuration (values are masked)