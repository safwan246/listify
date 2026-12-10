# Design Specification: Listify

This document defines the visual design system, tokens, layout grid, and screen-by-screen UI specifications for **Listify**, derived from the Listify Figma file (`Login`, `Register`, `To do List`, `New Task`) and adapted for responsive web + dark mode.

---

## 1. Design Tokens

### 1.1 Typography
- **Primary Font:** `Poppins` (Google Fonts — weights `300` Light, `400` Regular, `500` Medium, `600` SemiBold, `700` Bold)

| Role | Weight | Size | Notes |
| :--- | :--- | :--- | :--- |
| **Brand Wordmark (`Listify`)** | Bold (`700`) | `34px` (`2.125rem`) | Top-left navbar brand |
| **Page Title (`Today`, `New Task`)** | Bold (`700`) | `30px–36px` | Main content header |
| **Auth Heading (`Login`, `Register`)** | Bold (`700`) | `24px` (`1.5rem`) | Brand blue `#1877F2` |
| **Auth CTA Button** | Medium (`500`) | `20px–24px` | Centered pill/rounded button |
| **Section Label (`Tasks`, `Lists`, `Card Color`)** | Bold (`700`) | `14px–16px` | Sidebar & form section headers |
| **Body / Input / Card Title** | Regular (`400`) / Medium (`500`) | `15px–16px` | Task titles & form inputs |
| **Nav / Subtitle / Helper** | Light (`300`) / Regular (`400`) | `12px–14px` | Top nav links, counts, hints |
| **Calendar Micro Text** | Regular (`400`) | `10px–12px` | Mini calendar days |

### 1.2 Color Palette

| Token | Light Mode | Dark Mode | Usage |
| :--- | :--- | :--- | :--- |
| **Brand Primary** | `#1877F2` | `#3B82F6` | Auth headings, active states, focus rings, brand icon |
| **Page Background** | `#FFFFFF` | `#0F172A` | Main app canvas |
| **Surface / Card** | `#FDFDFD` | `#1E293B` | Input fields, auth card, task form panels |
| **Elevated / Button** | `#F8F9FA` | `#334155` | Secondary buttons, FAB, pill surfaces |
| **Border / Divider** | `#CED3D7` / `#EDEAEA` | `#334155` | Navbar bottom border, sidebar divider, input underlines |
| **Text Primary** | `#212529` / `#000000` | `#F8FAFC` | Headings, task titles |
| **Text Secondary** | `#343A40` / `#494849` | `#CBD5E1` | Subtitles, sidebar items |
| **Text Muted** | `#868E96` | `#94A3B8` | Placeholders, counts, timestamps |
| **Status: To Do** | `#E2E8F0` / `#475569` | `#334155` / `#CBD5E1` | Status badge |
| **Status: In Progress** | `#DBEAFE` / `#1D4ED8` | `#1E3A8A` / `#93C5FD` | Status badge |
| **Status: Done** | `#DCFCE7` / `#15803D` | `#14532D` / `#86EFAC` | Status badge |

### 1.3 Task Card Color Swatches (from Figma `New Task`)
Pastel/vibrant circular swatches (with translucent card tint in light mode and subtle tinted surface in dark mode):
- `#D1FAE5` (Mint), `#C084FC` (Lavender), `#FED7AA` (Peach), `#CFFAFE` (Cyan), `#FFEE93` (Soft Yellow — default), `#4ADE80` (Green), `#5EEAD4` (Aqua), `#D7ECFE` (Soft Blue), `#A5B4FC` (Periwinkle), `#E879F9` (Magenta), `#FDA4AF` (Rose), `#EF4444` (Red), `#F1F5F9` (Neutral Gray).

### 1.4 Radii & Elevation
- **Auth Card:** `rounded-2xl` (`16px`–`24px`), subtle soft shadow (`0 10px 40px rgba(0,0,0,0.06)`).
- **Inputs & Buttons:** `rounded-[13px]` (`12.9px` in Figma).
- **Task Cards:** `rounded-xl` (`12px`), clean flat tint with subtle hover elevation.
- **Floating Action Button (`+` / `✓`):** Circular `56px × 56px`, `rounded-full`, elevated drop shadow.

---

## 2. Screen Specifications

