# GuntingSini — UI/UX Design System & Blueprint (MVP v1: Light-Only + Modern Type)

> **Pilot Shop:** Kedai Gunting Ali (Kuala Lumpur) · **Currency:** RM (`NUMERIC(10, 2)`) · **Timezone:** `Asia/Kuala_Lumpur` (MYT)  
> **Target Stack:** Angular 22 + Tailwind CSS v4 (CSS-first `@theme`, Light-only for MVP v1)

---

## 1. Visual Direction & Brand Feel: *"Modern Malaysian Craft"*

**GuntingSini** blends Kuala Lumpur's boutique barbershop identity—**Heritage Pine (`#133A2E`)**, **Warm Parchment (`#F8F5F0`)**, **Burnished Brass (`#A35714`)**, and **Espresso Ink (`#1C1917`)**—with **crisp, contemporary grotesque typography** (`Bricolage Grotesque` + `Plus Jakarta Sans` + `JetBrains Mono`) so it feels unmistakably modern, fast, and clean rather than vintage or generic SaaS purple/blue.

### Light-Only Color System & WCAG AA/AAA Contrast Matrix

Every color pair meets or exceeds **WCAG 2.1 AA** (`>= 4.5:1` normal text, `>= 3:1` large text, icons, and interactive borders per WCAG 1.4.3 & 1.4.11).

| Semantic Role | Tailwind Token | Hex Value | Verified Contrast | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Page Canvas** | `bg-canvas` | `#F8F5F0` *(Warm Parchment)* | `15.8:1` w/ Ink (AAA) | Base page background (glare-free outdoors) |
| **Elevated Surface** | `bg-surface` | `#FFFFFF` *(Pure Paper)* | `17.2:1` w/ Ink (AAA) | Service cards, KPI cards, dialogs, inputs |
| **Muted Surface** | `bg-surface-muted` | `#EFEAE1` *(Warm Linen)* | `13.4:1` w/ Ink (AAA) | Totals panel, inactive pills, ticket inner stats |
| **Primary Brand** | `bg-pine` | `#133A2E` *(Heritage Pine)* | `12.6:1` w/ `#FFFFFF` (AAA) | Primary CTAs, Shop Hero, Queue Ticket header, Owner sidebar |
| **Primary Hover** | `bg-pine-hover` | `#0D2920` *(Deep Pine)* | `14.8:1` w/ `#FFFFFF` (AAA) | Hover / active press state for primary actions |
| **Craft Accent** | `bg-brass` / `text-brass-ink` | `#A35714` / `#7C3F0B` | `5.5:1` (AA) / `7.6:1` (AAA) | RM price callouts, focus rings, Call Next CTA, wait banner |
| **Brass Soft Surface** | `bg-brass-soft` | `#FDF3E6` *(Warm Cream)* | `7.1:1` w/ `#7C3F0B` (AAA) | Walk-in wait banner, Commission highlight card |
| **Primary Ink** | `text-ink` | `#1C1917` *(Espresso Ink)* | `15.8:1`+ (AAA) | Headings, body copy, RM figures |
| **Secondary Ink** | `text-ink-secondary` | `#57534E` *(Warm Slate)* | `7.0:1` on Canvas (AAA) | Descriptions, table headers, timestamps |
| **Muted Ink** | `text-ink-muted` | `#6B655E` *(Stone Grey)* | `5.3:1` on Canvas (AA) | Footers, helper captions |
| **Subtle Border** | `border-border-subtle` | `#DFD8CC` *(Warm Sand)* | Decorative | Card edges, row dividers |
| **Control Border** | `border-border-control` | `#78716C` *(Granite)* | `4.4:1` (WCAG 1.4.11 pass) | Form inputs, checkboxes, radio borders |
| **Success / Open** | `bg-success-bg` / `text-success-ink` | `#E6F4EC` / `#0F5132` | `7.9:1` (AAA) | Open Now, Available, Confirmed, Paid |
| **Warning / Grace** | `bg-warn-bg` / `text-warn-ink` | `#FEF3C7` / `#854D0E` | `6.4:1` (AA+) | Walk-in waiting, Called (10m grace), Pending payout |
| **Danger / No-Show** | `bg-danger-bg` / `text-danger-ink` | `#FEE2E2` / `#991B1B` | `8.2:1` (AAA) | Closed, No-Show, Cancelled, Validation errors |
| **In Chair / Info** | `bg-info-bg` / `text-info-ink` | `#E0F2FE` / `#0F4C5C` | `8.0:1` (AAA) | Active chair status |
| **WhatsApp Action** | `bg-whatsapp` / `bg-whatsapp-soft` | `#126B37` / `#E7F8EE` (`#0E5A2E`) | `6.6:1` / `7.8:1` (AAA) | 1-click `wa.me` contact & customer reminder |
| **DuitNow QR Accent** | `bg-duitnow` / `bg-duitnow-soft` | `#B81853` / `#FCE7F0` (`#8E1140`) | `6.4:1` / `6.9:1` (AA+) | Instant Malaysian recognition on `DUITNOW_QR` checkout |

