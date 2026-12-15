# N2M Automotive — website

Next.js 16 · React 19 · Tailwind 4 · GSAP 3 · Three.js · Lenis

All text, prices, services, offers and contact details live in plain JSON files
in `content/`. You do not need to touch any code to change them.

---

## Running it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start        # serve the production build
```

Needs Node 18 or newer.

---

## ⚠ Before this goes live

Everything below is a placeholder. Search the `content/` folder for `TODO:` to
find them all — anything still marked `TODO:` is hidden or shown as "coming
soon" on the site rather than printed raw, so nothing embarrassing leaks, but
the page is weaker until they are filled in.

### `content/config.json`

| Field | What is needed |
|---|---|
| `email` | Workshop email address |
| `address.line1`, `line2`, `pincode` | Full workshop address |
| `mapsUrl` | Google Maps share link — the contact page currently falls back to a *search* for "N2M Automotive Chennai" |
| `geo.lat` / `geo.lng` | Optional, improves local SEO |
| `hours[].time` | Real opening hours |
| `social.instagram` and others | Social links. Empty ones are hidden automatically |
| `stats` | Replace the generic numbers with real ones — years trading, cars serviced, team size |
| `about.body` | The founding story. Lines still marked `TODO:` show in a "still to write" box on the About page |
| `testimonials` | Paste real Google / WhatsApp reviews |
| `seo.siteUrl` | Your real domain. **This one matters** — it feeds the sitemap, robots.txt and all canonical URLs |

### `content/services.json`

**Every price is a demo value carried over from the old site.** Go through all
ten services and set real figures, or change `pricingType` to `"quote"`.

- `pricingType`: `fixed` · `from` · `range` · `quote`
- `status`: set to `"hidden"` to take a service off the site without deleting it
- Check `duration`, `included`, `benefits` and `notes` read true for how you
  actually work — the copy was written to be plausible, not from your process

### `content/offers.json`

All three offers are marked DEMO. Offers disappear from the site automatically
the day after `endDate`, so expired ones can be left in place as a record.

### Turn off the demo banner

When the real content is in, set `showDemoNotice` to `false` in
`content/config.json`. That removes the amber strip at the top of every page.

---

## Hero background

The hero sits on a CSS-built detailing studio — dark room, linear LED tubes on
the walls and ceiling, wet concrete floor with reflections. It exists so the
hero is not empty while a photograph is pending.

**To use a real photograph:** drop the file in `public/assets/` and set
`heroImage` in `content/config.json`:

```jsonc
"heroImage": "/assets/hero.jpg"
```

It replaces the CSS studio with no layout change. Use a 16:9 image, at least
2400px wide, with the subject right-of-centre so the headline has clear space.

The prompt used to brief the image is in `docs-hero-prompt.txt` at the
project root.

**Swapping it later:** Next caches optimized images keyed by URL, so writing a
new file over `hero.jpg` will keep serving the old one. Either give the new
file a different name, or clear the cache — note it is `.next/dev/cache/images`
under Turbopack, not `.next/cache/images`:

```bash
rm -rf .next/dev/cache/images .next/cache/images
```

Source files from an image generator are usually 5–7 MB PNGs with an unused
alpha channel. Re-encode before committing:

```bash
node -e "require('sharp')('IN.png').flatten({background:'#000'}).resize({width:2560}).jpeg({quality:86,mozjpeg:true}).toFile('public/assets/hero.jpg')"
```

---

## Adding photographs

There are no real photos yet. Until one is supplied, every image slot renders
generated brand artwork — a per-service motif on a carbon and brand-gradient
background. It is designed to look finished rather than empty, so the site is
presentable today.

To add real images:

1. Put files in `public/assets/services/` or `public/assets/gallery/`
2. Point at them from the JSON:

```jsonc
// content/services.json — on any service
"image": "/assets/services/ceramic-coating.jpg"

