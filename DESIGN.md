---
name: "Jurnalku — Jernih"
description: "A clear, private personal writing workspace."
colors:
  background: "#f7f8f6"
  foreground: "#252b28"
  card: "#ffffff"
  primary: "#345e4c"
  primary-foreground: "#ffffff"
  secondary: "#e9eee9"
  secondary-foreground: "#334d3f"
  muted: "#eef0ec"
  muted-foreground: "#636c65"
  destructive: "#b03c35"
  border: "#dfe4dd"
  input: "#d8ded6"
  ring: "#50785e"
  sidebar: "#eff2ed"
  dark-background: "#171b18"
  dark-foreground: "#edf0e9"
  dark-card: "#202621"
  dark-primary: "#b4cfb7"
  dark-primary-foreground: "#1b3525"
  dark-secondary: "#2e3b30"
  dark-secondary-foreground: "#d3e1d1"
  dark-muted: "#292f29"
  dark-muted-foreground: "#afb7ac"
  dark-destructive: "#f3988c"
  dark-border: "#353d34"
  dark-input: "#434d40"
  dark-ring: "#a4bd9e"
  dark-sidebar: "#1c221d"
  violet-primary: "#68459c"
  violet-ring: "#7455aa"
  dark-violet-primary: "#c0a6e8"
  dark-violet-primary-foreground: "#281c3b"
  dark-violet-ring: "#c0a6e8"
  rose-primary: "#a03e58"
  rose-ring: "#a8445d"
  dark-rose-primary: "#e8a2b5"
  dark-rose-primary-foreground: "#401723"
  dark-rose-ring: "#e8a2b5"
  blue-primary: "#2d6491"
  blue-ring: "#346c9e"
  dark-blue-primary: "#9dc8e9"
  dark-blue-primary-foreground: "#173347"
  dark-blue-ring: "#9dc8e9"
typography:
  display:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.04em"
  display-wide:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.035em"
  headline-wide:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "2rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.035em"
  title:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "17px"
    fontWeight: 600
    lineHeight: "24px"
    letterSpacing: "-0.015em"
  body:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "32px"
  body-compact:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "24px"
  label:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: "20px"
  caption:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: "16px"
rounded:
  sm: "6px"
  md: "8px"
  lg: "10px"
  xl: "14px"
  2xl: "16px"
  4xl: "24px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "7": "28px"
  "8": "32px"
  "9": "36px"
  "10": "40px"
  "11": "44px"
  "12": "48px"
  "1.5": "6px"
  "2.5": "10px"
components:
  button-primary:
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "0 16px"
    height: "44px"
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
  button-primary-hover:
    backgroundColor: "color-mix(in oklab, var(--primary) 80%, transparent)"
  button-outline:
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "0 16px"
    height: "44px"
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
  button-ghost:
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "0 16px"
    height: "44px"
    backgroundColor: "transparent"
    textColor: "{colors.foreground}"
  button-destructive:
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "0 16px"
    height: "44px"
    backgroundColor: "color-mix(in oklab, var(--destructive) 10%, transparent)"
    textColor: "{colors.destructive}"
  input-text:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    padding: "8px 12px"
    height: "44px"
  nav-item:
    backgroundColor: "transparent"
    textColor: "{colors.muted-foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "0 12px"
  nav-item-active:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
  privacy-badge:
    backgroundColor: "{colors.muted}"
    textColor: "{colors.muted-foreground}"
    typography: "{typography.caption}"
    rounded: "{rounded.md}"
    padding: "4px 8px"
  privacy-badge-shared:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.secondary-foreground}"
  surface:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.2xl}"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.xl}"
    padding: "16px 0"
  calendar-day-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.lg}"
    size: "40px"
---

# Design System: Jurnalku

## Overview

**Creative North Star: "Jernih"**

Jernih is a clear personal writing workspace: off-white surroundings, white writing surfaces, graphite text, and a restrained forest-green action color. DM Sans supplies one consistent voice across journal writing, reading, navigation, and public pages. The interface stays concise so a title, date, privacy status, and next action can be scanned together.

The visual character is quiet and practical. Aligned rows, soft borders, and tonal changes organize the screen; small strokes and clearly labeled controls carry interaction. Phone and laptop layouts receive equal attention. Indonesian interface language and explicit private-by-default status are durable product commitments.

**Key Characteristics:**
- One sans-serif family with compact interface text and generous reading leading.
- Neutral surfaces with a restrained action and selection accent.
- Aligned content, soft borders, and limited ambient elevation.
- Explicit privacy labels and recognizable SVG icons.
- Responsive writing and reading spaces with visible navigation.

