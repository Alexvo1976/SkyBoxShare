import React, { useState } from 'react';

function statusText(allocation) {
  if (allocation.status === 'owned') return 'Owner using';
  if (allocation.status === 'released') return 'Available';
  if (allocation.status === 'claimed') return 'Claimed';
  return allocation.status;
}

export default function ResourceCard({ allocation, currentUser, onRelease, onClaim, onCancelRelease, onReturn }) {
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const ownerId = allocation.owner?._id || allocation.owner?.id;
  const holderId = allocation.currentHolder?._id || allocation.currentHolder?.id;
  const isOwner = ownerId === currentUser.id;
  const isHolder = holderId === currentUser.id;
  const isAvailable = allocation.status === 'released';
  const isClaimed = allocation.status === 'claimed';
  const typeLabel = allocation.type === 'parking' ? 'Parking' : 'Seat';

  async function run(action) {
    setBusy(true);
    try {
      await action();
      setNote('');
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className={`resource-card ${allocation.type} ${allocation.status}`}>
      <div className="resource-topline">
        <span className="resource-label">{allocation.label}</span>
        <span className="pill">{typeLabel}</span>
      </div>

      <div className="status-row">
        <strong>{statusText(allocation)}</strong>
        <span className={`dot ${allocation.status}`} />
      </div>

      <div className="resource-meta">
        <p><span>Owner:</span> {allocation.owner?.name}</p>
        <p><span>Using:</span> {allocation.currentHolder?.name || 'No one yet'}</p>
        {allocation.releaseNote && <p><span>Note:</span> {allocation.releaseNote}</p>}
      </div>

      {(isOwner || isHolder || isAvailable) && (
        <textarea
          placeholder="Optional note, like: I cannot go, first partner to claim can use it."
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={2}
        />
      )}

      <div className="resource-actions">
        {(isOwner || isHolder) && allocation.status === 'owned' && (
          <button disabled={busy} onClick={() => run(() => onRelease(allocation._id, note))}>
            Release
          </button>
        )}

        {isOwner && allocation.status === 'released' && (
          <button disabled={busy} onClick={() => run(() => onCancelRelease(allocation._id))}>
            Cancel release
          </button>
        )}

        {isAvailable && !isOwner && (
          <button disabled={busy} className="claim-button" onClick={() => run(() => onClaim(allocation._id, note))}>
            Claim
          </button>
        )}

        {isClaimed && isHolder && !isOwner && (
          <button disabled={busy} onClick={() => run(() => onReturn(allocation._id))}>
            Return
          </button>
        )}
      </div>
    </article>
  );
}