> [!NOTE]
> **Theme Scope for MVP v1:** Shipping **Light-only (`color-scheme: light`)** keeps the Tailwind v4 setup minimal and consistent across Slices 1–4. Because all colors are tokenized in `@theme`, introducing a bespoke Dark Mode palette later in v2 is a single-file CSS upgrade.

---

### Modern Typography Pairing

1. **Display & Headings — `Bricolage Grotesque` (Weight 600, 700, 800, tracking `-0.02em`)**  
   Contemporary, architectural grotesque with subtle personality—sharp on *"Kedai Gunting Ali"*, queue ticket numbers (`#W-04`), and Owner KPI numbers without looking like a generic SaaS template.
2. **UI & Body — `Plus Jakarta Sans` (Weight 400, 500, 600, 700)**  
   Clean modern geometric sans-serif with crisp legibility across English and Bahasa Melayu copy (`14px–16px`).
3. **Codes, Times & RM Currency — `JetBrains Mono` (Weight 500, 700, `tabular-nums`)**  
   Keeps booking codes (`GS-8F3K`), MYT slots (`3:30 PM`), and `RM 45.00` columns aligned cleanly with zero horizontal jitter.

Add to `frontend/src/index.html` (or self-host via `@fontsource-variable/bricolage-grotesque`, `@fontsource-variable/plus-jakarta-sans`, and `@fontsource-variable/jetbrains-mono`):

```html
<meta name="color-scheme" content="light" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=JetBrains+Mono:wght@500;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
  rel="stylesheet"
/>
```

---

## 2. Copy-Paste Tailwind CSS v4 Design Tokens (`frontend/src/styles.css`)

Ready to drop directly into `frontend/src/styles.css`:

