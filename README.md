# Reynald Rubias — portfolio

A static, dependency-free portfolio site for a WordPress & GoHighLevel
specialist. Three files do the work: one HTML document, one stylesheet, one
small script. No build step, no framework, no npm install. Drop the folder on
any host and it runs.

```
index.html              the whole page
thanks.html             confirmation page for the no-JS submit path
assets/css/style.css    19 numbered sections, tokens at the top
assets/js/main.js       nav, scrollspy, reveals, work filter, form
assets/img/             21 WebP images
tools/make-og-cover.py  regenerates the social share card
```

**Weight:** 10.6 KB HTML + 12.5 KB CSS + 2.7 KB JS gzipped, plus 480 KB of
images that all load lazily except the hero portrait. Two Google Fonts.

---

## Before you publish

**1. Activate the contact form — one click, and it only works once you do.**

The form posts to `https://formsubmit.co/reynald.rubias@gmail.com`. FormSubmit
needs no account: the address in the `action` *is* the configuration. But the
**first submission triggers a one-time confirmation email** from FormSubmit.
Until you click the link in it, nothing is delivered — silently. So submit the
form once yourself after going live, then go and click that link.

Once activated, swap the raw address for the hashed endpoint FormSubmit emails
you (`https://formsubmit.co/<hash>`), so the address isn't sitting in the page
source for scrapers. Nothing else needs to change.

Submissions arrive as a table with the field names as labels — which is why the
inputs are named `Name`, `Email`, `Phone`, `Needs`, `Message` rather than
camelCase. Rename them and the email's labels change with them.

There are three delivery paths, and all three reach the same inbox:

- **JS on (almost everyone)** — `main.js` posts to FormSubmit's `/ajax/`
  endpoint in the background and shows an inline confirmation. The visitor
  never leaves the page.
- **Anything goes wrong** — offline, endpoint moved, CORS policy changed,
  malformed JSON — the `.catch` falls through to a native `form.submit()`.
  That leaves the page and lands on `thanks.html` via the `_next` field. An
  enquiry is never swallowed.
- **JS off** — the browser posts natively and FormSubmit redirects to
  `thanks.html` the same way.

If you ever replace the action with a placeholder, `main.js` spots it and falls
back to a pre-filled `mailto:` instead of posting into the void.

The form includes a honeypot named `_gotcha` — FormSubmit recognises that name
and drops anything that fills it. It's positioned off-screen rather than
`display:none`, because bots skip hidden inputs.

**2. Check the domain.** Five places assume `reynaldrubias.xo.je` — the
canonical link, `og:url`, `og:image`, the JSON-LD `url`, and the form's `_next`
field. That last one matters most: if it points at a domain you don't control,
anyone submitting without JS lands on a stranger's site.

---

## The design

Dark editorial. The brief was "premium, not a typical freelancer portfolio,"
which mostly means resisting the things that make a site look generic.

**Ink, not black.** `#08090B` with a warm tint rather than `#000`, so shadows
have somewhere to go. Text is warm ivory `#F2EFEA`, not pure white — softer,
and it stops the page feeling like a terminal.

**One accent, used sparingly.** Warm amber `#E8B67C`. Not SaaS blue, not the
acid green every dark template ships with. It appears on eyebrows, the hero's
serif phrase, the final workflow node, tick marks, and focus rings — and
nowhere else. Restraint is what makes an accent read as deliberate.

**One serif moment.** Instrument Serif italic carries the two words *book work*
in the headline, the stat numerals, and the step numbers. Everything else is
Instrument Sans. A single typographic flourish reads as confidence; five read
as indecision.

**The portrait is staged, not pasted.** A transparent cutout stands inside a
panel with a spotlight cone above and a pool of light at the feet, so he's
grounded rather than floating. This is the main reason the design is dark: in
the earlier light version the white suit dissolved into a pale background. On
near-black under a spotlight it's the strongest asset on the page.

**Layout does the differentiating.** Services are an asymmetric bento — two
wide cards carrying illustrations, two narrow ones — rather than a flat 2×2
grid. Work screenshots sit in miniature browser frames so they read as shipped
sites. The lead-flow section is five nodes across one raised panel. The FAQ and
contact sections pin their left column against a scrolling right one.

