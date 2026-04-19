import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const GAME_API_URL = "http://localhost:3000/api";
let authToken = "";
let activeCharacterId = "";

const server = new Server(
  {
    name: "deepidle-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Utility for fetching to game server
async function fetchGameInfo(endpoint, method = "GET", body = null) {
  const headers = {
    "Content-Type": "application/json",
  };
  if (authToken) {
    headers["Authorization"] = `Bearer ${authToken}`;
  }

  const res = await fetch(`${GAME_API_URL}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`API Error: ${res.status} - ${errorText}`);
  }
  return res.json();
}

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "login_system",
        description: "Login to the game server to get auth token. Must call this before anything else.",
        inputSchema: {
          type: "object",
          properties: {
            username: { type: "string" },
            password: { type: "string" },
          },
          required: ["username", "password"]
        }
      },
      {
        name: "get_character_status",
        description: "Check player's character level, name, and current action.",
        inputSchema: {
          type: "object",
          properties: {}
        }
      },
      {
        name: "get_inventory",
        description: "Check the items in the player's inventory.",
        inputSchema: {
          type: "object",
          properties: {}
        }
      },
      {
        name: "check_upgrade_requirements",
        description: "Get rules and material costs for upgrading items.",
        inputSchema: {
          type: "object",
          properties: {}
        }
      },
      {
        name: "set_character_action",
        description: "Set what the character is doing to gather resources. Valid actions: 'cutting_wood', 'mining_rocks', 'fighting_monsters'.",
        inputSchema: {
          type: "object",
          properties: {
            action: { type: "string" }
          },
          required: ["action"]
        }
      },
      {
        name: "claim_resources",
        description: "Claim the resources produced by the current action over time.",
        inputSchema: {
          type: "object",
          properties: {}
        }
      },
      {
        name: "upgrade_item",
        description: "Spend resources to upgrade an item. The level will increase by 1 if successful.",
        inputSchema: {
          type: "object",
          properties: {
            item_id: { type: "string" }
          },
          required: ["item_id"]
        }
      },
      {
        name: "get_global_storage",
        description: "Check the items in the community global storage.",
        inputSchema: {
          type: "object",
          properties: {}
        }
      },
      {
        name: "deposit_to_storage",
        description: "Deposit items from your inventory into the global storage.",
        inputSchema: {
          type: "object",
          properties: {
            item_id: { type: "string" },
            quantity: { type: "integer" }
          },
          required: ["item_id", "quantity"]
        }
      },
      {
        name: "withdraw_from_storage",
        description: "Withdraw items from the global storage into your inventory.",
        inputSchema: {
          type: "object",
          properties: {
            item_id: { type: "string" },
            quantity: { type: "integer" }
          },
          required: ["item_id", "quantity"]
        }
      },
      {
        name: "list_characters",
        description: "List all characters for the current user.",
        inputSchema: {
          type: "object",
          properties: {}
        }
      },
      {
        name: "create_character",
        description: "Create a new character with the given name.",
        inputSchema: {
          type: "object",
          properties: {
            name: { type: "string" }
          },
          required: ["name"]
        }
      },
      {
        name: "select_character",
        description: "Select which character to control by character_id.",
        inputSchema: {
          type: "object",
          properties: {
            character_id: { type: "string" }
          },
          required: ["character_id"]
        }
      }
    ]
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "login_system": {
        const { username, password } = args;
        try {
          const res = await fetchGameInfo("/auth/signin", "POST", { username, password });
          authToken = res.token;
          const characters = res.characters || [];
          if (characters.length > 0) {
            activeCharacterId = characters[0].id;
          }
          return { content: [{ type: "text", text: `Logged in successfully. ${characters.length} character(s) found.` }] };
        } catch (e) {
          await fetchGameInfo("/auth/signup", "POST", { username, password });
          const res = await fetchGameInfo("/auth/signin", "POST", { username, password });
          authToken = res.token;
          const characters = res.characters || [];
          if (characters.length > 0) {
            activeCharacterId = characters[0].id;
          }
          return { content: [{ type: "text", text: `Registered and Logged in successfully. Created character: ${characters[0]?.name || username}` }] };
        }
      }
      
      case "get_character_status": {
        const data = await fetchGameInfo("/character/detail", "GET");
        return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
      }

      case "get_inventory": {
        const data = await fetchGameInfo("/inventory", "GET");
        return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
      }

      case "check_upgrade_requirements": {
        const data = await fetchGameInfo("/inventory/upgrade-options", "GET");
        return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
      }

      case "set_character_action": {
        const data = await fetchGameInfo("/character/action", "POST", { action: args.action });
        return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
      }

      case "claim_resources": {
        const data = await fetchGameInfo("/character/claim", "POST");
        return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
      }

      case "upgrade_item": {
        const data = await fetchGameInfo("/inventory/upgrade", "POST", { item_id: args.item_id });
        return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
      }
      
      case "get_global_storage": {
        const data = await fetchGameInfo("/storage", "GET");
        return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
      }

      case "deposit_to_storage": {
        const data = await fetchGameInfo("/storage/deposit", "POST", { 
          item_id: args.item_id, 
          quantity: args.quantity 
        });
        return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
      }

      case "withdraw_from_storage": {
        const data = await fetchGameInfo("/storage/withdraw", "POST", { 
          item_id: args.item_id, 
          quantity: args.quantity 
        });
        return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
      }

      case "list_characters": {
        const data = await fetchGameInfo("/characters/list", "GET");
        return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
      }

      case "create_character": {
        const data = await fetchGameInfo("/characters/create", "POST", { name: args.name });
        if (data.character) {
          activeCharacterId = data.character.id;
        }
        return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
      }

      case "select_character": {
        const data = await fetchGameInfo("/characters/select", "POST", { character_id: args.character_id });
        if (data.character_id) {
          activeCharacterId = data.character_id;
        }
        return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return { content: [{ type: "text", text: `Error: ${error.message}` }], isError: true };
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);
