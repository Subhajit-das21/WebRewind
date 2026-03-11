# Product Requirements Document (PRD): WebRewind

## 1. Product Overview
**WebRewind** is an "Internet Time Machine" – a premium, highly interactive web application that allows users to travel back in time and explore how websites appeared in the past. Powered by the Internet Archive Wayback Machine API, it provides an immersive, futuristic experience for exploring the history of web design.

**Tagline:** Experience the Past. Explore how your favorite websites looked years ago.

## 2. Target Audience
- Tech enthusiasts and historians.
- UI/UX Designers studying design evolution.
- General consumers seeking nostalgia (viral use cases like "Birth Year Mode").

## 3. Technology Stack
- **Frontend:** Next.js 14 (App Router), React, TypeScript.
- **Styling:** Tailwind CSS, Shadcn UI, custom Glassmorphism.
- **Animation:** Framer Motion (for interactive sliders and UI transitions).
- **Backend/API:** Next.js Route Handlers.
- **State/Data Fetching:** TanStack Query (React Query) for client-side API caching. Zustand (if global state is needed beyond URL parameters).
- **Database/Storage:** Supabase (Database branching, caching, analytics).
- **External Data Source:** Internet Archive Wayback Machine API.
- **Deployment:** Vercel.

## 4. UI/UX Design Requirements
- **Theme:** Dark cyber-style theme.
  - Background: `#0B0B0F` (Dark Indigo/Black).
  - Accents: Neon purples, pinks, and indigos with glowing effects (`text-glow`, `neon-glow`).
- **Style:** Premium Glassmorphism.
  - Usage of `backdrop-blur`, translucent containers (`bg-white/5`), soft shadows, and glowing borders.
- **Typography:** Modern Sans-Serif (Inter).
- **Interactivity:** Smooth hover states, micro-animations, and seamless component transitions.

## 5. Core Features & Specifications

### 5.1. Landing Page & Search
- **Central Search Bar:** Glowing, prominent input field accepting any URL (e.g., `youtube.com`).
- **Trending Destinations:** Displays top searched websites dynamically pulled from the Supabase database.
- **Birth Year Mode (Viral Feature):** Users enter their birth year, and the app reveals how 4 major websites (Google, YouTube, Amazon, Facebook) looked in that specific year.

### 5.2. Website Time Travel View
- **Dedicated Shareable Routes:** `/[site]/[year]` ensures every specific snapshot can be linked directly and shared on social media.
- **Snapshot Viewer (Iframe):** Renders the archived page.
  - Fallback logic: Provides an external "Open in Wayback Machine" button if the site blocks iframes via `X-Frame-Options`.
- **Loading States:** Displays thematic "calibrating time coordinates" skeleton loaders during API interactions.

### 5.3. Interactive Timeline Slider
- **Horizontal Scrubbing:** A draggable slider spanning from ~1996 to the present year.
- **Prefetching:** Uses TanStack Query to prefetch snapshot URLs as the user slides, making the transition feel instant upon release.
- **Dynamic Updates:** Modifies the URL and iframe content automatically.

### 5.4. Side-by-Side Comparison
- **Visual Diff Tool:** Allows users to compare two different years of the same website.
- **Draggable Divider:** A custom, interactive vertical slider to reveal the older vs. newer version of the site simultaneously.

### 5.5. Design Evolution Analysis
- **Mock Metrics Display:** Analyzes (or conceptually displays) how a site has evolved over the decade.
- **Data Points:** Features visually appealing statistic cards for DOM Complexity, Image Assets, Network Requests, and Layout Density.

## 6. Database Architecture (Supabase)
The application handles its own caching and analytics via Supabase tables:
1. `searches`: Tracks individual search events (`id`, `site_url`, `timestamp`, `year_requested`).
2. `trending_sites`: Aggregates search counts for the landing page (`id`, `site_url`, `search_count`, `last_searched`).
3. `snapshots_cache`: Dramatically improves performance and reduces third-party api load by storing resolved Wayback links (`id`, `site_url`, `year`, `snapshot_url`).
4. `share_links`: (Scalability) Infrastructure to generate unique short-links for specific comparisons.

## 7. Performance & Optimization
- **API Response Caching:** Heavy utilization of Supabase to cache Wayback API results.
- **Client Caching:** TanStack query caches results in-browser to prevent re-fetching when scrubbing back and forth.
- **Edge Rendering ready:** Next.js App Router structure prepares the project for optimal Vercel deployment.

## 8. Git Workflow
- Strict adherence to semantic commit messaging (`feat:`, `fix:`, `style:`, `perf:`).
- Logical, atomic commits to maintain a clean and professional version history.

## 9. Future Enhancements (Post-MVP)
- **Snapshot Download:** Allow users to download screenshots of the rendered iframes.
- **Social Share Cards:** Dynamic OG Image generation (e.g., "This is what YouTube looked like in 2007").
- **Easter Eggs:** Custom retro themes triggered by nostalgic domains (e.g., `myspace.com`).
