# PeeProj — Project Exploration & Remix Platform

> A platform where creators share personal coding projects, remix each other's work, and explore an interconnected graph of ideas and inspiration.

---

## 1. Core Concept

PeeProj is a community-driven platform for sharing personal coding projects. Projects are connected through **remix chains** (inspiration links) and **concept tags** (zettelkasten-style knowledge links). Users explore the ecosystem via an interactive graph map, discovering how ideas evolve and relate to one another.

---

## 2. User Accounts & Authentication

### Auth Providers
- **GitHub OAuth** — primary (pulls avatar, username, repo access)
- **Google OAuth** — secondary option

### User Profile (Lightweight)
- Display name
- Avatar (pulled from OAuth provider, editable)
- Short bio (optional, max ~280 chars)
- External links (GitHub, personal site, etc.)
- List of owned/contributed projects
- Bookmarked projects
- Followers / following

---

## 3. Projects

### Project Fields
| Field | Type | Required | Notes |
|---|---|---|---|
| Title | string | yes | Max 100 chars |
| Description | markdown | yes | Full project writeup, rendered MD |
| Tags / Concepts | concept[] | yes (min 1) | Links project to concept nodes on the graph |
| Repository Link | URL | no | Link to GitHub/GitLab repo |
| Demo Link | URL | no | Live demo, video, etc. |
| Screenshots | image[] | no | Up to 5 images |
| Replication Instructions | markdown | no | Step-by-step guide to replicate/run the project |
| Status | enum | yes | `idea` / `in-progress` / `completed` / `archived` |
| Visibility | enum | yes | `public` / `unlisted` |

### Project Ownership & Collaboration
- Every project has a single **owner** (creator).
- Owner can **invite contributors** by username or email.
- Contributors can edit the project details and instructions.
- Invitations are sent as in-app notifications; accepted/declined by the invitee.
- Owner can remove contributors at any time.

---

## 4. Remix / "Inspired By" System

### Creating a Remix
1. User views a project and clicks **"Remix This"**.
2. A new blank project is created, pre-linked to the original as its **primary inspiration**.
3. The user fills in their own project details (title, description, etc.).
4. The remix relationship is stored as a directed edge: `original → remix`.

### Additional Inspirations
- After creating a project (remix or not), the owner can add **additional inspiration links** to other existing projects.
- This creates a **many-to-many** inspiration graph.
- Each inspiration link is directed: "Project B was inspired by Project A."

### Remix Chain Visibility
- Each project page shows:
  - **"Inspired by"** — list of parent projects
  - **"Remixes"** — list of projects that remixed this one
- The graph view visualizes these chains.

---

## 5. Concepts (Zettelkasten-Style Tags)

### What is a Concept?
A concept is a **community-maintained knowledge node** — not just a flat tag, but an entity with its own definition and relationships.

### Concept Fields
| Field | Type | Notes |
|---|---|---|
| Name | string | Unique, lowercase, slugified (e.g. `machine-learning`) |
| Definition | markdown | Community-editable description of the concept |
| Aliases | string[] | Alternative names (e.g. `ML`, `ml`) |
| Related Concepts | concept[] | Bidirectional links to other concepts |
| Created By | user | Original creator |
| Edit History | log | Track who edited the definition and when |

### How Concepts Work
- When tagging a project, users **select existing concepts** or **create new ones**.
- Creating a new concept prompts the user to write a short definition.
- Any logged-in user can **edit a concept's definition** (wiki-style, with edit history).
- Users can **link concepts to other concepts**, building a knowledge graph independent of projects.
- On the graph, concepts appear as a distinct node type connected to both projects and other concepts.

---

## 6. Social Features

### Upvoting
- Simple **upvote count** per project (no downvotes).
- Each user can upvote a project once (toggle on/off).
- Upvote count displayed on project cards and detail pages.

### Comments (Threaded)
- Each project has a comment section.
- Comments support **threading** (replies to replies, nested).
- Comments are markdown-enabled.
- Comment authors can edit/delete their own comments.
- Project owners can delete any comment on their project.

### Following & Bookmarking
- **Follow a user** — their new projects appear in your feed.
- **Bookmark a project** — saved to your profile for quick access.

---

## 7. Graph Exploration

### Two Graph Views

#### 7a. Remix Graph (Inspiration Map)
- Shows **projects as nodes** connected by **inspiration/remix edges**.
- Directed edges: arrows point from inspiration → remix.
- Nodes sized by upvote count (popular projects = larger nodes).
- Click a node to see project summary; double-click to navigate to project page.
- Filter by concept tags to narrow the view.

#### 7b. Concept Graph (Knowledge Map)
- Shows **concepts as nodes** connected by **relatedness edges**.
- Projects appear as smaller satellite nodes around their tagged concepts.
- Bidirectional edges between related concepts.
- **Search bar** at the top: type a concept/topic to center the graph on it and see all related projects and concepts.
- Useful for exploration: "I'm studying `websockets` — what projects use it?"

### Graph Implementation
- Lightweight force-directed graph (not as heavy as full Obsidian).
- Library: **React Force Graph** (2D by default, optional 3D toggle).
- Lazy-load nodes — only render what's in the viewport + neighbors.
- Zoom, pan, drag nodes to rearrange.
- Color coding: projects = one color, concepts = another; remix edges vs. concept edges use different line styles.

---

## 8. Explore & Discovery