```css
@import 'tailwindcss';

/* ==========================================================================
   1. Tailwind CSS v4 Design Tokens (@theme) — Light-Only MVP v1
   Generates utilities like bg-canvas, text-ink, bg-pine, text-brass-ink,
   font-display, font-sans, font-mono, rounded-card, rounded-control, etc.
   ========================================================================== */
@theme {
  /* Modern Typography Stack */
  --font-display: 'Bricolage Grotesque', 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif;
  --font-sans: 'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;

  /* Surfaces & Borders */
  --color-canvas: #F8F5F0;
  --color-surface: #FFFFFF;
  --color-surface-muted: #EFEAE1;
  --color-border-subtle: #DFD8CC;
  --color-border-control: #78716C;

  /* Ink (Typography) */
  --color-ink: #1C1917;
  --color-ink-secondary: #57534E;
  --color-ink-muted: #6B655E;

  /* Brand & Craft Accents */
  --color-pine: #133A2E;
  --color-pine-hover: #0D2920;
  --color-pine-ink: #FFFFFF;
  --color-brass: #A35714;
  --color-brass-soft: #FDF3E6;
  --color-brass-ink: #7C3F0B;
  --color-brass-highlight: #E09F3E;

  /* Semantic Statuses (All WCAG AA/AAA) */
  --color-success-bg: #E6F4EC;
  --color-success-ink: #0F5132;
  --color-warn-bg: #FEF3C7;
  --color-warn-ink: #854D0E;
  --color-danger-bg: #FEE2E2;
  --color-danger-ink: #991B1B;
  --color-info-bg: #E0F2FE;
  --color-info-ink: #0F4C5C;

  /* Malaysian Local Actions */
  --color-whatsapp: #126B37;
  --color-whatsapp-soft: #E7F8EE;
  --color-whatsapp-ink: #0E5A2E;
  --color-duitnow: #B81853;
  --color-duitnow-soft: #FCE7F0;
  --color-duitnow-ink: #8E1140;

  /* Owner Sidebar */
  --color-sidebar: #133A2E;
  --color-sidebar-ink: #F8F5F0;
  --color-sidebar-muted: #B6CEC4;

  /* Shape & Elevation */
  --radius-card: 1rem;
  --radius-control: 0.75rem;
  --radius-pill: 9999px;
  --shadow-card: 0 1px 2px rgb(28 25 23 / 0.05), 0 4px 12px rgb(28 25 23 / 0.04);
  --shadow-modal: 0 20px 45px rgb(15 20 18 / 0.24);
}

/* ==========================================================================
   2. Base Ergonomics, Accessibility & Modern CSS Standards
   ========================================================================== */
:root {
  color-scheme: light;
  accent-color: var(--color-pine);
  --gs-target-size: 24px;
}

@layer base {
  html {
    background-color: var(--color-canvas);
    color: var(--color-ink);
    font-family: var(--font-sans);
    /* Prevent sticky mobile bottom bars from obscuring focused controls (WCAG 2.4.11) */
    scroll-padding-bottom: calc(5rem + env(safe-area-inset-bottom, 0px));
  }

  body {
    overflow-wrap: break-word;
  }

  h1, h2, h3 {
    font-family: var(--font-display);
    letter-spacing: -0.02em;
    text-wrap: balance;
  }

  p, li {
    text-wrap: pretty;
  }

  /* High-contrast keyboard focus ring (WCAG 2.4.7 & Forced Colors safe) */
  :where(a, button, input, select, textarea, [tabindex='0']):focus-visible {
    outline: 3px solid var(--color-brass);
    outline-offset: 2px;
  }

  /* Touch-first tap target floor (WCAG 2.5.5 / 2.5.8) */
  @media (pointer: coarse) {
    :root {
      --gs-target-size: 44px;
    }
  }

  :where(button, select, textarea, input:not([type='checkbox'], [type='radio'])) {
    min-block-size: var(--gs-target-size);
  }

  /* Prevent iOS Safari auto-zoom on form fields */
  :where(input, select, textarea) {
    font: inherit;
    font-size: max(1rem, 1em);
  }

  /* Post-interaction validation states (only warn after blur/submit) */
  :is(input, select, textarea):user-invalid {
    border-color: var(--color-danger-ink);
    background-color: var(--color-danger-bg);
  }

  :is(input, select, textarea):user-valid {
    border-color: var(--color-success-ink);
  }

  /* Native <dialog> scroll containment (avoid body overflow: hidden hacks) */
  dialog:modal {
    overscroll-behavior: contain;
  }

  dialog::backdrop {
    background-color: rgb(15 20 18 / 0.56);
    backdrop-filter: blur(3px);
    overflow: hidden;
    overscroll-behavior: contain;
  }

  @media (forced-colors: active) {
    .gs-card,
    dialog {
      border: 1px solid CanvasText;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
}

/* ==========================================================================
   3. Reusable Helpers (Tabular RM, Safe Area, Container-Query Table)
   ========================================================================== */
.gs-money {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

.gs-bottom-bar {
  padding-bottom: max(0.75rem, env(safe-area-inset-bottom, 0px));
  padding-inline: max(1rem, env(safe-area-inset-inline-start, 0px));
}

.gs-table-wrap {
  container-type: inline-size;
  overflow: auto;
  max-inline-size: 100%;
}

/* Responsive stacked cards for narrow containers */
@container (width < 580px) {
  .gs-resp-table,
  .gs-resp-table thead,
  .gs-resp-table tbody,
  .gs-resp-table tr,
  .gs-resp-table th,
  .gs-resp-table td {
    display: block;
  }

  .gs-resp-table thead {
    display: none;
  }

  .gs-resp-table tr {
    margin-block-end: 0.75rem;
    border: 1px solid var(--color-border-subtle);
    border-radius: var(--radius-card);
    padding: 0.75rem;
    background: var(--color-surface);
  }

  .gs-resp-table tbody th {
    border-bottom: 1px solid var(--color-border-subtle);
    padding-bottom: 0.5rem;
    margin-bottom: 0.5rem;
    text-align: left;
  }

  .gs-resp-table tbody td {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-block: 0.25rem;
  }

  .gs-resp-table tbody td::before {
    content: attr(data-label);
    font-size: 0.75rem;
    color: var(--color-ink-secondary);
    font-weight: 500;
  }
}
```

