import React, { useState } from 'react';
import { api } from '../services/api.js';

export default function AdminSyncMatches({ onSync }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    teamId: '',
    season: new Date().getFullYear(),
    next: 30,
    createAllocations: true
  });
  const [teamSearch, setTeamSearch] = useState('LDU de Quito');
  const [teams, setTeams] = useState([]);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [searching, setSearching] = useState(false);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleTeamSearch() {
    setSearching(true);
    setError('');
    setTeams([]);

    try {
      const result = await api.searchFootballTeams(teamSearch || 'LDU de Quito');
      setTeams(result.teams || []);
    } catch (err) {
      setError(err.message || 'Could not search teams');
    } finally {
      setSearching(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSyncing(true);
    setError('');
    setSummary(null);

    try {
      const result = await onSync({
        teamId: form.teamId || undefined,
        season: form.season || undefined,
        next: Number(form.next) || 30,
        createAllocations: form.createAllocations
      });
      setSummary(result.summary);
    } catch (err) {
      setError(err.message || 'Could not sync matches');
    } finally {
      setSyncing(false);
    }
  }

  if (!open) {
    return (
      <button className="ghost-button small" onClick={() => setOpen(true)}>
        Sync Liga matches
      </button>
    );
  }

  return (
    <section className="panel admin-panel sync-panel">
      <div className="panel-heading">
        <div>
          <h2>Sync Liga de Quito Matches</h2>
          <p className="muted compact">Imports upcoming fixtures from API-Football into MongoDB and creates the 9 seat + 2 parking allocations.</p>
        </div>
        <button className="ghost-button" onClick={() => setOpen(false)}>Close</button>
      </div>

      <div className="team-search-box">
        <label>
          Find team ID
          <input
            value={teamSearch}
            onChange={(event) => setTeamSearch(event.target.value)}
            placeholder="LDU de Quito"
          />
        </label>
        <button type="button" className="ghost-button" onClick={handleTeamSearch} disabled={searching}>
          {searching ? 'Searching...' : 'Search team'}
        </button>
      </div>

      {teams.length > 0 && (
        <div className="team-results">
          {teams.slice(0, 6).map((item) => (
            <button
              key={item.team.id}
              type="button"
              onClick={() => updateField('teamId', String(item.team.id))}
            >
              {item.team.logo && <img src={item.team.logo} alt="" />}
              <span>
                <strong>{item.team.name}</strong>
                <small>ID {item.team.id} · {item.team.country}</small>
              </span>
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="admin-form">
        <label>
          Team ID
          <input
            value={form.teamId}
            onChange={(event) => updateField('teamId', event.target.value)}
            placeholder="Leave blank to use LIGA_TEAM_ID from server/.env"
          />
        </label>
        <label>
          Season
          <input
            type="number"
            value={form.season}
            onChange={(event) => updateField('season', event.target.value)}
            placeholder="2026"
          />
        </label>
        <label>
          Number of upcoming matches
          <input
            type="number"
            min="1"
            max="50"
            value={form.next}
            onChange={(event) => updateField('next', event.target.value)}
          />
        </label>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={form.createAllocations}
            onChange={(event) => updateField('createAllocations', event.target.checked)}
          />
          Create seat and parking allocations for newly imported matches
        </label>

        {error && <div className="alert error">{error}</div>}
        {summary && (
          <div className="alert success">
            Synced {summary.fixturesFound} fixtures. Created {summary.created}, updated {summary.updated}, skipped {summary.skipped}.
          </div>
        )}

        <button className="primary-button" disabled={syncing}>
          {syncing ? 'Syncing...' : 'Sync from API-Football'}
        </button>
      </form>
    </section>
  );
}
