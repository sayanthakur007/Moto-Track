# MotoTrack

**Keep every ride, fill-up, service, and expense in one place.** MotoTrack is a vehicle logbook for motorcycles, scooters, and cars. It turns the records you enter into mileage, spending, and maintenance insights you can use.

## What you can do

- Manage multiple vehicles and keep each vehicle's records together.
- Log fuel fill-ups and track mileage, fuel spend, and cost per kilometre.
- Record services, parts, and other vehicle expenses.
- Set maintenance and document reminders.
- Review activity in a timeline, dashboard, and reports.
- Create an account, manage your profile, and use the administrator area for user, vehicle, activity, and message management.

## Tech stack

React 19, TypeScript, Vite, React Router, Tailwind CSS 4, Supabase, TanStack Query, React Hook Form, Zod, and Recharts.

## Run locally

### Requirements

- Node.js 20.19+ or 22.12+
- npm
- A Supabase project

### Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` in the project root with your Supabase project credentials:

   ```dotenv
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
   ```

   Keep `.env.local` private. `.env.example` is a safe template to share.

3. Start the development server:

   ```bash
   npm run dev
   ```

Vite prints the local address in the terminal. Without Supabase credentials, the app can show its public landing page, but account and vehicle features need a configured project.

## Supabase setup

MotoTrack uses Supabase Auth, Postgres, and Storage. The application expects these tables: `profiles`, `vehicles`, `fuel_logs`, `service_records`, `service_parts`, `expenses`, `reminders`, `contact_messages`, and `vehicle_models`. Database row types are in [`src/types/database.ts`](src/types/database.ts).

Configure the database schema and row-level security policies for your Supabase project before using signed-in features. Policies should restrict personal records to their owner. The vehicle model list is readable by signed-in users. The `profiles` table includes a `role` used to protect administrator routes; promote an administrator deliberately from the Supabase SQL editor, for example:

```sql
update public.profiles
set role = 'admin'
where id = '<user-uuid>';
```

Profile pictures use a public `avatars` bucket (JPG, PNG, or WebP, up to 2 MB). Invoice attachments use a private `invoices` bucket. Both store files under a folder named for the user's ID.

The landing page contact form writes to `contact_messages`, and `/admin/messages` reads messages for administrators. If you do not already have this table, create it and restrict reads to administrators:

```sql
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 1 and 200),
  message text not null check (char_length(message) between 1 and 2000),
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;
grant insert on public.contact_messages to anon, authenticated;
grant select on public.contact_messages to authenticated;

create policy "Anyone can send a contact message"
  on public.contact_messages for insert
  to anon, authenticated
  with check (true);

create policy "Admins can read contact messages"
  on public.contact_messages for select
  to authenticated
  using (exists (
    select 1 from public.profiles
    where profiles.id = auth.uid() and profiles.role = 'admin'
  ));
```

## Production build

For a normal split build:

```bash
npx vite build --config vite.deploy.config.ts
```

This writes the deployable app to `dist/`. Configure your host to serve `index.html` for application routes such as `/app/fuel` so client-side routing works after refresh.

For a single-file build, use:

```bash
npm run build
```

## Project layout

```text
src/
  components/   Shared UI and application layouts
  contexts/     Authentication, theme, vehicle, and record-form state
  features/     Feature APIs, hooks, schemas, and components
  lib/          Supabase setup and shared utilities
  pages/        Landing, authentication, app, and admin pages
  types/        Database types
```

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Vite development server |
| `npm run build` | Build the single-file app |
| `npm run preview` | Preview the standard Vite build locally |