**About does not, and must not.** A sticky grid item's containing block is the
whole grid container, not the row it sits in — so a sticky portrait doesn't stop
at the end of the copy column, it keeps travelling and parks itself on top of
whatever comes next. Here that was the facts strip: the photo covered "Based
in" and half of "Working hours". Sticky was buying a small effect on a layout
where the copy column is far taller than the photo anyway. If it's ever wanted
back, it needs a wrapper that ends at the copy row, not a bare grid item.

**Gutters are doubled up on purpose.** In About, the space between the
portrait and the copy comes from two independent declarations — the grid's
`column-gap` and a `padding-inline-start` on the copy column — and the photo
sits in a padded mount on top of that. This looks redundant and is: that
section kept reading as though the text was jammed against the photograph, so
now no single override, cached stylesheet or stubborn grid track can collapse
the gutter on its own. Together they resolve to 98px at 1024 and 131px at 1440.
The same instinct applies anywhere a hard-edged image sits beside text.

**About is laid out with named grid areas**, not source order:

```
head  head          intro spans full width
media copy          portrait | prose
facts facts         spec strip spans full width
```

Three things were wrong before and all three came from the same cause — the
intro and the facts list were nested *inside* the copy column. The section
heading was competing with the portrait for width instead of introducing the
whole section, and four label/value pairs stacked in a 36rem measure made a
long thin ladder trailing off the bottom. Naming the areas states the row
structure once instead of inferring it from where blocks happen to sit in the
markup, which is what made earlier passes fragile.

The `head` row holds **only the title**. The lead paragraph sits at the top of
the copy column instead, which is less obvious than it looks: when the lead was
up in the full-width intro it ran to a 32rem measure and left the entire right
half of that row empty, and the portrait below it started well under the first
line of prose — an L-shaped hole through the middle of the section. Moving it
down means the photo's top edge and the first line of text begin on the same
line. Don't move it back.

The intro uses `.about__h` and `.about__lead` rather than the shared `.sec__h`
and `.lead`. That's deliberate: `.lead` is a single class (0,1,0) and lost to
`.about__copy > p` (0,1,1), so the opening line kept rendering at body size —
a lead paragraph that didn't look like one. Dedicated classes remove the
collision instead of out-specifying it, and the lead is selected as
`.about__copy > .about__lead` (0,2,0) so it clears that rule outright.

One knock-on to watch: the paragraph that gets the brighter `--text` treatment
is selected as `.about__lead + p`, not `:first-child`. Once the lead moved into
the copy column, `:first-child` started matching the lead itself and the step
down into body grey landed one paragraph too late.

### Type scale

Headings and lead text are `clamp()` values in `:root`, so there is no
breakpoint math for type anywhere in the stylesheet. The hero runs 2.5rem →
4.25rem, section headings 1.95rem → 3.25rem.

The hero cap matters more than it looks. It was 5.5rem for a while, which
sounds impressive and wasn't: the headline sits in a ~620px column, and 88px
there wrapped to four lines of thirteen characters — a tall ragged block
rather than a headline. At 68px it settles into three lines of about
eighteen. If you rewrite the headline, recheck this; a shorter line can
afford more size.

Body sizes are fixed rather than fluid, and split into two families on
purpose:

```
prose   --t-body  17px   long-form paragraphs (About)
        --t-sm    16px   card copy, FAQ answers, process steps
UI      --t-xs    14px   labels, captions, chips, nav
        --t-micro 11px   eyebrows and stamps
```

An earlier scale shared one 13px value between an FAQ answer and a nav link.
Real prose was rendering at chrome size, and that single decision was most of
why the page read cheap. If you add a paragraph meant to be read in
sentences, reach for `--t-sm` or `--t-body`, never `--t-xs`.

Two things that are easy to get wrong here. First, `.lead` is a single class,
so it loses to a selector like `.about__copy > p` — the About lead paragraph
was quietly rendering at body size and the section had a lead that didn't look
like one. If you add a lead anywhere, check nothing more specific is setting
`font-size` on the same element. Second, prose keeps drifting back down the
scale as sections get edited; the ones that had to be lifted were the service
card tick lists, the project descriptions, and the note under the send button.

### Cache busting

`style.css` and `main.js` are both linked with a `?v=` query string. Static
hosts commonly serve CSS with a long `max-age` and no ETag, which means an
edited stylesheet can keep rendering from a visitor's disk cache for hours —
you fix something, reload, and see the old file. Bump the number in both tags
whenever you change either file.

