import axios from 'axios';

const API_BASE_URL = 'https://v3.football.api-sports.io';

function getApiKey() {
  const apiKey = process.env.API_FOOTBALL_KEY;

  if (!apiKey) {
    throw new Error('Missing API_FOOTBALL_KEY in server/.env. Add your API-Football API key before syncing matches.');
  }

  return apiKey;
}

function createClient() {
  return axios.create({
    baseURL: API_BASE_URL,
    timeout: 15000,
    headers: {
      'x-apisports-key': getApiKey()
    }
  });
}

export async function searchFootballTeams(search = 'LDU de Quito') {
  const client = createClient();
  const { data } = await client.get('/teams', {
    params: { search }
  });

  return data.response || [];
}

export async function getTeamFixtures({ teamId, season, next = 30 }) {
  if (!teamId) {
    throw new Error('Missing Liga de Quito team ID. Set LIGA_TEAM_ID in server/.env or send teamId in the request body.');
  }

  const client = createClient();

  // Free API-Football plans do not allow the `next` parameter.
  // Request the season, then limit/sort locally. Paid plans can still use this code.
  const { data } = await client.get('/fixtures', {
    params: {
      team: teamId,
      season
    }
  });

  const fixtures = data.response || [];
  return fixtures
    .sort((a, b) => new Date(a.fixture?.date || 0) - new Date(b.fixture?.date || 0))
    .slice(0, Number(next) || 30);
}

export function mapApiFootballStatus(apiStatus = {}) {
  const short = apiStatus.short;
  const long = apiStatus.long || 'Scheduled';

  if (['TBD', 'NS'].includes(short)) return 'scheduled';
  if (['PST', 'CANC', 'ABD', 'SUSP', 'INT'].includes(short)) return 'cancelled';
  if (['FT', 'AET', 'PEN'].includes(short)) return 'completed';

  return long.toLowerCase().includes('finished') ? 'completed' : 'scheduled';
}

export function normalizeFixtureToMatch(fixtureItem) {
  const fixture = fixtureItem.fixture || {};
  const league = fixtureItem.league || {};
  const teams = fixtureItem.teams || {};
  const venue = fixture.venue || {};
  const homeTeam = teams.home?.name || 'Home team';
  const awayTeam = teams.away?.name || 'Away team';
  const homeLogo = teams.home?.logo || '';
  const awayLogo = teams.away?.logo || '';
  const startsAt = fixture.date ? new Date(fixture.date) : null;
  const ligaAliases = (process.env.LIGA_TEAM_ALIASES || 'LDU Quito,Liga de Quito,LDU de Quito,Liga Deportiva Universitaria')
    .split(',')
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
  const homeIsLiga = ligaAliases.some((alias) => homeTeam.toLowerCase().includes(alias));
  const awayIsLiga = ligaAliases.some((alias) => awayTeam.toLowerCase().includes(alias));
  const opponent = homeIsLiga && !awayIsLiga ? awayTeam : awayIsLiga && !homeIsLiga ? homeTeam : `${homeTeam} / ${awayTeam}`;

  return {
    externalId: String(fixture.id),
    source: 'api-football',
    title: `${homeTeam} vs ${awayTeam}`,
    homeTeam,
    awayTeam,
    homeLogo,
    awayLogo,
    opponent,
    competition: league.name || '',
    leagueCountry: league.country || '',
    season: league.season ? String(league.season) : '',
    round: league.round || '',
    stadium: venue.name || 'TBD',
    city: venue.city || '',
    matchDate: startsAt,
    status: mapApiFootballStatus(fixture.status),
    apiStatus: fixture.status?.long || '',
    notes: `Imported from API-Football fixture ${fixture.id}. Verify kickoff time before match day.`
  };
}