// content/config.json — on any gallery item
"src": "/assets/gallery/workshop-01.jpg"
```

The layout does not change when you swap artwork for a photo. Gallery tile size
comes from the `span` field: `wide`, `tall` or `normal`.

Recommended: landscape 1600×1000 or larger, under 400 KB each. Next.js converts
them to AVIF/WebP automatically.

---

## How the motion works

The site has three motion tiers, chosen per visitor at runtime
(`src/lib/capability.js`):

| Tier | Who gets it | What runs |
|---|---|---|
| **full** | Desktop and high-end devices with WebGL2, >4 cores, >4 GB RAM, fine pointer | WebGL shader hero, 3D alloy wheel, interactive neural background, canvas particles, film grain, smooth scroll |
| **lite** | Phones, tablets, low-memory or low-core devices, data-saver, 2G | CSS gradient hero, generated artwork instead of 3D, no neural background; the instrument cluster still runs, scroll reveals and smooth scroll only |
| **still** | Anyone with "reduce motion" on in their OS | No animation at all. Everything renders in its final state |

This matters because most of the traffic for a Chennai workshop is mid-range
Android. Those visitors never download the WebGL code at all — it is lazy-loaded
behind both a tier check and an intersection observer.

**To preview a tier**, add `?motion=lite`, `?motion=still` or `?motion=full` to
any URL.

### Why there are two reveal systems

| Use | Component | Driven by |
|---|---|---|
| Anything on the **first screen** — hero, page headers | `fx/Entrance`, `fx/CurtainHeading` | CSS keyframes only |
| Anything **below the fold** | `fx/Reveal`, `fx/SplitHeading` | GSAP + ScrollTrigger |

GSAP is lazy-loaded and lands around 0.7–1.8 s depending on the connection.
Below the fold nobody notices, and it buys real scroll triggers. Above the
fold it was the whole problem: the page painted at ~0.2 s and then sat with
its headline and buttons at `opacity: 0` until the chunk arrived, so the
first screen appeared blank and then snapped in all at once.

`Entrance` and `CurtainHeading` ship **no JavaScript**. Their keyframes start
on the frame the element paints — measured starting ~35 ms *before* first
contentful paint — and the sequence is staged through a `--enter-delay`
custom property set inline, so a server component can choreograph a whole
screen. `CurtainHeading` takes its lines as a prop instead of discovering
them with SplitText, which is what let it drop the `document.fonts.ready`
wait too.

So: **put a new first-screen element in `Entrance`, everything else in
`Reveal`.** If a reveal ever needs to survive GSAP failing to load, both
GSAP-driven components un-hide themselves after 900 ms.

---

## The services section — instrument cluster

The home page browses services through a recreation of the supplied dashboard
reference photograph — speedometer left, tachometer right, service readout in
the gap between them.

```
src/components/sections/ServicesDashboard.jsx   transmission + overlay state
src/components/cluster/ClusterGauge.jsx         one dial (both gauges use it)
src/components/cluster/InstrumentCluster.jsx    the two dials + readout
src/components/cluster/ServiceDetailModal.jsx   detail overlay
src/components/cluster/ServiceSchematic.jsx     ten animated technical illustrations
src/components/fx/NeuralField.jsx               pointer-reactive background
```

### How the cluster is built, and why not in WebGL

The dials are **SVG**, the binnacle around them is **CSS 3D**, and the motion
is **GSAP**. There is no Three.js in this section, deliberately: the cluster is
viewed straight on and never rotates far enough to reveal real geometry, so a
WebGL pass would buy nothing a gradient cannot fake while costing a canvas, a
context, and a fallback path on every phone that loads the page. The 3D on this
page stays in `WheelShowcase`, where the object actually turns.

What produces the depth instead:

| Effect | How |
|---|---|
| Machined bezel | Multi-stop linear gradients lit from opposing sides, stroked as rings |
| Recessed dial | Off-centre radial face gradient + an occlusion ring + a hard lip shadow |
| Glass | A standing highlight, plus a reflection band that crosses every ~9s |
| Needle | Tapered quad with a specular edge, a hot tip, a counterweight, and a cast shadow |
| Pivot | Four stacked rings from dark collar to bright cap, with one specular dot |
| Binnacle | Layered CSS gradients, a hood shadow, and `translateZ` separation under one shared `perspective` |
| Parallax | `--px`/`--py` written from a rAF on pointermove, **quantised to 0.08** so the transform changes a handful of times per gesture; a CSS transition blends the steps on the compositor |

Two things were measured and deliberately avoided, because both halved the
frame rate: putting `--px` inside a gradient's position (repaints a
full-size gradient every frame) and writing a new `rotate3d` every frame
(re-rasterises both SVG dials). The specular highlight is a fixed gradient
that gets *translated*, and the tilt is quantised.

**Nothing that moves every frame carries a blur.** SVG filters and
`drop-shadow` re-rasterise whenever the filtered subtree changes, so the needle
glow and the arc bloom are stacked wide/narrow shapes at low opacity instead.
Filters appear only on static furniture, which the browser rasterises once.

The frame loop writes about a dozen DOM attributes and never re-renders React —
GSAP tweens a plain `engine` object and `apply()` pushes the result out. React
renders only when the service index changes.

### Ignition and the gear change

The start-up sequence plays **once**, the first time the cluster is scrolled to
(`armed` is latched by the dashboard's IntersectionObserver, so scrolling past
it again does not replay it). While it runs, `fx.suppress` stops `apply()`
touching the edge rings and shift lights, because the calibration sweep would
otherwise overwrite the start-up flash frame by frame.

A gear change fires: shift lights fill left-to-right → redline segments light in
order → the needle drops on `back.out`, which undershoots and settles the way a
real needle does → a light ring pulses out across both dials → the binnacle
takes a 3.5px settle → the gear counter rolls over with its own overshoot → the
schematic and the text change.

The ten centre illustrations are CSS-only. Each service holds for 3.2s, so the
whole draw-on finishes inside ~0.75s and the diagram is complete and readable
for most of its dwell. They pause when the section is offscreen.

### The transmission

Each service owns one 20 km/h band of the speedometer. Road speed crosses its
band **linearly and never pauses** — the revs are what sawtooth inside it:

1. The revs drop away as the new gear engages, while road speed carries
   straight on through the change.
2. The revs build back toward the shift point as speed crosses the band.
3. At the top of the band the gear changes and the service advances.

Inside a gear, road speed is engine speed through a fixed ratio, so the two
needles are locked to the same curve. Linear on purpose: an eased climb made
the needle fastest right before each change, which lurched.

The tachometer carries the gear number, 1 through 10, one per service.
Wrapping back to the first service is a braking phase with a rev-matched
downshift blip — the only time road speed falls.

**Tuning:** `T_SEGMENT` (time per service) and `T_SHIFT` (the rev drop) at
the top of `InstrumentCluster.jsx`.

### The centre panel

Shows what the job actually is, rather than describing it: a line-art motif
per service — spray gun, shield, bucket seat, dashcam — because most visitors
will not read a category label but everyone recognises a picture. It swaps to
a real photograph automatically the moment one is set on the service in
`content/services.json`.

The whole panel is the button that opens the detail overlay, so there is no
separate call-to-action box competing with the instruments.

### Controls

Deliberately invisible. The visible control strip and the list of all ten
services underneath were removed at the client's request — the cluster already
carries every detail for the selected service, so a single link to
`/services` replaces them.

What remains: it runs on its own, **pauses while the pointer is over it** (so
it will not move on while you are reading), and resumes when you leave. Arrow
keys, Home/End and Space work when the cluster has focus; horizontal swipe
works on touch. Opening the detail overlay pauses it, and closing resumes on
the same service — never back at the first.

### Where this departs from the reference, and why

| Point | Decision |
|---|---|
| Cabin scene | A driver's-seat view with a steering wheel, and a scroll-driven camera push into the instruments, were built and then **removed at the client's request**. The cluster now sits in an ordinary section. Nothing else depended on it. |
| Gauge sides | The earlier written brief said tachometer left. The **photo shows speedometer left, tachometer right**, and the photo was named the authority. |
| Speedometer range | Brief said 0–360; the photo reads **0–260**. Photo wins. |
| Palette | The brief's burgundy / performance-orange / honeycomb palette does not appear anywhere in this photograph, which is black, white and red. The dials follow the photo; `#FF542E` is used for the service accents in the centre panel. |
| Shift lights | The reference has no shift-light bar. The progressive warning is **the red zone itself lifting** as the revs close on it, which keeps the dial faithful. |
| Coolant gauge | Static at its midpoint and never animated, so it cannot read as live vehicle data. |
| Top telemetry | The photo's "20.0 °C" slot carries the **N2M brand identifier** instead — inventing a temperature readout would be fabricated diagnostics. The clock is real. |

