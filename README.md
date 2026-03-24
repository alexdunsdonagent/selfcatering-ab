# selfcatering-ab

A/B test property pages on selfcatering.co.uk. Generate radical design variants with Claude, let Google Ads split traffic and measure results. No custom A/B tools needed.

Based on the [200stores.com approach](https://200stores.com): URL parameter switches template, Google Ads rotates evenly, results in Google Ads dashboard.

## How it works

1. **Generate** — Claude creates 5 radically different page designs for a property
2. **Deploy** — Richard adds nginx rule: `?tpl=variant-a` serves variant file (~2 hours one-time)
3. **Ads** — Google Ads tracking template rotates traffic across variants
4. **Wait** — 750+ clicks per variant for significance (~6-7 weeks across top 20-50 properties)
5. **Read** — Winner is the variant with highest clickout rate in Google Ads
6. **Promote** — Winner becomes default. Generate new variants. Repeat.

## Quick start

```bash
npm install
export ANTHROPIC_API_KEY=sk-...

# Create a property data file (see example-property.json)
# Then generate 5 variants:
node generate.mjs --property example-property.json --count 5

# Or pick specific strategies:
node generate.mjs --property example-property.json --strategies "minimal-design,bold-cta,dark-theme"
```

Variants are saved to `variants/{property-code}/variant-a.html` etc.

## Property data format

```json
{
  "code": "kmtr",
  "name": "Meadow View Cottage",
  "location": "Keswick, Cumbria, Lake District",
  "sleeps": 6,
  "bedrooms": 3,
  "bathrooms": 2,
  "rating": 4.8,
  "price_from": 95,
  "price_unit": "per night",
  "features": ["Dog friendly", "Log burner", "Free WiFi", "Private parking", "Enclosed garden"],
  "description": "Beautifully restored 19th-century stone cottage...",
  "provider": "Sykes Holiday Cottages",
  "affiliate_url": "https://www.sykes.co.uk/cottage/meadow-view-12345",
  "image_url": "https://placehold.co/1200x400/e8f5e9/2d7a3a?text=Meadow+View"
}
```

## Traffic reality

No single property gets enough clicks for fast A/B testing. Solution: test across a group.

| Approach | Properties | Clicks/week | Variants | Time to 750/variant |
|----------|-----------|-------------|----------|-------------------|
| Single property | 1 | ~34 | 6 | ~2 years |
| Top 20 | 20 | ~200 | 6 | ~23 weeks |
| Top 50 | 50 | ~300 | 3 | ~8 weeks |
| Top 50, big lifts | 50 | ~300 | 3 | ~3-4 weeks (100/variant) |

Recommendation: top 50 properties, 3 variants, accept you're looking for big lifts (15+ points).

## Google Ads setup

1. Add tracking template to property campaigns: `{lpurl}?tpl={_variant}`
2. Create ad variations with custom parameter `_variant` set to `control`, `variant-a`, `variant-b`
3. Set ad rotation to "Rotate evenly"
4. Results visible in Google Ads filtered by ad variation

Also filterable in Google Analytics and Microsoft Clarity since `?tpl=` is in the URL.

## What Richard needs to do (one-time, ~2 hours)

Add an nginx rule: if `?tpl=` parameter is present, serve the variant HTML file. If absent, serve the default page.

```nginx
# Example — exact implementation depends on existing config
if ($arg_tpl) {
    # Sanitise: only allow alphanumeric + hyphens
    set $safe_tpl $arg_tpl;
    rewrite ^ /variants/$property_code/$safe_tpl.html break;
}
```

Variant files go in a directory on the server. Drop in new HTML files to add variants.
