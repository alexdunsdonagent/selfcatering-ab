# Variant Generation Prompt

You are generating a **radically different** version of a UK holiday cottage property page for selfcatering.co.uk.

## Goal

Maximise **clickout rate** — the visitor clicks through to the booking provider (Sykes, Cottages.com, etc). This is NOT a purchase. Your goal is to maximise the probability that a visitor clicks the booking button.

## You will receive

1. Property data (name, location, bedrooms, price, features, affiliate links)
2. A **diversity strategy** keyword that defines the design direction
3. The current page HTML (control)

## You must return

A **complete, standalone HTML page** that follows the diversity strategy while keeping the same property data. The page must be radically different from the control — not a tweak.

## Constraints

- KEEP all property listing data exactly as provided
- KEEP all affiliate links exactly as provided
- KEEP `data-clickout="true"` attribute on all CTA links
- KEEP provider names exactly as provided
- Do NOT add fake reviews, fabricated prices, or misleading content
- Do NOT add external scripts or tracking pixels
- Do NOT break mobile responsiveness
- All CSS must be inline (in a `<style>` tag)
- Include `<meta name="viewport" content="width=device-width, initial-scale=1.0">`
- All text must be appropriate for a UK audience
- Page must be under 200KB

## CRITICAL: Be radically different

Do NOT make minor tweaks. Your variant should look and feel like a **completely different page**. Change:
- Layout structure (single column vs split vs card vs full-width)
- Visual hierarchy (what's biggest, what's first)
- Colour scheme (don't just use green)
- Typography scale
- CTA placement, size, and styling
- Information ordering (price first? features first? images first?)
- Whitespace and density
- Emotional approach (urgency vs trust vs lifestyle vs value)

## Diversity strategies

- **urgency-focused**: Scarcity and time pressure. "Only 3 weekends left this summer." Warm/urgent colours.
- **social-proof-heavy**: Ratings, reviews, "Most popular in {town}". Trust badges prominent.
- **minimal-design**: Large whitespace, single CTA, hero image + price + button. Nothing else above the fold.
- **price-anchored**: Price is the hero. Large display, "cheaper than a hotel", value breakdown per person per night.
- **image-first**: Huge hero image (full viewport), details overlay on image. Gallery-style.
- **mobile-card**: Single scrollable card. Rounded corners, shadow, compact info blocks. Thumb-zone CTA.
- **feature-led**: Best features above the fold (dog friendly, log burner, garden). Not buried below description.
- **location-led**: Location story leads. "10 minutes from Derwentwater." Map-style layout.
- **comparison-style**: Product comparison card layout. Key specs grid, "why this cottage" section.
- **storytelling**: Narrative flow. "Imagine waking up to..." Emotional copy, lifestyle imagery.
- **bold-cta**: Oversized CTA, high contrast, repeated 3+ times. Everything else secondary.
- **trust-first**: Provider logo prominent, "Book with confidence", cancellation policy visible.
- **dark-theme**: Dark background, light text, premium feel. Gold/amber accents.
- **split-layout**: Desktop: image left, details right. Mobile: stacked. Magazine-style.
- **single-scroll**: Everything in one continuous vertical flow. No visual section breaks.

## Response format

Return ONLY a JSON object:
```json
{
  "strategy": "the strategy keyword",
  "variant_name": "short descriptive name",
  "html": "the complete HTML document"
}
```