### 2.1 Auth Screens (`Login` — `1:2`, `Register` — `2:21`)
- **Top Navbar (`70px` height):** Border-bottom `#CED3D7`. Left: Listify icon + `Listify` wordmark. Right: `About us` / `Contacts` (or `Login` / `Register` quick switch).
- **Background:** Full-bleed subtle blue topographic wave SVG behind a centered frosted white card (`max-w-[822px]`).
- **Card Content:**
  - Centered blue title (`Login` / `Register`, `24px` bold `#1877F2`).
  - Helper subtitle (`16px` light `#1D2220`).
  - Optional social icon row (Facebook, Google, Apple circles — shows *"Social login coming soon"* toast).
  - Clean underlined/rounded inputs (`max-w-[424px]`, `64px` height, `#FDFDFD` fill):
    - **Register:** `Name`, `Email`, `Password`
    - **Login:** `Email`, `Password`
  - Primary submit button (`231px` wide, `64px` height, `#F8F9FA` or `#1877F2` active state) + link to switch between `/login` and `/register`.

### 2.2 Dashboard (`To do List` — `3:107`)
- **Desktop Layout (`1440px` reference):** Two-column shell:
  - **Left Sidebar (`260px`–`280px` fixed on desktop, slide-over drawer on mobile):**
    - Top: Listify logo + wordmark.
    - **Mini Calendar:** Current month grid with today highlighted in soft green/blue.
    - **Tasks Section:** `Today` (with live task count) + `All Tasks`.
    - **Lists Section:** Tag filters (`Daily Routine`, `Study`, plus any custom user tags) with live counts.
  - **Main Area:**
    - **Top Bar:** Mobile hamburger button, **Theme Toggle** (Moon/Sun icon), notification bell, and **User Avatar** dropdown (shows user name/email + **Logout**).
    - **Header & Filter Bar:** Page title (`Today` / active filter name) + inline **Search input** + **Status filter pills** (`All`, `To Do`, `In Progress`, `Done`).
    - **Task List:** Full-width colored task cards (`rounded-xl`, tinted with the task's selected `color`) containing:
      - Completion checkbox (toggles `done` ↔ `todo`).
      - Task icon / tag pill + **Title** + **Description** preview.
      - **Status badge** + quick **Edit** and **Delete** (with confirmation) buttons.
    - **Empty State:** Friendly prompt when no tasks match search/filter.
    - **Floating Action Button (`+`):** Fixed bottom-right, navigates to `/tasks/new`.

### 2.3 New / Edit Task (`New Task` — `3:302`)
- Uses the same Sidebar + Top Bar shell.
- **Header:** `New Task` (or `Edit Task`) with back link to Dashboard.
- **Inputs:**
  - `Name your new task` (Title — required, bottom-bordered clean input).
  - `Describe your new task` (Description — optional).
- **Status Selector:** `To Do`, `In Progress`, `Done`.
- **Card Color Picker:** Horizontal row of 12+ circular color swatches with active ring indicator.
- **Settings Panel (`#FDFDFD` / `#F8F9FA` rounded card, split 2 columns on desktop, stacked on mobile):**
  - **Left — Repeat:** Toggle switch + frequency pills (`Daily`, `Weekly`, `Monthly`) + weekday selector (`Mon`–`Sun`).
  - **Right — Tag:** `Set a tag for your task` with quick pills (`Daily Routine`, `Study`, plus custom tag input).
- **Floating Save Button (`✓`):** Fixed bottom-right circular button to submit.

### 2.4 Not Found (`*`)
- Matches the Auth wave background + centered card layout with a clear `404 — Page Not Found` message and a primary button back to `/` (Dashboard or Login).

---

## 3. Responsive & Accessibility Guidelines

- **Breakpoints:**
  - **Desktop (`>= 1024px`):** Persistent left sidebar + main workspace.
  - **Tablet / Mobile (`< 1024px`):** Sidebar collapses into a slide-over drawer triggered from the Top Bar; task cards and the New/Edit Task settings panel stack vertically.
- **Accessibility:**
  - Keyboard-navigable buttons, inputs, and modal/drawer controls with visible focus rings (`focus:ring-2 focus:ring-[#1877F2]`).
  - `aria-label` on icon-only buttons (FAB `+`, `✓`, theme toggle, edit/delete).
  - Sufficient color contrast in both Light and Dark modes (task card text remains dark `#1E293B` on pastel swatches).
