import { stitch } from "@google/stitch-sdk";
import type { Project } from "@google/stitch-sdk";
import type { Screen } from "@google/stitch-sdk";

type DeviceType = "DEVICE_TYPE_UNSPECIFIED" | "MOBILE" | "DESKTOP" | "TABLET" | "AGNOSTIC";
type ModelId = "MODEL_ID_UNSPECIFIED" | "GEMINI_3_PRO" | "GEMINI_3_FLASH";

export class StitchClient {
  async listProjects(): Promise<Project[]> {
    return await stitch.projects();
  }

  async getProject(projectId: string) {
    const project = stitch.project(projectId);
    const screens = await project.screens();
    return {
      projectId,
      screens: screens.map((s) => ({
        screenId: s.screenId,
        data: s.data,
      })),
    };
  }

  async createProject(title: string): Promise<Project> {
    return await stitch.createProject(title);
  }

  async listScreens(projectId: string): Promise<Screen[]> {
    const project = stitch.project(projectId);
    return await project.screens();
  }

  async getScreen(projectId: string, screenId: string): Promise<Screen> {
    const project = stitch.project(projectId);
    return await project.getScreen(screenId);
  }

  async generateScreen(
    projectId: string,
    prompt: string,
    deviceType?: string,
    modelId?: string
  ): Promise<Screen> {
    const project = stitch.project(projectId);
    return await project.generate(
      prompt,
      (deviceType as DeviceType) || undefined,
      (modelId as ModelId) || undefined
    );
  }

  async editScreen(
    projectId: string,
    screenId: string,
    prompt: string
  ): Promise<Screen> {
    const project = stitch.project(projectId);
    const screen = await project.getScreen(screenId);
    return await screen.edit(prompt);
  }

  async getScreenCode(projectId: string, screenId: string): Promise<string> {
    const project = stitch.project(projectId);
    const screen = await project.getScreen(screenId);
    const html = await screen.getHtml();
    return html;
  }

  async getScreenImage(projectId: string, screenId: string): Promise<{ base64: string; mimeType: string }> {
    const project = stitch.project(projectId);
    const screen = await project.getScreen(screenId);
    const imageUrl = await screen.getImage();

    // The SDK returns a download URL; fetch and convert to base64
    const response = await fetch(imageUrl);
    const buffer = Buffer.from(await response.arrayBuffer());
    const contentType = response.headers.get("content-type") || "image/png";
    return {
      base64: buffer.toString("base64"),
      mimeType: contentType,
    };
  }

  async extractDesignContext(projectId: string, screenId: string) {
    // Use the SDK's tool API to call extract_design_context if available
    const toolsResult = await stitch.listTools();
    const extractTool = toolsResult.tools.find(
      (t) => t.name === "extract_design_context"
    );

    if (extractTool) {
      return await stitch.callTool("extract_design_context", {
        projectId,
        screenId,
      });
    }

    // Fallback: return the HTML for manual analysis
    const html = await this.getScreenCode(projectId, screenId);
    return {
      projectId,
      screenId,
      html,
      note: "extract_design_context tool not available. Raw HTML provided.",
    };
  }

  async generateVariants(
    projectId: string,
    screenId: string,
    prompt: string,
    variantCount?: number,
    creativeRange?: string,
    aspects?: string[]
  ): Promise<Screen[]> {
    const project = stitch.project(projectId);
    const screen = await project.getScreen(screenId);

    const variantOptions: Record<string, unknown> = {};
    if (variantCount) variantOptions.variantCount = variantCount;
    if (creativeRange) variantOptions.creativeRange = creativeRange;
    if (aspects) variantOptions.aspects = aspects;

    return await screen.variants(prompt, variantOptions);
  }
}