### Pricing

`priceConfirmed` and `durationConfirmed` on each service in
`content/services.json` are **false** until the workshop confirms a real
figure. While false the cluster and the overlay show **ON QUOTATION** and hide
the duration, so no unconfirmed number is presented to a customer as a
commitment. Set a service's flag to `true` once its price is real.

---

## Project layout

```
content/              All editable content (JSON)
public/assets/        Logo, and your photos
src/
  app/                Routes — one folder per page
  components/
    chrome/           Nav, footer, floating WhatsApp dock
    sections/         Page sections (hero, instrument cluster, process, …)
    ui/               Cards, buttons, section headings
    fx/               Motion and WebGL layer
      shaders/        GLSL for the hero background
  lib/
    content.js        Reads and filters the JSON
    format.js         Prices, dates, WhatsApp deep links
    capability.js     Motion tier detection
    gsap.js           Single lazy loader for GSAP + plugins
scripts/
  make-logo-transparent.mjs   Regenerates the alpha logo from logo.png
```

### Routes

`/` · `/about` · `/services` · `/services/[slug]` (one per service) ·
`/offers` · `/process` · `/gallery` · `/contact`

All 21 pages are prerendered as static HTML at build time, so the site can be
hosted anywhere and loads instantly.

---

## Enquiries

