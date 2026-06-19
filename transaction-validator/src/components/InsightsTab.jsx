import React from 'react';

const statusBadge = {
  loading: <span className="spinner" />,
  done: <span className="badge valid">Done</span>,
  fallback: <span className="badge warning">Basic</span>,
  idle: null,
};

export default function InsightsTab({ insightText, insightStatus, fixText, fixStatus }) {
  return (
    <div>
      <div className="ai-box">
        <div className="ai-label">📊 AI summary report {statusBadge[insightStatus]}</div>
        <div className="ai-content">
          {insightText ||
            'Validate your data first, then get a plain-English summary of data quality issues, patterns, and recommendations.'}
        </div>
      </div>

      {fixStatus !== 'idle' && (
        <div className="ai-box">
          <div className="ai-label">💡 AI fix suggestions {statusBadge[fixStatus]}</div>
          <div className="ai-content">{fixText || 'Generating fix suggestions...'}</div>
        </div>
      )}
    </div>
  );
}
