# Design research notes

Method: text-based review of 20 reference sites/collections via search (Awwwards listings and case studies, Codrops write-ups, design-system documentation, portfolio roundups). Live visual inspection of the sites in Chrome was not completed (browser permission was pending), so layout observations below come from published descriptions and design-system docs, not from my own screenshots.

| # | Reference | What it contributed |
|---|-----------|--------------------|
| 1 | Awwwards – Portfolio Honors / Developer Award lists | Recurring winners lean on scroll-driven storytelling, strong page transitions, big type. Studio375, Phantom.Land, Elliott Mangham, Adcker all appear in Portfolio Honors in 2025–26. |
| 2 | Bruno Simon (Site of the Month, Jan 2026) | Three.js world as the portfolio. Lesson: 3D is memorable, but it is heavy and hard on recruiters; use it as a single focal element, not the whole site. |
| 3 | Stas Bondar (GSAP Site of the Week/Month) | GSAP + Three.js together; physics-flavoured micro-interactions. |
| 4 | Codrops: "3D portfolio built without a single 3D model" | React Three Fiber + GSAP + Vite stack; procedural geometry instead of authored models keeps weight down. Same stack as this build. |
| 5 | Simone – open-world space portfolio | Map-style navigation; reminder that novelty navigation costs usability. |
| 6 | Linear | Near-black surfaces (#08090a family), hairline borders, one accent, dense small type. Also: the look is now the default output of AI design tools, so it needs a point of view to avoid reading as generic. |
| 7 | Vercel / Geist | Shadow-as-border hairlines, Geist Sans + Mono, grid as a visible aesthetic, pill status badges. |
| 8 | Apple | One idea per screen, very large type with tightened tracking, generous whitespace, frosted-glass nav. |
| 9 | Framer templates / Framer marketing | Scroll-driven reveals, hover reveals, interactive project overlays; page transitions treated as a core feature. |
| 10 | Brittany Chiang | The reference for a clear, recruiter-friendly structure: who I am, where I worked, what I built, how to reach me. |
| 11 | Josh W. Comeau | Delight in small interactions; personality in a technical context. |
| 12 | Cassie Evans | Craft-level SVG animation; motion that explains. |
| 13 | Tania Rascia | Career timeline on the home page: credibility fast. |
| 14 | Andrew McCarthy / Devon Stank (Colorlib roundup) | Original takes on the developer homepage; video/visual identity beyond a template. |
| 15 | Dribbble – dark AI / glassmorphism shots | Glass panels with thin luminous borders; AI visual language of nodes, gradients, HUD overlays. |
| 16 | Behance / Contra developer portfolio case studies | Project case studies framed as products: problem, solution, stack, outcomes. |
| 17 | SiteInspire | Curated filtering by style; confirms restrained, editorial typography as the counter-trend to heavy effects. |
| 18 | Rishi's "engineering travel journal" redesign (LinkedIn) | A direct critique of identical dark developer templates: personality has to be designed in. |
| 19 | Linear aesthetic decoded (buildmvpfast) | Tokens, density, keyboard-first affordances (command palette). |
| 20 | Geist Pixel / Geist Mono usage on dev sites | Mono labels as a texture layer that signals "engineer" immediately. |

## What this means for the build

1. **Do not ship the generic Linear/AI-template look.** Differentiate with: a procedural 3D point field that morphs between the three disciplines (database lattice → software graph → neural net), an editorial serif italic accent against grotesk type, and HUD-style mono annotations.
2. **One hero idea.** Apple-style: name, role, one visual. Everything else is secondary.
3. **3D as a focal object, not the navigation.** Recruiters must reach projects and contact without learning an interface.
4. **Case studies as product pages.** Problem → solution → architecture → stack → features → links, with a custom visual per project.
5. **Motion budget.** GSAP for scroll choreography, Framer Motion for UI state and page transitions, Three.js only in the hero, `prefers-reduced-motion` honoured everywhere, render loop paused off-screen.
