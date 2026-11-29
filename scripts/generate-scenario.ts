import {readFile, writeFile} from "node:fs/promises";
import {resolve} from "node:path";
import {generateScenarioWithLLM} from "../src/engine/scenario/index";
import type {ScenarioBrief} from "../src/engine/scenario/types";

async function main() {
  const inputPath = resolve(process.argv[2] ?? "input/scenario-brief.json");
  const outputPath = resolve(process.argv[3] ?? "out/scenario.json");
  const brief = JSON.parse(await readFile(inputPath, "utf8")) as ScenarioBrief;
  const apiKey = process.env.NOVA_LLM_API_KEY;
  const model = process.env.NOVA_LLM_MODEL;
  if (!apiKey || !model) {
    throw new Error("Set NOVA_LLM_API_KEY and NOVA_LLM_MODEL before generating a scenario.");
  }
  const scenario = await generateScenarioWithLLM(brief, {
    apiKey,
    model,
    baseUrl: process.env.NOVA_LLM_BASE_URL,
    temperature: Number(process.env.NOVA_LLM_TEMPERATURE ?? "0.85"),
  });
  await writeFile(outputPath, JSON.stringify(scenario, null, 2) + "\n", "utf8");
  console.log("Scenario saved to " + outputPath);
}
main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
