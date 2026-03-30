# Google Stitch MCP Server

An MCP (Model Context Protocol) server that integrates with [Google Stitch](https://stitch.withgoogle.com/) — an AI-powered UI design generation platform. This server lets AI agents generate, edit, and manage UI designs through natural language.

## Features

- **Project Management** — Create, list, and inspect Stitch projects
- **Screen Generation** — Generate UI screens from text prompts using Gemini models
- **Screen Editing** — Edit existing screens with natural language instructions
- **Code Extraction** — Download HTML/CSS code from generated designs
- **Screenshot Capture** — Get screen images as base64-encoded data
- **Design Context** — Extract design tokens (fonts, colors, layouts) from screens
- **Design Variants** — Generate multiple variations of a screen with configurable creativity

## Tools

| Tool | Description |
|------|-------------|
| `list_projects` | List all accessible Stitch projects |
| `get_project` | Get project details and its screens |
| `create_project` | Create a new Stitch project |
| `list_screens` | List all screens in a project |
| `get_screen` | Get details of a specific screen |
| `generate_screen_from_text` | Generate a new UI screen from a text prompt |
| `edit_screen` | Edit an existing screen with a text prompt |
| `fetch_screen_code` | Download HTML/CSS code for a screen |
| `fetch_screen_image` | Get a screenshot of a screen |
| `extract_design_context` | Extract design tokens from a screen |
| `generate_variants` | Generate design variations of a screen |

## Setup

### Prerequisites

- Node.js >= 18
- A Google Cloud project with the Stitch API enabled
- Authentication via one of:
  - `STITCH_API_KEY` environment variable
  - Google Cloud Application Default Credentials (`gcloud auth application-default login`)

### Installation

```bash
npm install
npm run build
```

### MCP Configuration

Add to your MCP client configuration (Claude Code, Cursor, VS Code, etc.):

```json
{
  "mcpServers": {
    "google-stitch": {
      "command": "node",
      "args": ["<path-to-project>/dist/index.js"],
      "env": {
        "STITCH_API_KEY": "your-api-key-here"
      }
    }
  }
}
```

Or using npx (after publishing):

```json
{
  "mcpServers": {
    "google-stitch": {
      "command": "npx",
      "args": ["google-stitch-mcp"],
      "env": {
        "STITCH_API_KEY": "your-api-key-here"
      }
    }
  }
}
```

## Usage Examples

### Generate a login page

```
Use the generate_screen_from_text tool with:
- projectId: "your-project-id"
- prompt: "A modern login page with email and password fields, social login buttons, and a dark theme"
- deviceType: "DESKTOP"
```

### Extract design tokens for consistency

```
Use extract_design_context on an existing screen, then reference
those tokens when generating new screens to maintain visual consistency.
```

### Create design variants

```
Use generate_variants to explore different color schemes, layouts, or
typography for an existing screen design.
```

## Built With

- [@google/stitch-sdk](https://www.npmjs.com/package/@google/stitch-sdk) — Official Google Stitch SDK
- [@modelcontextprotocol/sdk](https://www.npmjs.com/package/@modelcontextprotocol/sdk) — MCP server framework

## License

MIT
