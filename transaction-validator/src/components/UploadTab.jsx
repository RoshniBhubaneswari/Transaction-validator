import React, { useRef, useState } from 'react';

export default function UploadTab({ config, setConfig, onFileLoaded, onLoadSample }) {
  const fileInputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  function readFile(file) {
    const reader = new FileReader();
    reader.onload = (e) => onFileLoaded(e.target.result);
    reader.readAsText(file);
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) readFile(file);
  }

  return (
    <div>
      <div
        className={`upload-zone ${dragOver ? 'dragover' : ''}`}
        onClick={() => fileInputRef.current.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
      >
        <div className="icon">📄</div>
        <p>Drop your CSV file here or click to browse</p>
        <span>Supports transaction CSVs with order, product, and payment data</span>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        style={{ display: 'none' }}
        onChange={(e) => {
          const file = e.target.files[0];
          if (file) readFile(file);
        }}
      />

      <div style={{ marginTop: '1.5rem' }}>
        <div className="card">
          <div className="card-title">Validation rules</div>
          <div className="config-row">
            <label>India phone digits</label>
            <input
              type="number"
              value={config.indiaDigits}
              style={{ width: 70 }}
              onChange={(e) => setConfig({ ...config, indiaDigits: parseInt(e.target.value) || 10 })}
            />
          </div>
          <div className="config-row">
            <label>Singapore phone digits</label>
            <input
              type="number"
              value={config.sgDigits}
              style={{ width: 70 }}
              onChange={(e) => setConfig({ ...config, sgDigits: parseInt(e.target.value) || 8 })}
            />
          </div>
          <div className="config-row">
            <label>Date format</label>
            <select
              value={config.dateFormat}
              onChange={(e) => setConfig({ ...config, dateFormat: e.target.value })}
            >
              <option value="DD-MM-YYYY">DD-MM-YYYY</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              <option value="DD/MM/YYYY">DD/MM/YYYY</option>
            </select>
          </div>
          <div className="config-row">
            <label>Chunk size (rows)</label>
            <input
              type="number"
              value={config.chunkSize}
              style={{ width: 90 }}
              onChange={(e) => setConfig({ ...config, chunkSize: parseInt(e.target.value) || 1000 })}
            />
          </div>
        </div>
        <button className="btn" onClick={onLoadSample}>
          Load sample data
        </button>
      </div>
    </div>
  );
}
