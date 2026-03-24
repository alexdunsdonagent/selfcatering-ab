#!/usr/bin/env node

// Generate radically different property page variants using Claude API
//
// Usage:
//   node generate.mjs --property property.json --count 5
//   node generate.mjs --property property.json --count 5 --strategies "minimal-design,bold-cta,dark-theme"

import Anthropic from '@anthropic-ai/sdk';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';

const PROMPT = readFileSync('prompt.md', 'utf8');
const VARIANTS_DIR = 'variants';

const STRATEGIES = [
  'urgency-focused', 'social-proof-heavy', 'minimal-design', 'price-anchored',
  'image-first', 'mobile-card', 'feature-led', 'location-led', 'comparison-style',
  'storytelling', 'bold-cta', 'trust-first', 'dark-theme', 'split-layout', 'single-scroll',
];

// --- Parse CLI args ---
const args = process.argv.slice(2);

function getArg(name) {
  const idx = args.indexOf(`--${name}`);
  return idx !== -1 ? args[idx + 1] : null;
}

const propertyFile = getArg('property');
const count = parseInt(getArg('count') || '5', 10);
const strategiesArg = getArg('strategies');
const controlFile = getArg('control');

if (!propertyFile) {
  console.error('Usage: node generate.mjs --property property.json [--count 5] [--control control.html] [--strategies "minimal-design,bold-cta"]');
  process.exit(1);
}

if (!existsSync(propertyFile)) {
  console.error(`Property file not found: ${propertyFile}`);
  process.exit(1);
}

const property = JSON.parse(readFileSync(propertyFile, 'utf8'));
const control = controlFile && existsSync(controlFile) ? readFileSync(controlFile, 'utf8') : null;

// Pick strategies
let picked;
if (strategiesArg) {
  picked = strategiesArg.split(',').map(s => s.trim());
} else {
  // Shuffle and pick N
  const shuffled = [...STRATEGIES].sort(() => Math.random() - 0.5);
  picked = shuffled.slice(0, count);
}

// Ensure variants dir exists
const propertyCode = property.code || 'unknown';
const outDir = `${VARIANTS_DIR}/${propertyCode}`;
if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

// --- Generate ---
const client = new Anthropic();

console.log(`Generating ${picked.length} variants for ${property.name || propertyCode}`);
console.log(`Strategies: ${picked.join(', ')}\n`);

for (let i = 0; i < picked.length; i++) {
  const strategy = picked[i];
  const letter = String.fromCharCode(97 + i); // a, b, c...
  const variantId = `variant-${letter}`;

  console.log(`--- ${variantId}: ${strategy} ---`);

  const userPrompt = `${PROMPT}

## Property data:
${JSON.stringify(property, null, 2)}

## Diversity strategy: ${strategy}

${control ? `## Current page (control):\n${control}` : '## No control page provided — design from scratch using the property data above.'}

Generate a radically different variant following the "${strategy}" strategy. Return the JSON object.`;

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 8192,
      messages: [{ role: 'user', content: userPrompt }],
    });

    const text = response.content[0].text;

    // Extract JSON from response (handle markdown code blocks)
    let jsonStr = text;
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) jsonStr = jsonMatch[1];

    // Try to parse — if it's not valid JSON, try to find the JSON object
    let parsed;
    try {
      parsed = JSON.parse(jsonStr.trim());
    } catch {
      const objMatch = jsonStr.match(/\{[\s\S]*\}/);
      if (objMatch) parsed = JSON.parse(objMatch[0]);
      else throw new Error('Could not extract JSON from response');
    }

    if (!parsed.html) throw new Error('No html field in response');

    // Save variant
    const filename = `${outDir}/${variantId}.html`;
    writeFileSync(filename, parsed.html);
    console.log(`  Saved: ${filename}`);
    console.log(`  Name: ${parsed.variant_name || strategy}`);
    console.log(`  Size: ${(Buffer.byteLength(parsed.html) / 1024).toFixed(1)}KB\n`);
  } catch (err) {
    console.error(`  Failed: ${err.message}\n`);
  }
}

// Save control if provided
if (control) {
  writeFileSync(`${outDir}/control.html`, control);
  console.log(`Control saved: ${outDir}/control.html`);
}

console.log(`\nDone. Variants in ${outDir}/`);
console.log(`\nNext: deploy to selfcatering.co.uk and set up Google Ads tracking template.`);
