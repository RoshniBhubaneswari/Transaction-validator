import React from 'react';

export default function ChunksTab({ chunks, onDownloadChunk }) {
  if (!chunks.length) {
    return (
      <div className="empty-state">
        <div className="icon">⊞</div>
        Validate data first to generate downloadable chunks.
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-title">File chunks</div>
      {chunks.map((chunk, i) => (
        <div className="chunk-item" key={i}>
          <div>
            <span style={{ fontWeight: 600 }}>Chunk {i + 1}</span>
            <span style={{ color: '#8A8983', fontSize: 12, marginLeft: 8 }}>
              {chunk.length} rows · {chunk.filter((r) => r._valid).length} valid
            </span>
          </div>
          <button className="btn" onClick={() => onDownloadChunk(i)}>
            ⬇ Download
          </button>
        </div>
      ))}
    </div>
  );
}