---

## 3. Reusable Component Specifications (Angular 22 + Tailwind v4)

### A. Buttons
Use native `<button type="button">` (and `type="submit"` strictly for forms), `min-h-12` (`48px`) on primary mobile actions, `min-h-11` (`44px`) on secondary/barber controls, and `rounded-control` (`12px`).

| Variant | Tailwind v4 Classes | When to Use |
| :--- | :--- | :--- |
| **Primary CTA** | `bg-pine hover:bg-pine-hover text-pine-ink font-bold min-h-12 px-4 rounded-control` | Book Appointment, Confirm Booking (`Confirm • RM 45.00`), Complete & Checkout |
| **Secondary Outline** | `bg-surface text-ink border-2 border-pine font-bold min-h-12 px-4 rounded-control` | Join Walk-in Queue, Back, Export CSV |
| **Craft Accent** | `bg-brass text-white font-bold min-h-11 px-4 rounded-control` | Call Next, Highlighted Chair Actions |
| **WhatsApp 1-Click** | `bg-whatsapp-soft text-whatsapp-ink font-bold min-h-11 px-3 rounded-control` | `wa.me/60...` shop contact & customer reminder |
| **Destructive** | `bg-surface text-danger-ink border border-danger-ink font-bold min-h-11 px-3 rounded-control` | Cancel Booking, Mark No-Show (opens `<dialog>` confirm first) |

> [!IMPORTANT]
> Always include the **exact RM total** on checkout and booking confirmation submit buttons (e.g., `Record Payment • RM 45.00`).

### B. Cards
- **Base Card:** `bg-surface border border-border-subtle rounded-card p-4 shadow-[var(--shadow-card)]`
- **Service Card (`services` table):** Left column: service name + category tag (`HAIRCUT` / `BEARD` / `COMBO`) + short description + duration (`45 min`). Right column: right-aligned `gs-money text-brass-ink font-extrabold` (`RM 45.00`) + `"Book"` button.
- **Booking Confirmation / Queue Ticket Card:** Split two-zone card: Heritage Pine header (`bg-pine text-white`) holding the `font-mono` code (`GS-8F3K` or `#W-04`), separated by a dashed ticket seam (`border-t-2 border-dashed border-border-subtle`) from the summary body.

### C. Status Pills (Never Color-Only — WCAG 1.4.1)
Every pill pairs an icon/symbol + crisp text + `>= 4.5:1` contrast:

| Status | Visual Spec | Markup Pattern |
| :--- | :--- | :--- |
| **Open / Available / Confirmed / Paid** | `bg-success-bg text-success-ink` | `<span class="..."><span aria-hidden="true">●</span> Open Now</span>` |
| **Waiting / Called (10m Grace) / Pending** | `bg-warn-bg text-warn-ink` | `<span class="..."><span aria-hidden="true">◷</span> Called • 06:42 left</span>` |
| **In Chair** | `bg-info-bg text-info-ink` | `<span class="..."><span aria-hidden="true">✂</span> In Chair</span>` |
| **Closed / No-Show / Cancelled** | `bg-danger-bg text-danger-ink` | `<span class="..."><span aria-hidden="true">✕</span> No-Show</span>` |
| **DuitNow QR Payment** | `bg-duitnow text-white` | `<span class="px-2 py-0.5 rounded text-xs font-extrabold">DuitNow</span>` |

### D. Native `<dialog>` Modals & Slide-Over Drawers
Control native `<dialog>` elements with Angular 22 `viewChild<ElementRef<HTMLDialogElement>>()`—no third-party modal library needed:

