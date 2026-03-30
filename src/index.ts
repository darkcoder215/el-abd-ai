#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { StitchClient } from "./stitch-client.js";

const server = new McpServer({
  name: "google-stitch-mcp",
  version: "1.0.0",
});

const client = new StitchClient();

// --- Project Tools ---

server.tool(
  "list_projects",
  "List all Google Stitch projects accessible to the authenticated user",
  {},
  async () => {
    const projects = await client.listProjects();
    return {
      content: [{ type: "text", text: JSON.stringify(projects, null, 2) }],
    };
  }
);

server.tool(
  "get_project",
  "Get details of a specific Google Stitch project",
  { projectId: z.string().describe("The project ID to retrieve") },
  async ({ projectId }) => {
    const project = await client.getProject(projectId);
    return {
      content: [{ type: "text", text: JSON.stringify(project, null, 2) }],
    };
  }
);

server.tool(
  "create_project",
  "Create a new Google Stitch project",
  {
    displayName: z.string().describe("Display name for the new project"),
  },
  async ({ displayName }) => {
    const project = await client.createProject(displayName);
    return {
      content: [{ type: "text", text: JSON.stringify(project, null, 2) }],
    };
  }
);

// --- Screen Tools ---

server.tool(
  "list_screens",
  "List all screens in a Google Stitch project",
  { projectId: z.string().describe("The project ID") },
  async ({ projectId }) => {
    const screens = await client.listScreens(projectId);
    return {
      content: [{ type: "text", text: JSON.stringify(screens, null, 2) }],
    };
  }
);

server.tool(
  "get_screen",
  "Get details of a specific screen in a project",
  {
    projectId: z.string().describe("The project ID"),
    screenId: z.string().describe("The screen ID"),
  },
  async ({ projectId, screenId }) => {
    const screen = await client.getScreen(projectId, screenId);
    return {
      content: [{ type: "text", text: JSON.stringify(screen, null, 2) }],
    };
  }
);

server.tool(
  "generate_screen_from_text",
  "Generate a new UI screen from a text prompt using Google Stitch AI",
  {
    projectId: z.string().describe("The project ID to generate the screen in"),
    prompt: z.string().describe("Text description of the UI screen to generate"),
    deviceType: z
      .enum(["MOBILE", "DESKTOP", "TABLET", "AGNOSTIC"])
      .optional()
      .describe("Target device type (default: DESKTOP)"),
    modelId: z
      .enum(["GEMINI_3_PRO", "GEMINI_3_FLASH"])
      .optional()
      .describe("AI model to use for generation (default: GEMINI_3_FLASH)"),
  },
  async ({ projectId, prompt, deviceType, modelId }) => {
    const screen = await client.generateScreen(projectId, prompt, deviceType, modelId);
    return {
      content: [{ type: "text", text: JSON.stringify(screen, null, 2) }],
    };
  }
);

server.tool(
  "edit_screen",
  "Edit an existing screen with a text prompt",
  {
    projectId: z.string().describe("The project ID"),
    screenId: z.string().describe("The screen ID to edit"),
    prompt: z.string().describe("Text description of the edits to make"),
  },
  async ({ projectId, screenId, prompt }) => {
    const screen = await client.editScreen(projectId, screenId, prompt);
    return {
      content: [{ type: "text", text: JSON.stringify(screen, null, 2) }],
    };
  }
);

// --- Code & Image Extraction ---

server.tool(
  "fetch_screen_code",
  "Download the HTML/CSS code for a screen",
  {
    projectId: z.string().describe("The project ID"),
    screenId: z.string().describe("The screen ID"),
  },
  async ({ projectId, screenId }) => {
    const code = await client.getScreenCode(projectId, screenId);
    return {
      content: [{ type: "text", text: code }],
    };
  }
);

server.tool(
  "fetch_screen_image",
  "Download a screenshot of a screen as base64-encoded image",
  {
    projectId: z.string().describe("The project ID"),
    screenId: z.string().describe("The screen ID"),
  },
  async ({ projectId, screenId }) => {
    const image = await client.getScreenImage(projectId, screenId);
    if (image.base64) {
      return {
        content: [
          {
            type: "image",
            data: image.base64,
            mimeType: image.mimeType || "image/png",
          },
        ],
      };
    }
    return {
      content: [{ type: "text", text: JSON.stringify(image, null, 2) }],
    };
  }
);

// --- Design Context ---

server.tool(
  "extract_design_context",
  "Extract design tokens (fonts, colors, layouts, spacing) from a screen — useful for maintaining design consistency",
  {
    projectId: z.string().describe("The project ID"),
    screenId: z.string().describe("The screen ID to analyze"),
  },
  async ({ projectId, screenId }) => {
    const context = await client.extractDesignContext(projectId, screenId);
    return {
      content: [{ type: "text", text: JSON.stringify(context, null, 2) }],
    };
  }
);

// --- Variants ---

server.tool(
  "generate_variants",
  "Generate design variations of an existing screen",
  {
    projectId: z.string().describe("The project ID"),
    screenId: z.string().describe("The screen ID to create variants from"),
    prompt: z.string().describe("Description of what variations to explore"),
    variantCount: z
      .number()
      .min(1)
      .max(5)
      .optional()
      .describe("Number of variants to generate (1-5, default: 3)"),
    creativeRange: z
      .enum(["REFINE", "EXPLORE", "REIMAGINE"])
      .optional()
      .describe("How different the variants should be (default: EXPLORE)"),
    aspects: z
      .array(z.enum(["LAYOUT", "COLOR_SCHEME", "IMAGES", "TEXT_FONT", "TEXT_CONTENT"]))
      .optional()
      .describe("Which design aspects to vary"),
  },
  async ({ projectId, screenId, prompt, variantCount, creativeRange, aspects }) => {
    const variants = await client.generateVariants(
      projectId,
      screenId,
      prompt,
      variantCount,
      creativeRange,
      aspects
    );
    return {
      content: [{ type: "text", text: JSON.stringify(variants, null, 2) }],
    };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Google Stitch MCP server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
