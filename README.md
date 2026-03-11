<div align="center">
  <img src="public/logo.png" alt="WebRewind Mascot" width="200" style="border-radius:20px; box-shadow: 0 0 20px rgba(138, 43, 226, 0.4);"/>

  <h1>WebRewind 🕰️</h1>
  <p><strong>Rewind and Relive the Web. Your personal Internet Time Machine.</strong></p>
  
  <p>
    <a href="https://nextjs.org"><img src="https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js" alt="Next.js" /></a>
    <a href="https://tailwindcss.com"><img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" /></a>
    <a href="https://supabase.com"><img src="https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" /></a>
    <a href="https://framer.com/motion"><img src="https://img.shields.io/badge/Framer_Motion-black?style=for-the-badge&logo=framer&logoColor=blue" alt="Framer Motion" /></a>
  </p>
</div>

## 🌌 Overview

**WebRewind** is a visually stunning, highly interactive web application that allows users to travel back in time and explore historical snapshots of their favorite websites. Powered by the **Internet Archive's Wayback Machine API** and built with modern web technologies, it provides a seamless, premium experience to discover the digital past.

Whether you're a designer looking for retro inspiration, a developer studying the evolution of the web, or just feeling nostalgic, WebRewind brings internet history to your fingertips.

## ✨ Features

- ⏳ **Website Time Travel**: Search any domain and instantly jump to historical snapshots.
- 🎛️ **Interactive Timeline Slider**: Smoothly glide through decades of internet history.
- 🌗 **Side-by-Side Comparison**: Drag a visual divider to compare two different eras of the same website simultaneously.
- ⚡ **Lightning Fast Caching**: Advanced Supabase caching layer prevents redundant API queries and ensures rapid loading.
- 🎨 **Premium Glassmorphism UI**: A gorgeous, dark-themed responsive interface featuring dynamic glows and animations.
- 🛡️ **Robust Error Handling**: Smart fallbacks and localized CDX timeline population gracefully handle archive timeouts.

## 🚀 Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) & [Framer Motion](https://www.framer.com/motion/)
- **Data Fetching**: [TanStack Query](https://tanstack.com/query)
- **Database & Caching**: [Supabase](https://supabase.com/)
- **External API**: [Wayback Machine CDX API](https://archive.readme.io/docs/wayback-cdx-server-api)

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Subhajit-das21/WebRewind.git
   cd WebRewind
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env.local` file in the root directory and add your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) to view the application.

## 🗄️ Database Schema

Run the following SQL in your Supabase project to enable snapshot caching:

```sql
CREATE TABLE IF NOT EXISTS snapshots_cache (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  site_url TEXT NOT NULL,
  year INTEGER NOT NULL,
  snapshot_url TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(site_url, year)
);
```

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/yourusername/webrewind/issues).

## 📝 License
This project is [MIT](LICENSE) licensed.
