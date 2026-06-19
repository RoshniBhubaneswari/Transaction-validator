import React, { useState } from 'react';

export default function ResultsTab({ validatedRows, onDownloadCleaned }) {
  const [filter, setFilter] = useState('all');

  if (!validatedRows.length) {
    return (
      <div className="empty-state">
        <div className="icon">✓</div>
        Upload and validate a file to see results here.
      </div>
    );
  }

  const total = validatedRows.length;
  const valid = validatedRows.filter((r) => r._valid).length;
  const invalid = total - valid;
  const pct = Math.round((valid / total) * 100);
  const scoreClass = pct >= 80 ? 'green' : pct >= 50 ? 'amber' : 'red';

  const displayRows =
    filter === 'valid'
      ? validatedRows.filter((r) => r._valid)
      : filter === 'invalid'
      ? validatedRows.filter((r) => !r._valid)
      : validatedRows;

  const cols = Object.keys(validatedRows[0] || {}).filter((k) => !k.startsWith('_'));

  return (
    <div>
      <div className="metrics">
        <div className="metric">
          <div className="metric-label">Total rows</div>
          <div className="metric-value">{total}</div>
        </div>
        <div className="metric">
          <div className="metric-label">Valid</div>
          <div className="metric-value green">{valid}</div>
        </div>
        <div className="metric">
          <div className="metric-label">Invalid</div>
          <div className="metric-value red">{invalid}</div>
        </div>
        <div className="metric">
          <div className="metric-label">Quality score</div>
          <div className={`metric-value ${scoreClass}`}>{pct}%</div>
        </div>
      </div>

      <div className="btn-row">
        <button className="btn" onClick={() => setFilter('all')}>All rows</button>
        <button className="btn" onClick={() => setFilter('invalid')}>Invalid only</button>
        <button className="btn" onClick={() => setFilter('valid')}>Valid only</button>
        <button className="btn" onClick={onDownloadCleaned}>⬇ Download cleaned CSV</button>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Status</th>
                {cols.map((c) => <th key={c}>{c}</th>)}
                <th>Issues</th>
              </tr>
            </thead>
            <tbody>
              {displayRows.slice(0, 200).map((r) => (
                <tr key={r._rowNum}>
                  <td>{r._rowNum}</td>
                  <td><span className={`badge ${r._valid ? 'valid' : 'invalid'}`}>{r._valid ? 'valid' : 'invalid'}</span></td>
                  {cols.map((c) => <td key={c}>{r[c] || ''}</td>)}
                  <td className="error-list">{r._errors.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
