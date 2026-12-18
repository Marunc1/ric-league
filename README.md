# RIC League

**Romanian Internet Cafe League** — organizat de **Loolish Media Group**

> *"Every City. One Champion."*

Platforma completa de management a turneului national de League of Legends pentru internet cafe-uri din Romania.

## Structura turneului

```
🏠 Local Qualifiers
    ↓
🌍 Regional Qualifiers      (4 regiuni: Nord, Sud, Est, Vest)
    ↓
🏆 RIC League Finals        (8 echipe — top 2 din fiecare regiune)
    ↓
👑 Champion
```

## Stack tehnic

| Layer | Tehnologie |
|-------|-----------|
| Backend | Node.js, Express, Socket.IO, better-sqlite3, JWT |
| Frontend | React 18, Vite, React Router, Tailwind CSS |
| Auth | JWT + bcrypt (roluri: `admin`, `cafe`) |
| DB | SQLite (fisier local `server/ric.db`) |

## Structura proiectului

```
lol-tournament/
├── server/
│   ├── db.js          # schema + seed (regiuni, admin, tournament info)
│   ├── index.js       # REST API + Socket.IO
│   └── ric.db         # baza de date (generata automat, ignorata de git)
├── client/
│   ├── src/
│   │   ├── api.js          # client REST
│   │   ├── socket.js       # client Socket.IO
│   │   ├── cityRegions.js  # mapare oras -> regiune
│   │   ├── components/     # Navbar
│   │   └── pages/          # 18 pagini
│   └── vite.config.js
└── package.json
```

## Theme

Colors, fonts, spacing, radii, and motion live in one file: [`client/src/theme.css`](client/src/theme.css).

| Token | Role |
|-------|------|
| `--color-bg`, `--color-surface`, `--color-border` | Canvas, cards, lines |
| `--color-gold`, `--color-cyan`, `--color-violet` | Championship gold, rift cyan, accent violet |
| `--font-display` | Rajdhani — headings and scores |
| `--font-body` | Manrope — interface and body copy |
| `--space-*` | Spacing ramp (also wired into Tailwind `p-*` / `gap-*`) |

Change those variables to rebrand the interface and the inline logo. Component classes (buttons, cards, tables, nav) are in [`client/src/index.css`](client/src/index.css) and read the same tokens. Tailwind color utilities such as `bg-ric-gold` map to the same channels in `client/tailwind.config.js`.

The mark is a flat SVG in `client/src/components/Logo.jsx`: gold hexagon, thin cyan inner line, light letters on the dark site, and a `light` variant with navy letters. `client/public/favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, and `og-image.png` use that flat mark on white.

## Instalare

```bash
npm run install:all
```

## Pornire (dev)

```bash
npm run dev
```

- **Server:** http://localhost:3001
- **Client:** http://localhost:5173
- **Admin:** http://localhost:5173/admin/login (`admin` / `admin123`)

## Pagini

| Pagina | Ruta | Descriere |
|--------|------|-----------|
| Home | `/` | Branding, tournament path, statistici live |
| News | `/news` | Stiri turneu |
| Schedule | `/schedule` | Evenimente viitoare |
| Cities | `/cities` | 4 regiuni, orase, cafe-uri per oras |
| Internet Cafes | `/cafes`, `/cafes/:slug` | Listing + profil cafe (capacity, championships, players, events) |
| Teams | `/teams`, `/teams/:slug` | Listing + profil (roster, coach, stats, match history) |
| Players | `/players`, `/players/:id` | Listing + profil (rank, Riot ID, MVP, winrate, awards) |
| Standings | `/standings` | Clasament general |
| Playoffs | `/playoffs` | Bracket single-elimination live |
| Finals | `/finals` | Marea finala (Timișoara) |
| Hall of Fame | `/hall-of-fame` | Premii pe sezoane |

## API principal

### Auth
```
POST /api/auth/cafe/register
POST /api/auth/cafe/login
POST /api/auth/admin/login
```

### Cafes / Echipe / Jucatori
```
GET    /api/cafes
GET    /api/cafes/:slug
GET    /api/teams
GET    /api/teams/:slug
GET    /api/players
GET    /api/players/:id
POST   /api/teams            (auth cafe)
PUT    /api/teams/:id/status (auth admin)
```

### Turneu
```
GET    /api/stages
POST   /api/stages/:id/generate-bracket  (auth admin)
GET    /api/bracket/:stageId
GET    /api/matches
PUT    /api/matches/:id/start  (auth admin)
PUT    /api/matches/:id/score  (auth admin)
GET    /api/standings
GET    /api/schedule
GET    /api/news
GET    /api/hall-of-fame
GET    /api/stats
```

## Deploy

### Cloudflare Pages (frontend)
```bash
cd client && npm run build
npx wrangler pages deploy dist --project-name=ric-league
```

### Backend
Backend-ul foloseste SQLite (fisier local), deci ruleaza pe un server cu disk:
- Railway / Render / VPS
- sau local cu Cloudflare Tunnel:
```bash
cloudflared tunnel --url http://localhost:3001
```

## Licenta

MIT