### Home Feed
- Chronological feed of projects from followed users.
- "Trending" section: highest upvotes in the last 7 days.
- "New" section: recently published projects.

### Search
- Full-text search across project titles, descriptions, and concept names.
- Filter by: concept tags, project status, date range, upvote count.
- Search results can toggle between **list view** and **graph view**.

### Concept Browse
- Dedicated page listing all concepts alphabetically or by project count.
- Click a concept to see its definition + all tagged projects + graph neighborhood.

---

## 9. Tech Stack

### Frontend
| Layer | Choice | Rationale |
|---|---|---|
| Framework | **Next.js 14+ (App Router)** | SSR/SSG for SEO, React ecosystem, API routes |
| Styling | **Tailwind CSS** | Utility-first, fast iteration |
| UI Components | **shadcn/ui** | Accessible, composable, Tailwind-native |
| Graph Rendering | **react-force-graph-2d** | Lightweight force-directed graph, WebGL-backed |
| Markdown | **react-markdown** + **remark-gfm** | Render project descriptions and instructions |
| State Management | **Zustand** | Lightweight, minimal boilerplate |
| Forms | **React Hook Form** + **Zod** | Validation + type safety |

### Backend
| Layer | Choice | Rationale |
|---|---|---|
| Runtime | **Node.js** | JS everywhere, large ecosystem |
| Framework | **Express.js** (via Next.js API routes initially) | Start with Next.js API routes; extract to standalone Express if needed |
| Database | **PostgreSQL** | Relational integrity for users/projects/comments + good graph-like querying with recursive CTEs and join tables |
| ORM | **Prisma** | Type-safe queries, migrations, works great with Next.js |
| Auth | **NextAuth.js (Auth.js v5)** | Built-in GitHub + Google OAuth, session management |
| File Storage | **Cloudinary** or **Uploadthing** | Screenshot uploads, image optimization |
| Search | **PostgreSQL full-text search** (initially) | Avoid extra infra; upgrade to Meilisearch/Typesense later if needed |

### Infrastructure
| Layer | Choice | Rationale |
|---|---|---|
| Hosting | **Vercel** | Zero-config Next.js deploys, edge functions |
| Database Hosting | **Neon** or **Supabase (Postgres)** | Serverless Postgres, free tier, works well with Vercel |
| Image CDN | **Cloudinary** | Free tier, on-the-fly transforms |
| CI/CD | **GitHub Actions** | Lint, test, preview deploys on PR |

---

## 10. Data Model (High-Level)

```
User
  ├── id, name, avatar, bio, links
  ├── has many → Project (as owner)
  ├── has many → Project (as contributor, via ProjectContributor join)
  ├── has many → Comment
  ├── has many → Upvote
  ├── has many → Bookmark
  └── has many → Follow (follower/following)

Project
  ├── id, title, description, repo_url, demo_url, instructions, status, visibility
  ├── belongs to → User (owner)
  ├── has many → User (contributors, via ProjectContributor)
  ├── has many → Concept (via ProjectConcept join)
  ├── has many → Inspiration (via ProjectInspiration join — self-referential many-to-many)
  ├── has many → Comment
  ├── has many → Upvote
  └── has many → Screenshot

Concept
  ├── id, name, slug, definition, aliases
  ├── created by → User
  ├── has many → Project (via ProjectConcept)
  ├── has many → Concept (related, via ConceptRelation — self-referential many-to-many)
  └── has many → ConceptEdit (edit history)

Comment
  ├── id, body, created_at
  ├── belongs to → User
  ├── belongs to → Project
  └── belongs to → Comment (parent, nullable — for threading)

ProjectInspiration (join table)
  ├── source_project_id (the original)
  ├── inspired_project_id (the remix)
  └── is_primary (boolean — marks the initial remix link)

Invitation
  ├── id, status (pending/accepted/declined)
  ├── belongs to → Project
  ├── belongs to → User (inviter)
  └── belongs to → User (invitee)
```

---

## 11. MVP Scope (Phase 1)

Priority features for the initial build:

1. **Auth** — GitHub + Google OAuth login/logout
2. **User profiles** — basic profile page with owned projects
3. **Project CRUD** — create, edit, delete projects with all fields
4. **Concept tagging** — create/select concepts when tagging projects
5. **Remix system** — "Remix This" button, inspiration links (primary + additional)
6. **Upvoting** — toggle upvote on projects
7. **Comments** — threaded comments on projects
8. **Concept graph view** — interactive graph with search bar
9. **Remix graph view** — separate graph showing inspiration chains
10. **Search & explore** — full-text search, trending/new feeds

### Deferred to Phase 2
- Contributor invitations
- Concept editing by community (wiki-style)
- Bookmarks & following
- Notifications system
- Advanced search filters
- 3D graph toggle
- Concept browse page

---

## 12. Page Map

| Route | Description |
|---|---|
| `/` | Home — feed (trending, new), search bar |
| `/login` | OAuth login page |
| `/explore/remix` | Remix graph (inspiration map) |
| `/explore/concepts` | Concept graph (knowledge map) with search |
| `/projects/new` | Create a new project |
| `/projects/[slug]` | Project detail page (description, instructions, comments, remix links) |
| `/projects/[slug]/edit` | Edit project |
| `/projects/[slug]/remix` | Create a remix of this project |
| `/users/[username]` | User profile — bio, projects, bookmarks |
| `/concepts/[slug]` | Concept detail — definition, tagged projects, graph neighborhood |
| `/search` | Search results (list + graph toggle) |
