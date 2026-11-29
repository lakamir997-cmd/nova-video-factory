# Running the NOVA scenario generator

The manual GitHub Actions workflow is named **Generate NOVA scenario**.

## One-time repository configuration

In GitHub repository Settings → Secrets and variables → Actions:

1. Add repository secret `NOVA_LLM_API_KEY` with the API key from the selected OpenAI-compatible provider.
2. Add repository variable `NOVA_LLM_MODEL` with the exact model identifier supported by that provider.
3. Optionally add repository variable `NOVA_LLM_BASE_URL` for a compatible API endpoint. If omitted, the adapter uses `https://api.openai.com/v1`.

Never put an API key in a source file, workflow input, or commit.

## Generate a scenario

Open Actions → **Generate NOVA scenario** → Run workflow. Enter the topic, audience, duration, and verified key points (one per line). When the run succeeds, download the `nova-scenario-...` artifact. The JSON is checked for beat order, exact timing, allowed styles, and Iranian-Persian voice direction before it is uploaded.

The workflow creates a scenario document only. It does not render a video yet; renderer integration is a separate stage.
