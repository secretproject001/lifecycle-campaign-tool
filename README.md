# Lifecycle — Campaign Setup Tool

A lifecycle marketing campaign builder inspired by MoEngage, built as a static HTML/CSS/JS application. Deployed on Cloudflare Pages at `lifetool-6hx.pages.dev`.

---

## Overview

This tool allows marketers to create, manage, and launch multi-channel campaigns (Email, SMS, WhatsApp) with a visual drag-and-drop email editor, A/B testing, audience segmentation, scheduling controls, and delivery throttling.

---

## Architecture

```
├── index.html          → Single-page app shell (all views, modals, popovers)
├── styles.css          → Base design system (variables, layout, sidebar, cards, forms)
├── campaigns.css       → Campaign-specific styles (list, editor, modals, popovers)
├── email-editor.js     → Modular email editor (IIFE module pattern, self-contained)
├── campaigns.js        → App logic (routing, list, modals, steps, SMS/WA, scheduling)
├── fonts/              → Self-hosted Geom font (woff2, 5 weights)
└── README.md           → This file
```

### Design Decisions

- **No framework / no build step** — Pure vanilla HTML/CSS/JS for zero-dependency deployment
- **Modular email editor** — `EmailEditor` is an IIFE that exposes a clean public API (`init`, `reset`, `getBlockCount`, `getSubject`, `getHTML`, `switchVariant`, `duplicateVariant`, `createBlankVariant`, `deleteVariant`, `render`, `bindRowDrops`). It can be extracted and reused independently.
- **Single-page with view switching** — Two main views (`viewList` and `viewSetup`) toggled via JS, no router needed
- **CSS custom properties** — All colors, spacing, and fonts use CSS variables for easy theming
- **Accent color: `#E63C94`** — Used throughout for active states, buttons, tags, selections, links

---

## Pages & Flow

### 1. Campaign List (Default View)

**What it shows:**
- Stats bar: Total campaigns, Active, Total sent, Avg open rate
- Search + filters: by channel, send type (one-time / event-triggered), status (live/completed/draft)
- Table: Campaign name, channel badge, type, status tag, sent count, open rate, CTR, date
- 8 sample campaigns pre-loaded

**Actions:**
- `+ Create Campaign` button opens the creation modal

### 2. Create Campaign Modal

Asks two questions before entering setup:
- **Channel**: Email, SMS, or WhatsApp
- **Send Type**: One Time or Event Triggered

This determines which editor shows in the message step and whether event attributes appear in the @ mention system.

### 3. Campaign Setup (3-Step Wizard)

#### Step 1: Audience

| Field | Logic |
|-------|-------|
| Campaign Name | Required. Validated before proceeding. |
| Tags | Select from saved list OR type a new tag name. New tags are persisted to the dropdown for future use. Tags render as removable chips. |
| Segment | Dropdown of pre-saved segments only (not configurable inline). |
| Show Audience Count | Button that fetches and displays user count + reachable count for the selected segment + channel. |

**Why no inline segment builder?** The design decision was to keep campaign creation focused. Segment creation happens in the Segments page. Here you just pick one.

#### Step 2: Message

This step adapts based on the selected channel.

**A/B Testing (all channels):**
- Toggle to enable
- Opens a modal: "Duplicate Current" or "Start Fresh"
- Variant tabs (A, B, C... up to 10) with split percentages shown
- Each variant has its own independent block state (stored in `variantBlocks` object)
- Variants are deletable. Split auto-redistributes evenly.
- Switching tabs calls `EmailEditor.switchVariant()` which loads that variant's blocks

**Email Editor** — see detailed section below

**SMS Editor:**
- Template dropdown (Welcome, Promo, Reminder, Custom)
- Textarea with character counter (160 limit)
- Dynamic tag insertion dropdown

**WhatsApp Editor:**
- Template dropdown (Order Confirm, Shipping, Promo)
- Textarea body
- Dynamic tag insertion dropdown

#### Step 3: Scheduling

| Field | Logic |
|-------|-------|
| Send Timing | Immediately or Schedule (shows date/time pickers) |
| Frequency Capping | Toggle. Sets max N messages per user in the last X minutes/hours/days/weeks/months. |
| Send Out Rate | Always visible, pre-filled at 400 messages/min. Configurable number + unit (per min or per hour). |
| Summary | Auto-generated from all previous selections. |
| Launch | Validates campaign name exists, shows success toast, returns to list. |