## Colors

The palette is softly green-neutral, with graphite text and forest-green actions. Frontmatter values are the exact source values; descriptive names below explain their roles.

### Primary

- **Forest green** (primary): writing actions, selected calendar days, text links, and active icon cues. Primary-foreground provides the text on filled actions.
- **Focus green** (ring): keyboard focus borders, rings, and global outlines.
- **Error red** (destructive): failed states and destructive actions; use translucent fills rather than a large solid warning block.

### Neutral

- **Off-white shell** (background) and **white page** (card): the outside workspace and its content surfaces.
- **Graphite** (foreground) and **soft graphite** (muted-foreground): primary content and supporting text.
- **Soft sage** (secondary / secondary-foreground): shared privacy status, selected toolbar controls, and mobile navigation highlights. This is a supporting neutral tint, not a second competing accent.
- **Mist** (muted): tags, quiet controls, code, and hover backgrounds.
- **Fine boundary** (border / input): structural dividers and editable-field boundaries.
- **Rail grey-green** (sidebar): the desktop navigation background.

**The Action Color Rule.** Use primary for actions, selected dates, and focused navigation cues; use muted and secondary surfaces for supporting information.

Dark mode uses the corresponding dark-prefixed primitives. Violet, Rose, and Blue replace primary, primary-foreground, and ring through the existing theme classes; their neutral surfaces remain shared. The alternate theme primitives document the applied CSS, not the brighter decorative swatches in the theme picker.

## Typography

### Interface voice

Use casual, friendly Indonesian, as requested by the user. Address the reader as **kamu**; use **nggak**, **yuk**, **cek**, **bikin**, and **nulis** naturally in descriptions and prompts. Keep labels short and recognizable: **Masuk**, **Simpan**, **Kata sandi**, and **Cabut akses**.

Use **link** consistently for URLs, **tulisan** for individual journal entries, and **Jurnalmu** for the personal collection. **Cerita** is welcome in invitations to write and empty states. Keep privacy labels explicit: **Privat** and **Dibagikan ke teman**. Error messages explain the next step; deletion confirmations state that data is removed permanently and cannot be recovered. Avoid jokes, forced slang, or softened consequences in these messages.

**Display Font:** DM Sans with sans-serif fallback.
**Body Font:** DM Sans with sans-serif fallback.

**Character:** A neutral, legible sans throughout. Semibold headings use slightly tight tracking; sentence-case labels and generous prose leading keep personal writing easy to scan and read. The root enables the font's ss01 feature. Monospace is limited to code content.

### Hierarchy

- **Display / display-wide:** public landing headlines; switch to the wide role at the small breakpoint.
- **Headline / headline-wide:** standard PageHeader headings; use the wide role at the small breakpoint. The dashboard applies the same size and tracking without the PageHeader's explicit tight leading.
- **Title:** journal-row titles; full titles wrap while excerpts may be clamped.
- **Body:** journal reading content, constrained to a readable measure. Editor paragraphs use their own slightly tighter leading.
- **Body-compact:** descriptions and row excerpts.
- **Label:** buttons, navigation, and field labels.
- **Caption:** privacy badges and supporting statuses. Ordinary metadata can use regular weight.

The editor's title field grows from 1.6rem to 2rem at the small breakpoint; the entry-reader title grows from 1.8rem to 2.3rem. These are contextual headings rather than a second display family.

**The One Voice Rule.** Use DM Sans for both headings and interface text. Establish hierarchy through size, weight, spacing, and line height.

## Layout

Use the existing four-pixel spacing rhythm with half steps for small icon and label gaps. Main content is centered and capped at 1440px. Its horizontal padding progresses from 16px to 28px at sm, 40px at lg, and 48px at xl. Phone content leaves 112px below it for fixed navigation.

At lg, the authenticated shell has a 224px navigation rail. Below lg, a 64px sticky header and a four-item bottom navigation surround one content column. Bottom navigation respects the device safe area. The desktop rail uses 44px minimum navigation rows; mobile navigation items are at least 64px tall.

At xl, the dashboard adds a 320px calendar column beside a flexible journal list, with a 28px gap. The calendar container has 16px padding; the dashboard calendar uses 40px minimum cells. The date filter stays explicit and removable. On narrower screens, the calendar appears through the view control instead of a parallel column.

The editor is capped at 920px; the entry reader at 880px. Prose is capped at 70ch with 32px line height; editor paragraphs use 1.85 leading. Auth forms are capped at 420px. Public content uses a 1280px container and becomes a two-column introduction at lg. Settings align labels and fields in columns from md. Breakpoints are the source Tailwind defaults: sm 40rem, md 48rem, lg 64rem, xl 80rem.

