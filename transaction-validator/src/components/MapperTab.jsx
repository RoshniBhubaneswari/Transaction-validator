import React from 'react';

const statusBadge = {
  loading: <span className="spinner" />,
  done: <span className="badge valid">Done</span>,
  fallback: <span className="badge warning">Fallback</span>,
  idle: null,
};

export default function MapperTab({
  headers,
  columnMapping,
  setColumnMapping,
  standardFields,
  mapperStatus,
  onValidate,
}) {
  function updateMapping(header, value) {
    setColumnMapping({ ...columnMapping, [header]: value });
  }

  return (
    <div>
      <div className="ai-box">
        <div className="ai-label">✦ AI column mapper {statusBadge[mapperStatus]}</div>
        <div className="ai-content">
          {mapperStatus === 'loading' && 'Analyzing your column structure...'}
          {mapperStatus === 'done' && 'Columns mapped successfully. Review and adjust below if needed.'}
          {mapperStatus === 'fallback' && 'Used a fallback mapping since the AI request failed. Please review below.'}
          {mapperStatus === 'idle' && 'AI will auto-detect and map your CSV columns to standard fields.'}
        </div>
      </div>

      <div className="card">
        <div className="card-title">Column mapping</div>
        {headers.map((h) => (
          <div className="mapper-row" key={h}>
            <div className="mapper-col">{h}</div>
            <div className="mapper-arrow">→</div>
            <select value={columnMapping[h] || 'unknown'} onChange={(e) => updateMapping(h, e.target.value)}>
              <option value="unknown">— skip —</option>
              {standardFields.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <div className="btn-row">
        <button className="btn primary" onClick={onValidate}>
          Validate with this mapping
        </button>
      </div>
    </div>
  );
}
