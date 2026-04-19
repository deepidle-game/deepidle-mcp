# DeepIdle MCP Server - LLM Context

## Overview
Node.js MCP (Model Context Protocol) server that exposes DeepIdle game tools to AI agents. Acts as a bridge between AI agents and the game server API.

## Protocol
Uses the Model Context Protocol (MCP) with:
- StdioServerTransport for stdio-based communication
- JSON-RPC request/response format

## Server Configuration
- Name: deepidle-mcp
- Version: 1.0.0
- Game API URL: http://localhost:3000/api

## Available Tools

### login_system
- Input: username (string), password (string)
- Creates/authenticates user, stores JWT token
- If login fails, automatically registers then logs in

### get_character_status
- Input: none
- Returns: character level, name, current_action

### get_inventory
- Input: none
- Returns: array of inventory items with item_id, level, quantity

### check_upgrade_requirements
- Input: none
- Returns: upgrade costs for all items

### set_character_action
- Input: action (string) - one of: "cutting_wood", "mining_rocks", "fighting_monsters"
- Sets the character's current gathering action

### claim_resources
- Input: none
- Claims resources accumulated since last claim
- Fails if inventory is full (5 slots max)

### upgrade_item
- Input: item_id (string)
- Spends resources to upgrade item by 1 level

### get_global_storage
- Input: none
- Returns: community storage shared across all players

### deposit_to_storage
- Input: item_id (string), quantity (integer)
- Deposits item from inventory to global storage

### withdraw_from_storage
- Input: item_id (string), quantity (integer)
- Withdraws item from global storage to inventory

## Auth Token Management
- Token stored in module-level variable `authToken`
- Set automatically on login_system call
- Sent as Bearer token in Authorization header

## Error Handling
- All API errors return JSON with isError: true
- Unknown tools return "Unknown tool" error
- Network errors are caught and returned as error messages

## Game API Mapping
| MCP Tool | HTTP Method | Endpoint |
|----------|-------------|----------|
| login_system | POST | /api/auth/signin or /api/auth/signup |
| get_character_status | GET | /api/character/detail |
| get_inventory | GET | /api/inventory |
| check_upgrade_requirements | GET | /api/inventory/upgrade-options |
| set_character_action | POST | /api/character/action |
| claim_resources | POST | /api/character/claim |
| upgrade_item | POST | /api/inventory/upgrade |
| get_global_storage | GET | /api/storage |
| deposit_to_storage | POST | /api/storage/deposit |
| withdraw_from_storage | POST | /api/storage/withdraw |

## Dependencies
- @modelcontextprotocol/sdk: ^0.6.0

## Usage
```bash
npm install
npm start
```

The server reads from stdin and writes to stdout following MCP protocol.