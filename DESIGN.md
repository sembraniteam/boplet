# Ink & Cut — control shapes

- **12px rounded rectangle:** action buttons. Deep violet fill for the primary action; outlined for secondary actions and shuffle. Minimum height 44 CSS px; the homepage shuffle has a 48 px square hit area.
- **8px rounded rectangle:** fields, selects and accordion headers. Keep visible labels above fields, examples in placeholders, explicit borders and a violet keyboard focus outline.
- **Pill:** paired Colour / Ink selections only. The active button remains labelled and is exposed as pressed to assistive technology.
- **16px rounded card:** artwork and clickable starting faces. Keep original ink artwork on flat fills; use a check as well as an outline/shadow to indicate selection. No large radius on every element.
- **Circle:** the visible palette sample. The control has a 44 px hit target irrespective of the painted dot's size.
- **Softer silhouette:** the art stage, not the form; a thin outline and two small ink flourishes echo the portrait contours.

Typography: Bricolage Grotesque for headings, DM Sans for interactions, monospace only where it helps. Paper #FBFBFF, ink #201C39, periwinkle #ABBAFF, action violet #312A74 and small apricot accents #FFCFA7. Keep British English. On mobile show a single large portrait with a Colour / Ink switch, followed by an interactive two-column cast on narrow phones. The avatar rendering and export engine are independent of the site styling.

## Reference evidence

- [GOV.UK text input](https://design-system.service.gov.uk/components/text-input/): use short, visible labels instead of placeholders as labels.
- [USWDS buttons](https://designsystem.digital.gov/components/button/): distinguish filled and outlined actions and maintain visible focus, active and disabled states.
- [W3C target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html): consider the effective clickable geometry and spacing as well as the apparent size. The 44px values here are a product choice, not the WCAG AA minimum.
- [Inkfolk](https://ink-folk.vercel.app/), [Open Peeps](https://www.openpeeps.com/) and [Blush](https://blush.design/): live output, confident ink silhouettes and useful choices; original Orbit Pals illustrations only.

### Editorial avatar family
Reference: [Avatartion](https://www.avatartion.com/) live editor captured 14 December 2026.
Observed: small facial marks, a strong black hair silhouette and generous negative space,
three-quarter projection, sparse details, and a flat colour behind a white figure.
Editorial uses original vector paths and the shared Orbit Pals rig. The reference
is for illustration only; no DrawKit artwork or Avatartion UI is bundled.

Editorial rebuild: the former Editorial treatment is replaced by its own
illustration set (four heads, twelve hair choices, six outfits, facial
features and accessories). Compared at equal scale to the site's preview:
head and neck are offset in the same three-quarter turn, eyes are set toward
the far contour, and the hair and clothing form solid ink masses. The old
Classic drawing remains available in Studio, without changing the Classic rig.

### Front Ink · Home and Studio
Approved reference: the supplied two-row Illustrator portrait sheet and the Front Ink V4 proof.
The default portraits are front-facing. Bold hair and garment shapes surround white
faces in Ink; Colour retains the same contours with separate skin, hair and outfit colours.
There are no eyewear temples. Mouth and nose use finer strokes than the silhouette.

Home uses a typographic hero with one live portrait and a separate cast gallery.
The Studio pairs a sticky desktop canvas with grouped controls, stacking at narrow widths.
Quiet paper, black rules, and periwinkle form the frame; the editor keeps a manually
picked background independent of Colour/Ink. The previous renderer remains reachable
from old share URLs. The new Studio exposes three expression loops and a replay control;
Home does not animate on hover or click.

## Ink Press direction (December 2026)
Reference rationale: Open Peeps pairs a bold serif with dense, monochrome character
art; Avatartion uses one colour field to frame the avatar; Notion Faces separates its
canvas from named feature groups; Doodad.dev uses a strong accent to flag a utility.
We use a three-portrait contact sheet on Home, and put playback and exports beside the
canvas in Studio. Use only Orbit Pals artwork. The new display face is Fraunces;
small type remains DM Sans. Canvas and chrome stay light while #EEF571 highlights
the primary action, category and cast band. Use #F9C6CE and #CADBB9 behind companion
portraits, #D9D1F5 for an active motion and #4641AB for visible keyboard focus.
Use 5px control radii and fine ink rules rather than pills and shadows.
Named categories show one panel at a time. Each panel can be deep-linked (such as
#colour-panel). On mobile, place the canvas above controls with no horizontal scroll.