**Why frequency capping uses "in the last N [unit]"?** This gives more granular control than simple "per day/week" — you can say "max 5 in the last 30 minutes" for real-time event-triggered campaigns.

**Why send out rate has no toggle?** It's always relevant — every campaign needs a delivery rate. Default is sensible (400/min) but editable.

---

## Email Editor (Deep Dive)

### Module: `email-editor.js`

Self-contained IIFE exposing `EmailEditor` global. Manages its own state, rendering, undo/redo, and property editing.

### Content Blocks Available

| Block | What it does |
|-------|-------------|
| Text | Inline contenteditable with formatting toolbar (bold, italic, underline, strikethrough, link, color) |
| Image | URL-based image with alt text, width %, link, and per-device visibility (hide on desktop/mobile independently) |
| Button | CTA with text, link, button color, text color, border radius, alignment |
| Divider | Horizontal rule with color, width %, thickness, style (solid/dashed/dotted) |
| Spacer | Empty vertical space with configurable height |
| Video | Thumbnail image linking to video URL |
| HTML | Raw HTML code block |
| Menu | Comma-separated navigation items with link color from settings |
| Row | Multi-column layout (1/2/3 columns) — columns accept block drops |

**Why no "Header" block?** Removed per requirement. Text blocks with larger font size serve the same purpose with more flexibility.

**Why no "Social" block?** Removed per requirement.

### Inline Text Editing

- Text blocks use `contenteditable="true"` directly on the canvas
- Clicking a text block does NOT re-render (preserves cursor/focus)
- A floating dark toolbar appears on focus with: **B**, *I*, U, ~~S~~, 🔗 (link), **A** (color)
- `document.execCommand` is used for formatting (still works in all browsers for contenteditable)

### @ Mention System (Dynamic Tags)

Works in: Subject Line, Preview Text, and all Text blocks (any `contenteditable` or `.rich-input` element).

**Flow:**
1. User types `@`
2. Dropdown appears with filterable tag list
3. **User Attributes** always shown: first_name, last_name, email, phone, city, company, unsubscribe_url
4. **Event Attributes** shown only for event-triggered campaigns: event_name, order_id, product_name, amount, tracking_url, promo_code
5. Arrow keys navigate, Enter/Tab selects, Escape closes
6. On selection → **Fallback Popover** appears (not a browser prompt):
   - "Use fallback text" → user types fallback (e.g., "there") → inserts `{{first_name|there}}`
   - "Don't send to this user" → inserts `{{first_name|SKIP}}`
   - Leave empty → inserts `{{first_name}}`
7. Tag renders as a styled inline chip (pink border, monospace, non-editable within text)

### Link Popover

- Select text → click 🔗 → **Link Popover** appears (not browser prompt)
- URL input pre-filled with `https://`
- If text is already linked: shows existing URL + **Unlink** button
- Apply / Cancel / Unlink buttons
- Linked text shows subtle underline (accent color) without changing text color
- On hover: light highlight to indicate it's clickable

### Color Popover

- Select text → click **A** → **Color Popover** appears
- Native `<input type="color">` picker (full color wheel)
- 8 preset swatches (black, pink, blue, green, red, grey, orange, purple)
- Only applies to the selected text, not the whole block

### Row Blocks (Multi-Column)

- Left panel "Rows" tab offers 1/2/3 column layouts
- Clicking adds a row block to the canvas with dashed-border columns
- Each column accepts drag-and-drop of content blocks from the palette
- Drop zones within columns highlight on dragover
- Columns show "+ Drop here" placeholder when empty

### Properties Panel (Right Side)

Context-aware — shows different fields per block type:
- **Padding**: Default shows single "all sides" input. "Per side ▸" toggle expands to Top/Right/Bottom/Left individually. When linked, changing "all" updates all four.
- **Colors**: Every color picker has a "None" (transparent) checkbox beside it
- **Image Visibility**: Independent "Hide Desktop" and "Hide Mobile" toggles — hiding on one device doesn't affect the other
- **Alignment**: Left/Center/Right buttons

### Global Settings (Left Panel → Settings tab)

| Setting | Effect |
|---------|--------|
| Content Width | Sets canvas max-width (default 600px) |
| Page Background | Color behind the email (or transparent) |
| Content Background | Email body color (or transparent) |
| Default Font | Applied to all text/button/menu renders |
| Link Color | Applied to menu items and default link styling |

