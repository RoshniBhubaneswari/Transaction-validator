import React, { useState, useRef } from 'react';
import {
  STANDARD_FIELDS,
  parseCSV,
  validateAllRows,
  chunkRows,
  rowsToCSV,
  downloadCSV,
  SAMPLE_CSV,
} from './validation.js';
import { aiMapColumns, aiSummaryReport, aiFixSuggestions } from './ai.js';
import UploadTab from './components/UploadTab.jsx';
import MapperTab from './components/MapperTab.jsx';
import ResultsTab from './components/ResultsTab.jsx';
import InsightsTab from './components/InsightsTab.jsx';
import ChunksTab from './components/ChunksTab.jsx';

const TABS = [
  { id: 'upload', label: 'Upload', icon: '⬆' },
  { id: 'mapper', label: 'Column mapper', icon: '⇄' },
  { id: 'results', label: 'Results', icon: '✓' },
  { id: 'insights', label: 'AI insights', icon: '✦' },
  { id: 'chunks', label: 'Export', icon: '⊞' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('upload');
  const [headers, setHeaders] = useState([]);
  const [rawRows, setRawRows] = useState([]);
  const [columnMapping, setColumnMapping] = useState({});
  const [validatedRows, setValidatedRows] = useState([]);
  const [config, setConfig] = useState({
    indiaDigits: 10,
    sgDigits: 8,
    dateFormat: 'DD-MM-YYYY',
    chunkSize: 1000,
  });

  const [mapperLoading, setMapperLoading] = useState(false);
  const [mapperStatus, setMapperStatus] = useState('idle'); // idle | loading | done | fallback
  const [insightText, setInsightText] = useState('');
  const [insightStatus, setInsightStatus] = useState('idle');
  const [fixText, setFixText] = useState('');
  const [fixStatus, setFixStatus] = useState('idle');

  function handleFileLoaded(text) {
    const { headers: h, rows } = parseCSV(text);
    setHeaders(h);
    setRawRows(rows);
    setActiveTab('mapper');
    runAIMapper(h, rows);
  }

  async function runAIMapper(h, rows) {
    setMapperStatus('loading');
    try {
      const mapping = await aiMapColumns(h, rows, STANDARD_FIELDS);
      setColumnMapping(mapping);
      setMapperStatus('done');
    } catch (err) {
      const fallback = {};
      h.forEach((header) => {
        fallback[header] = header.toLowerCase().replace(/\s+/g, '_');
      });
      setColumnMapping(fallback);
      setMapperStatus('fallback');
    }
  }

  function runValidation() {
    const results = validateAllRows(rawRows, columnMapping, headers, config);
    setValidatedRows(results);
    setActiveTab('results');
    generateAIInsights(results);
  }

  async function generateAIInsights(results) {
    const total = results.length;
    const valid = results.filter((r) => r._valid).length;
    const errorCounts = {};
    results.filter((r) => !r._valid).forEach((r) => {
      r._errors.forEach((e) => {
        errorCounts[e] = (errorCounts[e] || 0) + 1;
      });
    });
    const topErrors = Object.entries(errorCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const columns = Object.keys(results[0] || {}).filter((k) => !k.startsWith('_'));

    setInsightStatus('loading');
    try {
      const summary = await aiSummaryReport({
        total,
        valid,
        invalid: total - valid,
        qualityScore: Math.round((valid / total) * 100),
        topErrors,
        columns,
      });
      setInsightText(summary);
      setInsightStatus('done');
    } catch (err) {
      setInsightStatus('fallback');
    }

    setFixStatus('loading');
    try {
      const fixes = await aiFixSuggestions(topErrors);
      setFixText(fixes);
      setFixStatus('done');
    } catch (err) {
      setFixStatus('fallback');
    }
  }

  function loadSample() {
    handleFileLoaded(SAMPLE_CSV);
  }

  function handleDownloadCleaned() {
    const validOnly = validatedRows.filter((r) => r._valid);
    const cols = Object.keys(validatedRows[0] || {}).filter((k) => !k.startsWith('_'));
    downloadCSV(rowsToCSV(validOnly, cols), 'validated_clean.csv');
  }

  const chunks = validatedRows.length
    ? chunkRows(validatedRows, config.chunkSize)
    : [];
  const chunkColumns = Object.keys(validatedRows[0] || {}).filter((k) => !k.startsWith('_'));

  function handleDownloadChunk(idx) {
    downloadCSV(rowsToCSV(chunks[idx], chunkColumns), `chunk_${idx + 1}.csv`);
  }

  return (
    <div className="app-shell">
      <div className="app-header">
        <h1>Transaction data validator</h1>
        <p>Upload a CSV to validate, clean, and gain AI-powered insights on your transaction data.</p>
      </div>

      <div className="tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={`tab ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => setActiveTab(t.id)}
          >
            <span>{t.icon}</span> {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'upload' && (
        <UploadTab
          config={config}
          setConfig={setConfig}
          onFileLoaded={handleFileLoaded}
          onLoadSample={loadSample}
        />
      )}

      {activeTab === 'mapper' && (
        <MapperTab
          headers={headers}
          columnMapping={columnMapping}
          setColumnMapping={setColumnMapping}
          standardFields={STANDARD_FIELDS}
          mapperStatus={mapperStatus}
          onValidate={runValidation}
        />
      )}

      {activeTab === 'results' && (
        <ResultsTab
          validatedRows={validatedRows}
          onDownloadCleaned={handleDownloadCleaned}
        />
      )}

      {activeTab === 'insights' && (
        <InsightsTab
          insightText={insightText}
          insightStatus={insightStatus}
          fixText={fixText}
          fixStatus={fixStatus}
        />
      )}

      {activeTab === 'chunks' && (
        <ChunksTab
          chunks={chunks}
          onDownloadChunk={handleDownloadChunk}
        />
      )}
    </div>
  );
}
