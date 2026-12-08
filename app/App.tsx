import React from 'react';

const decisions = [
  ['State space', 'Seven states: 0–6'],
  ['Time resolution', 'Daily'],
  ['Primary aggregation', 'Maximum recorded stage per day'],
  ['Missing dates', 'Strict consecutive-day continuity'],
  ['Validation', 'Chronological split; locked test set'],
];

export default function App() {
  return (
    <main
      style={{
        background: '#101b2b',
        color: '#edf3f8',
        fontFamily: 'system-ui, sans-serif',
        minHeight: '100vh',
        padding: '48px 24px',
      }}
    >
      <section style={{maxWidth: 960, margin: '0 auto'}}>
        <p style={{color: '#83d5c8', fontSize: 16, letterSpacing: 3}}>
          PROBABILITY × ENERGY
        </p>
        <h1 style={{fontSize: 48, marginBottom: 8}}>GRIDCAST</h1>
        <p style={{fontSize: 22, lineHeight: 1.5}}>
          Can probability predict South Africa&apos;s next blackout?
        </p>
        <p style={{fontSize: 17, lineHeight: 1.7, color: '#bdc9d5'}}>
          An exploratory research project using a seven-state daily Markov
          chain to study recorded load-shedding stage transitions.
        </p>
        <h2 style={{fontSize: 24, marginTop: 40}}>Research protocol</h2>
        <ul style={{paddingLeft: 24, lineHeight: 2}}>
          {decisions.map(([label, value]) => (
            <li key={label}>
              <strong>{label}:</strong> {value}
            </li>
          ))}
        </ul>
        <p style={{fontSize: 16, color: '#bdc9d5', marginTop: 32}}>
          Data analysis and validation are being implemented. No forecast or
          model performance claim is published in this scaffold.
        </p>
        <p style={{fontSize: 16, color: '#83d5c8'}}>
          Data source: EskomSePush historical CSV export supplied for GRIDCAST.
        </p>
      </section>
    </main>
  );
}
