import React, { useState } from 'react';

export default function AdminCreateMatch({ onCreate }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    opponent: '',
    competition: 'League Match',
    stadium: 'Sky Box Stadium',
    city: '',
    matchDate: '',
    kickoffTimeTbd: false,
    notes: '',
    createAllocations: true
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onCreate({
        ...form,
        matchDate: new Date(form.matchDate).toISOString()
      });
      setForm({
        title: '',
        opponent: '',
        competition: 'League Match',
        stadium: 'Sky Box Stadium',
        city: '',
        matchDate: '',
        kickoffTimeTbd: false,
        notes: '',
        createAllocations: true
      });
      setOpen(false);
    } catch (err) {
      setError(err.message || 'Could not create match');
    } finally {
      setSaving(false);
    }
  }

  if (!open) {
    return (
      <button className="primary-button small" onClick={() => setOpen(true)}>
        + Add match
      </button>
    );
  }

  return (
    <section className="panel admin-panel">
      <div className="panel-heading">
        <h2>Create Match</h2>
        <button className="ghost-button" onClick={() => setOpen(false)}>Close</button>
      </div>
      <form onSubmit={handleSubmit} className="admin-form">
        <label>
          Title
          <input value={form.title} onChange={(event) => updateField('title', event.target.value)} required />
        </label>
        <label>
          Opponent
          <input value={form.opponent} onChange={(event) => updateField('opponent', event.target.value)} />
        </label>
        <label>
          Competition
          <input value={form.competition} onChange={(event) => updateField('competition', event.target.value)} />
        </label>
        <label>
          Stadium
          <input value={form.stadium} onChange={(event) => updateField('stadium', event.target.value)} />
        </label>
        <label>
          City
          <input value={form.city} onChange={(event) => updateField('city', event.target.value)} />
        </label>
        <label>
          Match date and time
          <input type="datetime-local" value={form.matchDate} onChange={(event) => updateField('matchDate', event.target.value)} required />
        </label>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={form.kickoffTimeTbd}
            onChange={(event) => updateField('kickoffTimeTbd', event.target.checked)}
          />
          Kickoff time is TBD
        </label>
        <label>
          Notes
          <textarea value={form.notes} onChange={(event) => updateField('notes', event.target.value)} rows={2} />
        </label>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={form.createAllocations}
            onChange={(event) => updateField('createAllocations', event.target.checked)}
          />
          Create 9 seat + 2 parking allocations automatically
        </label>
        {error && <div className="alert error">{error}</div>}
        <button className="primary-button" disabled={saving}>
          {saving ? 'Creating...' : 'Create match'}
        </button>
      </form>
    </section>
  );
}
