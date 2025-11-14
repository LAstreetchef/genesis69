# Genesis6:9 Water Well Tokenization Platform - Design Guidelines

## Design Approach

**Selected Framework**: Hybrid approach drawing from fintech leaders (Coinbase, Stripe, Plaid) combined with Material Design principles for data-heavy interfaces. The design prioritizes **trust through clarity** - every visual decision reinforces credibility and transparency essential for blockchain/investment platforms.

**Core Principle**: Professional minimalism with strategic blue accents. Data takes center stage with clean, uncluttered layouts that inspire confidence.

---

## Core Design Elements

### A. Color Palette

**Primary Brand Colors:**
- Primary Blue: 221 89% 62% (#1877F2 - Facebook blue)
- Primary Dark: 221 45% 25% (dark mode backgrounds)
- Primary Light: 221 90% 97% (subtle accents)

**Neutral Foundation:**
- Background (Light): 0 0% 100%
- Background (Dark): 222 47% 11%
- Surface (Light): 220 13% 98%
- Surface (Dark): 222 47% 15%
- Text Primary (Light): 222 47% 11%
- Text Primary (Dark): 0 0% 98%
- Text Secondary: 220 9% 46%
- Border: 220 13% 91%

**Semantic Colors:**
- Success: 142 71% 45% (verified wells, positive metrics)
- Warning: 38 92% 50% (pending states)
- Error: 0 72% 51% (alerts)
- Info: 199 89% 48% (blockchain data)

### B. Typography

**Font Families:**
- Primary: 'Inter' (Google Fonts) - Body text, UI elements
- Headings: 'Inter' at varying weights
- Monospace: 'JetBrains Mono' - Transaction hashes, wallet addresses, code

**Type Scale:**
- Display: text-6xl font-bold (investor-facing headlines)
- H1: text-4xl font-bold
- H2: text-3xl font-semibold
- H3: text-2xl font-semibold
- H4: text-xl font-medium
- Body Large: text-lg
- Body: text-base
- Small: text-sm
- Caption: text-xs uppercase tracking-wide

### C. Layout System

**Spacing Primitives**: Use 4, 8, 12, 16, 24, 32, 48, 64 (tailwind units: 1, 2, 3, 4, 6, 8, 12, 16)

**Grid Structure:**
- Max container: max-w-7xl
- Dashboard grids: 12-column responsive
- Card spacing: gap-6 (desktop), gap-4 (mobile)
- Section padding: py-24 (desktop), py-16 (mobile)

### D. Component Library

**Navigation:**
- Sticky header with blur backdrop (backdrop-blur-md bg-white/80)
- Logo left, primary nav center, wallet connect + user menu right
- Mobile: Hamburger menu with slide-out drawer
- Secondary tabs for dashboard sections (pills with active blue indicator)

**Data Cards:**
- White cards with subtle shadow (shadow-sm hover:shadow-md transition)
- Rounded corners: rounded-xl
- Border: 1px solid border color
- Header with icon + title, metric displays with trend indicators
- Micro sparkline charts for at-a-glance data

**Tokenomics Dashboard Components:**
- Large metric cards (3-column grid on desktop): Current token price, total supply, market cap
- Real-time charts: Use Chart.js with blue gradient fills
- Token distribution pie chart with blue color scale
- Transaction feed: List with address truncation, time stamps, value highlights

**Well Verification Components:**
- Map integration showing well locations (Mapbox/Leaflet with custom blue markers)
- Verification status badges: Green checkmark (verified), orange pending icon, gray unverified
- Photo galleries with lightbox: 2x2 grid thumbnails
- Document viewer with download CTAs

**Network Analytics:**
- Multi-metric header bar with real-time counters
- Time-series line charts (24h, 7d, 30d, All toggles)
- Geographic heat map of well distribution
- Activity feed with blockchain transaction links

**White Paper Page:**
- Two-column layout (navigation sidebar left, content right) on desktop
- Sticky table of contents with scroll progress indicator
- Typography-focused with generous line-height (1.75)
- Section anchors with smooth scroll
- Download PDF CTA (blue button, prominent placement)
- Inline charts and diagrams with consistent blue theming
- Footnotes and references in smaller text at bottom

**Forms & Inputs:**
- Outlined inputs with focus ring (ring-2 ring-primary)
- Label above input, helper text below
- Error states with red border + icon
- File upload with drag-drop zone (dashed border, blue on hover)

**Buttons:**
- Primary: bg-primary text-white rounded-lg px-6 py-3 font-medium
- Secondary: border-2 border-primary text-primary rounded-lg px-6 py-3
- Ghost: text-primary hover:bg-primary/10
- Icon buttons: Square, rounded-md, p-2
- Disabled: Reduced opacity, no pointer events

**Modals/Overlays:**
- Backdrop: bg-black/50
- Modal: Centered, max-w-2xl, rounded-xl, shadow-2xl
- Slide-over panels for detailed well info (from right)

### E. Animation & Interaction

**Minimal Animation Strategy:**
- Page transitions: Simple fade (150ms)
- Hover states: Scale 1.02 on cards, underline on text links
- Chart animations: 800ms ease-out on initial load only
- Skeleton loaders for async data (pulse animation)
- **NO**: Parallax scrolling, floating elements, decorative animations

**Micro-interactions:**
- Button press: Scale 0.98
- Toggle switches: Smooth 200ms slide
- Tab switching: Fade content 100ms

---

## Images Section

**Hero Image Requirements:**
- **Primary Hero**: Large, professional photograph of water well infrastructure or blockchain network visualization
  - Placement: Top of home page, spanning full viewport width
  - Dimensions: 1920x800px minimum, 16:9 aspect ratio
  - Treatment: Subtle dark gradient overlay (from bottom) for text legibility
  - Style: Professional photography, not stock photos - shows real wells, infrastructure, or abstract data network
  
**Well Verification Images:**
- Multiple photos per well listing (4-6 images)
- Showing: Well infrastructure, GPS coordinates display, verification documents, site surroundings
- Grid layout: 2x2 on desktop, 1x2 on mobile
- Lightbox functionality for full-size viewing

**Team/About Images:**
- Professional headshots with consistent circular crop
- 200x200px thumbnails in grid layout
- Grayscale with color on hover

**Data Visualization Background:**
- Abstract geometric patterns representing blockchain networks
- Subtle, low-opacity backgrounds behind statistics sections
- Blue-themed, non-distracting

---

## Page-Specific Guidelines

**White Paper Page Specifics:**
- Clean, academic aesthetic
- Left sidebar (250px): Sticky ToC with progress indicator
- Main content: max-w-3xl, generous margins (px-12)
- Chapter numbers in blue circles
- Block quotes with left blue accent border
- Code snippets: Dark mode syntax highlighting, rounded containers
- Tables: Striped rows, blue header background
- Download CTA: Sticky bottom bar on mobile, top-right button on desktop

**Dashboard Specifics:**
- Dense information layout with clear hierarchy
- Real-time data updates with subtle pulse indicators
- Filter/sort controls: Pill buttons with active state
- Export data button (CSV/JSON) in top right
- Breadcrumb navigation for deep data exploration

---

## Responsive Behavior

- **Desktop (1280px+)**: Full multi-column layouts, sidebar navigation visible
- **Tablet (768-1279px)**: 2-column grids, condensed spacing
- **Mobile (<768px)**: Single column, hamburger menu, stacked cards, bottom sheet for filters

**Mobile-First Priorities:**
- Wallet connection prominent
- Key metrics immediately visible
- Simplified chart views (tap to expand)
- Quick actions accessible via bottom navigation

This design system creates a trustworthy, professional platform that communicates technical sophistication while remaining accessible to investors and partners.