```html
<dialog
  #checkoutDialog
  closedby="any"
  aria-labelledby="checkout-title"
  (close)="onDialogClose(checkoutDialog)"
  class="m-auto w-full max-w-md bg-transparent p-0"
>
  <div class="bg-surface border border-border-subtle rounded-card p-5 shadow-[var(--shadow-modal)]">
    <h1 id="checkout-title" class="text-xl font-bold">Complete &amp; Checkout</h1>
    <!-- Do NOT add role="dialog" or aria-modal: showModal() supplies both natively -->
  </div>
</dialog>
```

- Open with `this.checkoutDialog().nativeElement.showModal()`.
- Put `autofocus` on the safe action (`Keep Booking`) in destructive cancel dialogs, and reset `dialog.returnValue = ''` inside `(close)`.
- Add the small Safari pointer fallback for `closedby="any"` (backdrop click outside `getBoundingClientRect()`).
- **Quick "+ Add Walk-In" Drawer:** Slide-over `<dialog>` with **catalog service checkboxes only** (never a free-text price input, protecting your `NUMERIC(10, 2)` financial snapshots).

### E. Form Inputs & Malaysian `+60` Phone UX
- **Single-column layout** on mobile, visible `<label for>` stacked above inputs.
- **Place format hints ABOVE the `<input>`** (linked via `aria-describedby`) so mobile autocomplete popovers never cover them while typing.
- **Single phone input** (do not split `+60` into a separate box—preserves browser autofill):
  ```html
  <label for="phone" class="block text-sm font-semibold">Malaysian Mobile (+60) *</label>
  <span id="phone-hint" class="block text-xs text-ink-secondary">Format: +60 12-345 6789</span>
  <input
    id="phone"
    type="tel"
    inputmode="tel"
    autocomplete="tel"
    autocorrect="off"
    spellcheck="false"
    enterkeyhint="next"
    aria-describedby="phone-hint"
    required
    pattern="^(\+?60|0)1[0-9\-\s]{7,11}$"
    class="mt-1 w-full min-h-12 rounded-control border-[1.5px] border-border-control bg-surface px-3.5 gs-money"
  />
  ```
- **Stepper Accessibility:** `<nav aria-label="Booking progress"><ol>` with `aria-current="step"`, render only the active step with `@if`, and `.focus()` the new step's `<h2 tabindex="-1">` on transition.

---

## 4. Screen-by-Screen UX Architecture & Slice Alignment

1. **Screen 1 — Public Shop Landing & Services (Slice 1):** Shop header (`Kedai Gunting Ali`, KL address, `Asia/Kuala_Lumpur` Open/Closed badge, 1-tap Call/WhatsApp), Live Walk-In Wait Banner (`"3 waiting • ~35 mins est."`), dual CTAs (`Book Appointment` vs `Join Walk-in Queue`), horizontal Barber strip (`is_available`), and category-filtered Service cards (`ALL | HAIRCUT | BEARD | COMBO`).
2. **Screen 2 — Customer Booking & Walk-In Queue Flow (Slice 3):** Zero-login 4-step stepper (`Service(s)` -> `Barber` -> `Date & Dynamic MYT Slot` -> `Name, +60 Phone, Optional Email`), ticket-style Confirmation Card (`GS-8F3K`, 10-min grace note, `.ics` calendar export, Confirm/Cancel), and Live Queue Ticket (`#W-04`, position ahead, estimated wait, 3-stage tracker).
3. **Screen 3 — Barber Daily Workspace (Slices 2, 3 & 4):** Top bar with Clock-In/Out toggle + `"+ Add Walk-In"` drawer, personal daily cuts/sales/commission card, unified Bookings + Walk-Ins feed, contextual actions (`Call Next`, `Start Cut`, `No-Show` with 10-min grace badge, 1-click `Remind on WhatsApp`), and `Complete & Checkout` modal (`CASH` / `DUITNOW_QR`).
4. **Screen 4 — Owner Analytics & Management Dashboard (Slices 2 & 4):** Persistent Heritage Pine sidebar (`Overview`, `Barbers & Commissions`, `Services Catalog`, `Attendance`, `Payouts`, `Shop Settings`), Daily/Weekly/Monthly switcher, 4 RM/metric KPI cards, accessible SVG Revenue & Cuts chart, and container-query responsive Per-Barber Performance & Payout Table.