### Box padding

Three rungs, and every card, panel, node and field group picks one:
`--box-sm` for dense tiles, `--box` for standard cards, `--box-lg` for the
flow panel, form, and final CTA. Nothing sets a bespoke padding value — that
is what keeps boxes aligned to each other rather than each drifting a few
pixels off.

One deliberate exception: `.viz--graph`, the workflow illustration, uses a
fixed `1.75rem` inset because its SVG wires are drawn to absolute coordinates
(16 viewBox units to 1rem) and would slide off their nodes if the padding
flexed. It's commented inline where it happens.

### Breakpoints

A four-rung ladder. No section invents its own.

```
< 30rem   ( <480px)  small phone
  30rem   ( 480px)   large phone      — two-up label/value rows
  48rem   ( 768px)   tablet portrait  — two-column grids appear
  64rem   (1024px)   laptop           — desktop nav, split layouts
  72rem   (1152px)   large laptop     — three/four-column grids
```

An earlier version had fourteen thresholds. Layouts changed at unrelated
moments, which is exactly what makes in-between widths feel broken.

### Colour contrast

Body text (`--text-2`, `#A8AEB8`) is 8.9:1 on the ink canvas. Tertiary text
(`--text-3`, `#7C848F`) is 5.3:1 — it was one notch darker in an earlier pass
and failed AA at small sizes, so it was lifted. If you darken it again, check
it: most of the page's small print uses it.

---

## What the JavaScript does

All of it is optional. Turn JS off and the page still works — every section
renders, the FAQ opens and closes natively, the form submits and validates via
the browser.

- **Mobile nav** — burger toggle with `aria-expanded`, closes on Escape and on
  link click, returns focus to the button.
- **Header hairline** — a bottom border fades in once you scroll past 8px.
- **Scrollspy** — underlines the nav link for the section in view.
- **Scroll reveals** — a staggered fade-up, but only for elements that start
  below the fold. Anything already visible on load is left alone, so there's no
  flash of empty page. Skipped entirely under `prefers-reduced-motion`.
- **Work filter** — All / WordPress / Funnels / Automation, plus show-all. Six
  of eighteen projects show by default. Filtering overrides the collapsed
  state: pick a category and you see every match in it.
- **Form** — validates on blur, re-validates as you type once a field has
  errored, and focuses the first invalid field on submit. Then posts to
  FormSubmit's `/ajax/` endpoint in the background, disables the button while
  in flight, and shows an inline confirmation without leaving the page. Any
  failure falls through to a native submit rather than losing the enquiry.
- **Print** — expands every FAQ before printing and restores them after. CSS
  can't force a closed `<details>` open, so without this a printed copy would
  lose all the answers.

---

## Swapping content

**The hero portrait** (`assets/img/reynald-cutout.webp`, 609×1041) must be a
transparent PNG or WebP with the background removed. The staging only works on
a cutout — a rectangular photo will show its own edges against the panel.
Shoot or crop full-body, keep the feet near the bottom of the frame so the
light pool lands correctly, and update the `width`/`height` attributes on the
`.stage__me` image to match.

**Work screenshots** are `work-01` … `work-18.webp` at 800×600. Each card
carries a `data-cat` of `wordpress`, `funnel`, or `automation` — that's what
the filter reads. Cards 7–18 have `class="shot is-more"` and `hidden`, which
is what "show all" toggles. Write real alt text; the current ones describe
what's actually in each screenshot.

The tiles are **not links**. Every one used to be `<a href="#contact">`, so
clicking "Peak Performance" scrolled you to a contact form — eighteen links
that all went somewhere their label didn't promise. When you have live URLs,
swap the inner `<div class="shot__body">` back to
`<a class="shot__body" href="…" target="_blank" rel="noopener">` and give it a
hover lift; until then a card that doesn't move under the cursor is the honest
version.

**The share card** — run `python3 tools/make-og-cover.py` from the site root
(needs Pillow). It composites the current hero headline and portrait into
`assets/img/og-cover.webp` at 1200×630. Edit the strings in the script if the
headline changes.

---

## Testimonials

There's a complete, styled testimonials section in `index.html`, just after
About, wrapped in an HTML comment. The CSS for it is already live under
section 13 of the stylesheet.