### Undo/Redo

- 30-level deep undo stack
- Stores full `variantBlocks` state (all variants) per action
- Keyboard shortcuts: Ctrl+Z / Cmd+Z (undo), Ctrl+Y / Cmd+Shift+Z (redo)

### Per-Variant State

- `variantBlocks` object: `{ A: [...blocks], B: [...blocks], ... }`
- Each variant has fully independent block arrays
- "Duplicate Current" deep-copies the active variant's blocks
- "Start Fresh" creates an empty block array
- Switching variants re-renders the canvas with that variant's blocks

### Templates

- **Browse Templates** button opens a modal grid showing saved templates
- 2 pre-built templates: "Welcome Onboarding" and "Flash Sale Promo"
- Each template card has: Use, Rename, Delete actions
- **Save as Template** button opens naming modal, saves current editor state
- Saved templates appear in the browse modal for future use

### Preview Toggle

- Desktop (600px max-width) / Mobile (375px max-width)
- Blocks with `hideDesktop` or `hideMobile` flags are filtered out during render per mode

### Send Test

- Email input + "Send Test" button below the editor
- Validates email format before "sending"
- Positioned below the template to be accessible after building

---

## Email Meta Fields

| Field | Type | Notes |
|-------|------|-------|
| Subject Line | Contenteditable div | Supports @ mentions, bold (Ctrl+B), character counter |
| Preview Text | Contenteditable div | Same as above |
| Sender Name | Text input | e.g., "Your Brand" |
| Reply-to Email | Email input | e.g., "reply@company.com" |
| Connector | Dropdown | Default SMTP, SendGrid, Amazon SES, Mailgun |
| Sender Email | Dropdown | Pre-configured sender addresses |

---

## Design System

### Colors (CSS Variables)

```css
--accent: #E63C94          /* Primary pink */
--accent-light: rgba(230, 60, 148, 0.06)
--black: #0a0a0a
--grey-200: #d6d6d8        /* Borders */
--grey-400: #999           /* Labels */
--grey-600: #555           /* Body text */
--green: #41D252           /* Success */
--negative: #E14751        /* Error/delete */
```

### Typography

- **Font**: Geom (self-hosted woff2, 5 weights: 400/500/600/700/900)
- **Fallback**: -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif
- **Base size**: 13px
- **Labels**: 9-10px uppercase with letter-spacing

### Components

- **Cards**: Gradient background, 1px border, subtle hover lift
- **Buttons**: Accent fill (primary), outline (secondary), black (launch)
- **Tags/Chips**: Accent border + light fill
- **Status badges**: Live (accent fill), Completed (grey), Draft (accent outline)
- **Toggle switches**: 32×18px with accent active state
- **Radio buttons**: Custom styled with accent dot
- **Popovers**: Fixed-position floating UI with header/body/footer
- **Toasts**: Bottom-right, auto-dismiss after 3.5s

---

## Draft Save

- "Save as Draft" button always visible in the setup topbar
- Shows toast confirmation (in a real implementation, would persist to backend)

---

## What's NOT Implemented (Intentionally)

- **Backend/API** — This is a frontend prototype. All data is in-memory.
- **Real email sending** — Send Test shows a toast but doesn't actually send.
- **Template persistence** — Templates are stored in JS array, not localStorage/DB.
- **Segment creation** — Deliberately excluded from campaign flow per requirement.
- **Image upload** — Images are URL-based (no file upload UI).
- **Real drag reordering on canvas** — Blocks reorder via ↑↓ buttons. Full drag-to-reorder between positions is handled via drop zones.
- **HTML export for SMS/WA** — Only email has the visual builder.

---

## Deployment

Hosted on Cloudflare Pages:
- **Project name**: `lifetool`
- **URL**: https://lifetool-6hx.pages.dev/
- **Deploy command**: `npx wrangler pages deploy . --project-name lifetool`
- **Account**: projectux001@gmail.com

---

## File Sizes

| File | Purpose | ~Lines |
|------|---------|--------|
| index.html | Full app structure | ~230 |
| styles.css | Base design system | ~130 |
| campaigns.css | Campaign-specific styles | ~120 |
| email-editor.js | Modular email editor | ~300 |
| campaigns.js | App shell logic | ~120 |

Total: ~900 lines of code for a fully functional campaign builder prototype.
