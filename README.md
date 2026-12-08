# Editorial Developer Portfolio

A modern, editorial-style interactive developer portfolio built with **Next.js (App Router)**, **Tailwind CSS**, **Framer Motion**, **Matter.js**, **Lenis**, and **Supabase** (PostgreSQL, Auth, Storage). Features a full-featured CMS Admin Dashboard with shareable role-based admin access (`owner` & `editor`) and graceful fallback defaults when Supabase environment variables are not yet configured.

---

## Architecture & Folder Structure

Every public section and admin editor is strictly isolated into its own folder for independent maintenance:

```text
├── .gitignore               # Excludes .env*, .next, node_modules, .DS_Store
├── .env.example             # Template for Supabase environment variables
├── README.md                # Setup, Supabase SQL, GitHub & Vercel deployment guide
├── supabase/
│   └── schema.sql           # DB tables, Storage bucket (`portfolio-media`), and RLS policies
└── src/
    ├── lib/
    │   └── supabase/        # client.ts, server.ts, middleware.ts, types.ts, defaults.ts, data.ts
    ├── components/
    │   └── ui/              # SmoothScroll.tsx, Modal.tsx, MagneticButton.tsx
    ├── sections/            # Isolated portfolio sections (index.tsx + types.ts)
    │   ├── navbar/
    │   ├── hero/
    │   ├── stats-arch/
    │   ├── about/
    │   ├── selected-work/
    │   ├── featured-projects/
    │   ├── skills-physics/
    │   ├── journey-dial/
    │   ├── certifications/
    │   └── contact-footer/
    ├── admin-modules/       # 1-to-1 isolated CMS editor modules
    │   ├── profile-editor/
    │   ├── stats-editor/
    │   ├── work-editor/
    │   ├── projects-editor/
    │   ├── skills-editor/
    │   ├── journey-editor/
    │   ├── certifications-editor/
    │   ├── messages-inbox/
    │   └── access-manager/  # Invite/manage other admin users (owner / editor)
    └── app/
        ├── page.tsx         # Server-rendered portfolio with Supabase + rich fallback data
        ├── api/admin/invite/route.ts # Server-side Supabase Admin invite & access route
        └── admin/
            ├── login/page.tsx
            └── page.tsx
```

---

## 1. Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run locally (works immediately with built-in fallback data):**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## 2. Supabase Database, Auth & Storage Setup

1. Create a new project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard and run the entire contents of [`supabase/schema.sql`](supabase/schema.sql).
   - Creates all 9 tables (`profile_settings`, `stats_metrics`, `selected_work`, `featured_projects`, `skills`, `journey_items`, `certifications`, `contact_messages`, `authorized_admins`).
   - Creates the public `portfolio-media` Storage bucket.
   - Enables Row Level Security (RLS) so public visitors can read portfolio content and submit contact messages, while only users listed in `authorized_admins` can mutate content or view messages.
3. **Bootstrap your first Owner admin:**
   In the Supabase SQL Editor, insert your login email:
   ```sql
   INSERT INTO public.authorized_admins (email, role)
   VALUES ('you@example.com', 'owner')
   ON CONFLICT (email) DO NOTHING;
   ```
   Also create your user in **Authentication -> Users** (or use Magic Link / Invite from the Supabase dashboard).
4. **Configure local environment variables:**
   Copy `.env.example` to `.env.local` and fill in your credentials from **Project Settings -> API**:
   ```bash
   cp .env.example .env.local
   ```
   > **Security Notice:** Never commit `.env.local` or expose `SUPABASE_SERVICE_ROLE_KEY` in client code. `.gitignore` automatically ignores `.env*` files.

---

## 3. Admin Dashboard & Shareable Access

- Visit `/admin/login` to sign in with your authorized email and password (or magic link).
- Visit `/admin` to edit every section live, upload portraits/project previews to the `portfolio-media` Storage bucket, review contact messages, and invite additional `owner` or `editor` collaborators under **Access Manager** (powered by `/api/admin/invite` using `SUPABASE_SERVICE_ROLE_KEY`).

---

## 4. GitHub & Vercel Deployment

1. **Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "feat: editorial developer portfolio with Supabase CMS"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. **Deploy on Vercel:**
   - Import your GitHub repository at [vercel.com/new](https://vercel.com/new).
   - Add the 3 environment variables from `.env.example` in **Project Settings -> Environment Variables**:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     - `SUPABASE_SERVICE_ROLE_KEY`
   - Click **Deploy**. In Supabase **Authentication -> URL Configuration**, add your production Vercel URL (`https://your-app.vercel.app/**`) to **Redirect URLs**.