It's switched off because there are no real quotes yet. Delete the comment
wrapper, drop in three genuine ones, and it renders immediately — no other
changes needed. **Don't fill it with invented quotes.** Agencies and business
owners recognise fake testimonials instantly, and it costs more trust than an
empty section ever would.

The most persuasive quotes name the problem before and the specific result
after. "Leads were going to voicemail all weekend; now they get a text back in
two minutes" beats "great to work with."

---

## Accessibility

Semantic landmarks throughout, a skip link, visible focus rings on everything
interactive, `aria-expanded` on the burger and show-all button, `aria-pressed`
on the filter chips, and a `role="status"` live region for form feedback. All
20 images have alt text. All 6 form controls have a real `<label>`.
`prefers-reduced-motion` disables reveals, the pulsing availability dot, and
every hover transform.

Footer links carry a `min-height` rather than relying on padding arithmetic,
which had been landing them at 31px — under both the WCAG 2.5.5 target size
and Apple's own guidance. The value is pointer-aware: 44px by default, which
is what touch devices get, dropping to 36px under `@media (pointer:fine)`.
A mouse doesn't need a 44px target, and 36px still clears the 24px WCAG 2.5.8
minimum comfortably. If you edit the footer, keep the `min-height` — it is the
whole tap-target guarantee, and it has been dropped by accident once already
during a rewrite.

The footer layout is a wide brand column (`1.7fr`) with three link groups
(`1fr 1fr 1.15fr`) lined up to its right, not four equal columns. Equalising
them pinched the gaps and wrapped the brand blurb into four narrow lines, which
is what kept reading as cramped no matter how the links were arranged. The
brand earns more width because it carries a logo, a two-line blurb and a
button; the link lists are one word each. Column gaps open to 57px at 1024 and
74px at 1440, link rows get a `.55rem` gap on top of the tap target, and the
columns align at the top under their headers — uneven bottoms are expected and
the 106–144px bottom padding absorbs them.

Every `section[id]` carries `scroll-margin-top`. Without it a nav click parks
the section heading underneath the 5rem sticky header — the heading renders,
it just sits behind chrome, which looks like a clipped section rather than a
scroll offset.

Three things worth knowing if you edit: the honeypot input carries
`tabindex="-1"` alongside `aria-hidden`, which keeps it out of the tab order —
`aria-hidden` alone would leave a focusable element hidden from screen readers,
which is a real WCAG failure. `[hidden]{display:none!important}` is
declared in the reset because the author `display` rules on `.gallery__more`
would otherwise outrank the browser default and the button would never hide.
And `body` uses `overflow-x:clip`, not `hidden` — `hidden` would make the body
a scroll container and quietly break the sticky header.

---

## Not yet verified

Both pages have been audited statically — 360 balanced brace pairs, no broken
anchors, one `<h1>` each, no skipped heading levels, all 20 images with alt text,
all 6 form controls labelled, every asset path confirmed against disk, grid area
names matched on both sides, and JS parsed with `node --check`. Layout was
checked by computing the `clamp()` values and the grid column algorithm at 320,
390, 768, 1024, 1280, 1440 and 1920px; contrast ratios were calculated directly
rather than eyeballed. The share card is the one piece inspected visually.

The class audit reports two classes in the markup with no CSS rule, and both are
meant to be there: `is-more` is a JS hook that `main.js` reads to know which
gallery cards are the collapsed extras (the `hidden` attribute does the hiding,
not CSS), and `stat` wraps each `dt`/`dd` pair inside the hero's `<dl>`. Neither
wants styling. It also reports one rule with no markup — `.field__err`, which
`main.js` builds at runtime, one per required field. Anything else showing up in that list is a typo — that is how a
misspelt `mark__badge` and a dead `foot__cta` were both caught.

The pages themselves have **not** been opened in a browser. No headless browser
was available in the environment they were built in, so hover states, the scroll
reveals, and the workflow illustration's alignment are reasoned from the code
rather than observed. Load it locally before you point the domain at it:

```
python3 -m http.server 8000
```

Then walk it at 375px, 768px, and 1440px, and tab through the whole page once.
Static analysis catches arithmetic errors and broken references. It does not
catch something that is merely ugly.

**The form is the one thing static analysis cannot verify at all.** Submit it
once against the live domain and confirm the email arrives — that also
activates the FormSubmit endpoint, which is a required step either way.
