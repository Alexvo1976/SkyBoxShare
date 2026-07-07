# SkyBox Share MERN

A complete MERN starter app for managing a shared stadium sky box with:

- 9 seats
- 2 parking spots
- 4 partners with different seat ownership counts
- Match schedule
- Release seats/parking when a partner cannot attend
- Claim available released seats/parking
- Admin match creation
- Manual Liga de Quito 2026 schedule import
- Admin import/sync of Liga de Quito matches from API-Football, if your API plan supports the season

## Seeded ownership

| Partner | Email | Password | Seats |
|---|---|---|---|
| Alex Villavicencio | alex@skybox.com | Password123! | S1, S2 |
| Maria Partner | maria@skybox.com | Password123! | S3, S4, S5 |
| Juan Partner | juan@skybox.com | Password123! | S6, S7 |
| Sofia Partner | sofia@skybox.com | Password123! | S8, S9 |

Parking defaults in the seed:

- P1: Alex Villavicencio
- P2: Maria Partner

You can change these in `server/src/seed.js`.

## Requirements

- Node.js 20+
- MongoDB running locally or MongoDB Atlas
- MongoDB Compass optional for viewing data visually
- API-Football/API-Sports key if you want automatic Liga de Quito match import

## Local setup

```bash
cd skybox-share-mern
npm run install-all
```

Create the server `.env` file:

```bash
cp server/.env.example server/.env
```

Default local MongoDB connection:

```env
MONGO_URI=mongodb://127.0.0.1:27017/skybox_share
JWT_SECRET=change_this_secret_in_production
PORT=5001
CLIENT_ORIGIN=http://localhost:5173
```

Optional API-Football setup:

```env
API_FOOTBALL_KEY=your_api_football_key_here
LIGA_TEAM_ID=1158
LIGA_SEASON=2026
LIGA_NEXT_MATCHES=30
LIGA_TEAM_ALIASES=LDU Quito,Liga de Quito,LDU de Quito,Liga Deportiva Universitaria
```

### How to find the Liga de Quito team ID

After adding your `API_FOOTBALL_KEY`, log in as the admin account and open the **Sync Liga matches** panel. You can also call this backend endpoint:

```bash
curl -H "Authorization: Bearer YOUR_ADMIN_JWT" \
  "http://localhost:5001/api/matches/external/team-search?search=LDU%20de%20Quito"
```

The correct main-team ID found during testing is `1158` for `LDU de Quito`. Do not use `18370`, which is the U20 team.

Seed the database:

```bash
npm run seed
```

Run the app:

```bash
npm run dev
```

Open:

- Client: http://localhost:5173
- API: http://localhost:5001/api/health

## Manual Liga de Quito 2026 schedule

The project includes the 16 matches you provided manually in:

```bash
server/src/data/liga2026ManualMatches.js
```

They include Copa Ecuador, LigaPro, and CONMEBOL Libertadores matches from July 8, 2026 through September 13, 2026. For matches where Google listed the kickoff as `TBD`, the app stores a noon placeholder for sorting and displays **Kickoff TBD** in the UI.

To reset the whole database and load the partners plus these 16 matches:

```bash
npm run seed
```

To add/update only these manual matches into an existing database without deleting users, releases, or claims:

```bash
npm run import:liga-manual
```

The import creates the default 9 seat allocations and 2 parking allocations for any imported match that does not already have allocations. Existing allocations are not overwritten.

> Note: API-Football Free plan testing showed that `next` is not available and 2026 fixtures are blocked on the Free plan. Use the manual import for these 2026 matches unless you upgrade your API-Football plan or switch providers.

## Import Liga de Quito matches with API-Football

You have two options.

### Option A: Use the admin button

1. Log in with `alex@skybox.com / Password123!`.
2. Click **Sync Liga matches**.
3. Enter the Team ID or leave it blank if you already set `LIGA_TEAM_ID` in `server/.env`.
4. Choose the season and number of upcoming matches.
5. Click **Sync from API-Football**.

The app will:

- Pull Liga fixtures from API-Football, if your plan has access to the requested season.
- Upsert them into MongoDB using the API fixture ID.
- Create the 9 seat + 2 parking allocations for new matches.
- Leave existing seat claims/releases untouched.

### Option B: Use the command line

```bash
npm run sync:liga --prefix server
```

## MongoDB Compass

Use this connection string:

```bash
mongodb://127.0.0.1:27017
```

Open database:

```bash
skybox_share
```

Collections:

- users
- matches
- allocations

The `matches` collection now supports both manual matches and API imports. Imported matches include fields like:

- `externalId`
- `source`
- `homeTeam`
- `awayTeam`
- `competition`
- `round`
- `stadium`
- `city`
- `apiStatus`

## Main workflow

1. Partner logs in.
2. Selects a match.
3. Sees all 9 seats and 2 parking spots.
4. If they cannot attend, they release one or more owned seats/parking spots.
5. Other partners can claim released resources.
6. Claimed resources show who is using them.
7. Claimer can return a claimed resource back to the available pool.
8. Original owner can cancel release if no one claimed it yet.
9. Admin can add matches manually or sync Liga de Quito fixtures.

## Production notes

For production, add:

- Email invitations / notifications
- Audit logs
- Payment/reimbursement tracking if partners charge for unused seats
- Seat transfer deadlines
- Admin approval workflow
- Google Calendar integration
- Scheduled daily match sync
- Stadium-specific match source validation
