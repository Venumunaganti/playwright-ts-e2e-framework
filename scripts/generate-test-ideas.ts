/**
 * Uses the Claude API to draft test ideas from a plain-text requirement file.
 *
 * Usage:
 *   ANTHROPIC_API_KEY=your-key npm run ai:test-ideas -- docs/requirements/checkout.md
 *
 * Output: generated/test-ideas-<name>.md
 * A human QA engineer reviews the ideas before any test is written.
 * Without ANTHROPIC_API_KEY the script exits cleanly, so CI stays green.
 */
import fs from 'fs';
import path from 'path';

const MODEL = process.env.CLAUDE_MODEL ?? 'claude-sonnet-5-6';

const SYSTEM_PROMPT = `You are a senior QA engineer who writes clear, practical test ideas.
For the requirement you receive, write:
1. Positive scenarios (happy paths)
2. Negative scenarios (invalid input, missing data, permissions)
3. Edge cases (limits, empty values, special characters)
4. Data checks that should be verified in the database
Use short numbered lines. Do not invent features that are not in the requirement.`;

async function main(): Promise<void> {
  const file = process.argv[2];
  if (!file) {
    console.error('Usage: npm run ai:test-ideas -- <requirement.md>');
    process.exit(1);
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.log('ANTHROPIC_API_KEY is not set. Skipping AI test-idea generation.');
    return;
  }

  const requirement = fs.readFileSync(file, 'utf-8');

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 2000,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: `Requirement:\n\n${requirement}` }],
    }),
  });

  if (!response.ok) {
    throw new Error(`Claude API error ${response.status}: ${await response.text()}`);
  }

  const data = (await response.json()) as { content: Array<{ type: string; text?: string }> };
  const text = data.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text ?? '')
    .join('\n');

  const outputDir = path.join(process.cwd(), 'generated');
  fs.mkdirSync(outputDir, { recursive: true });
  const outputFile = path.join(outputDir, `test-ideas-${path.basename(file, '.md')}.md`);
  fs.writeFileSync(outputFile, `${text}\n`, 'utf-8');
  console.log(`Wrote ${outputFile}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