There is no backend and no database. Every enquiry path opens WhatsApp with a
message pre-written — the visitor still presses send. Nothing is submitted to or
stored by the website, which also means there is nothing to secure or maintain.

The contact form validates fields, then builds the message and opens
`wa.me/919840018566`. To change the number, edit `whatsapp` and `phoneE164` in
`content/config.json`.

---

## Deploying

**Vercel** (easiest): push to GitHub, import the repo, accept the defaults. It
detects Next.js on its own. Editing a JSON file and pushing triggers a rebuild.

**Any Node host**: `npm run build` then `npm start`.

After the domain is pointed, set `seo.siteUrl` in `content/config.json` to the
real address, then submit `https://your-domain/sitemap.xml` in Google Search
Console.

---

## SEO already in place

- Per-page titles and descriptions; per-service titles and canonical URLs
- `AutoRepair` structured data site-wide (name, phone, address, area served)
- `Service` structured data on each of the ten service pages, with price where
  one is set
- Auto-generated `sitemap.xml` and `robots.txt` covering all 21 pages
- Open Graph and Twitter card tags
- Semantic headings, breadcrumbs on service pages, alt text throughout

The one thing SEO still needs from you is the real address and the real domain.

---

## Notes

- The logo supplied (`public/assets/logo.png`) has a solid black background
  baked in. `public/assets/logo-transparent.png` is a keyed version generated by
  `scripts/make-logo-transparent.mjs`, and is what the site uses. If the logo is
  ever replaced, drop the new file in as `logo.png` and re-run that script.
- The 3D wheel is generated from code, not a downloaded model — nothing to
  license and nothing extra to load.
- The previous demo site is still in `../n2m-vite` and is untouched.
