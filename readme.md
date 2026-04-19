# DeepIdle MCP Server

MCP (Model Context Protocol) server that exposes DeepIdle game tools to AI agents.

## Overview

This Node.js server implements the MCP protocol to provide AI agents with tools for interacting with the DeepIdle game server. It wraps the game HTTP API with the MCP tool interface.

## Prerequisites

- Node.js 18+
- DeepIdle game server running on localhost:3000

## Installation

```bash
cd mcp-server

# Install dependencies
npm install
```

## Running

```bash
npm start
```

The server communicates via stdio (stdin/stdout) following the MCP protocol.

## Available Tools

| Tool | Description |
|------|-------------|
| `login_system` | Login or signup to game server |
| `get_character_status` | Check level, name, current action |
| `get_inventory` | View your 5-slot inventory |
| `check_upgrade_requirements` | Get upgrade costs |
| `set_character_action` | Set gathering action |
| `claim_resources` | Collect gathered resources |
| `upgrade_item` | Upgrade an item |
| `get_global_storage` | View shared storage |
| `deposit_to_storage` | Deposit to shared storage |
| `withdraw_from_storage` | Withdraw from shared storage |

## Configuration

The server connects to the game API at `http://localhost:3000/api` by default. To change this, modify the `GAME_API_URL` constant in `index.js`.

## Project Structure

```
mcp-server/
├── index.js          # Main MCP server implementation
├── package.json      # Dependencies
├── package-lock.json # Lock file
└── node_modules/     # Dependencies (do not commit)
```

## Dependencies

- `@modelcontextprotocol/sdk`: MCP protocol implementation

## How It Works

1. AI client connects via MCP protocol (stdio)
2. Server lists available tools
3. AI client calls tools via JSON-RPC
4. Server forwards calls to game API
5. Server returns results to AI client