## Elevation & Depth

Depth comes primarily from off-white, white, and sage planes separated by fine borders. Journal surfaces have no default shadow. Active rail items have a small ambient shadow, selected tabs use the small library shadow, and floating popovers and menus use the medium library shadow. These are soft, functional cues.

### Shadow Vocabulary

- **Active navigation** (0 2px 6px #18241908): a subtle lift within the rail.
- **Small ambient** (0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)): selected tabs and theme swatches.
- **Floating** (0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)): popovers and menus.

**The Quiet Surface Rule.** Keep journal surfaces flat at rest. Reserve ambient shadows for active navigation, selected tabs, and floating controls.

Ordinary state transitions inherit 150ms and the standard cubic-bezier easing. Dialog and popover animations use 100ms. The available sheet primitive uses a 200ms content transition. Reduced motion removes spinner/pulse and dialog/sheet/popover animations, and disables button, link, and tab transitions. These values record the finished implementation, rather than the earlier directional 160–200ms range.

## Shapes

The default content surface has gently rounded 16px corners and a one-pixel border. Buttons, inputs, and navigation use 10px corners. Privacy badges and small tags use 8px corners; minor focusable text containers use 6px. Library cards and dialogs retain their 14px corners. The outlined invitation-status badge uses the library's pill-like 24px radius. Circular avatars and selection dots are functional accents.

The implemented 16px surface radius supersedes the earlier direction contract's 14px surface intention. It does not change the distinct 14px card/dialog primitive.

## Components

### Buttons

Compact, readable actions with a generous default target. Default buttons are 44px tall, with 16px horizontal padding and 10px corners. Large calls to action are 48px tall; small buttons are 40px tall. Filled primary actions use the primary pair; outline actions use shell color with a boundary; ghost actions gain a muted fill on hover; destructive actions use error text over a translucent error fill. The library also exposes secondary and link variants, but those are not a separate visual language.

Primary hover reduces fill opacity to 80%. A three-pixel focus ring and ring-colored border mark keyboard focus. Buttons move down one pixel on press unless they open a popup. Disabled actions retain the layout at half opacity and cannot be pressed.

### Chips

Privacy badges are compact icon-and-text status labels with muted colors for private entries and the secondary pair for shared entries. Tags use the same quiet neutral vocabulary. Editable tags include a separately labeled remove button. The library's outlined status badge remains available for invitation states.

### Cards / Containers

The common content surface supplies white or dark-card fill, a fine border, and rounded corners; padding belongs to the content. Journal rows use 20px padding on phones and 24px from sm, separated by dividers. Their hover fill is a translucent muted tone. The separate library Card has 16px vertical spacing, a subtle one-pixel foreground ring, and 14px corners; it is used for invitation decisions.

### Inputs / Fields

Fields use card fill, an input-colored border, 10px corners, and a 44px height. Text is 16px on phones and 14px from md. Placeholders remain muted. Focus shifts the border to ring and adds a three-pixel low-opacity focus ring. Invalid fields use destructive borders and rings. Disabled fields use a muted input fill and half opacity.

The editor title is a borderless, growing textarea with hidden overflow and preserved wrapping. The writing body has a distinct format toolbar, ample vertical space, and visible saved, saving, changed, or failed status.

### Navigation

The desktop active item uses card fill, graphite text, a primary SVG icon, and a small primary dot. Inactive items use muted text and reveal a translucent card fill on hover. Mobile navigation uses a primary icon and text with a secondary highlight behind the icon. Both expose the current page semantically.

### Calendar and journal rows

Dates with entries use an underline and stronger weight; a selected day uses primary fill and primary-foreground text. The chosen date is repeated above the list with a clear removal action. Journal rows align date, privacy, title, excerpt, tags, and edit/delete controls. Privacy and title stay visible when the decorative date column is removed on phones.

## Do's and Don'ts

### Do:

- **Do** reuse semantic color variables so light, dark, and accent settings remain coherent.
- **Do** keep privacy readable as an icon plus Indonesian text; shared and private states must be explicit.
- **Do** wrap long titles and tags, and let the journal title field grow with its content.
- **Do** retain visible keyboard focus and reduced-motion behavior on interactive controls.
- **Do** label illustrative product content as an example.

### Don't:

- **Don't** add decorative kickers or eyebrows above headings.
- **Don't** use glass layers, decorative gradients, or hard offset shadows for this world.
- **Don't** substitute glyph characters or emoji for the interface's SVG icons.
- **Don't** introduce raster imagery merely to fill the interface; the current public preview is HTML with labeled example content.
