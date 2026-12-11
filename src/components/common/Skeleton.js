import React from 'react';

export const TableSkeleton = ({ rows = 5 }) => (
  <div style={{ padding: 20 }}>
    {Array(rows).fill(0).map((_, i) => (
      <div key={i} style={{
        display: 'flex',
        gap: 16,
        marginBottom: 16,
        alignItems: 'center'
      }}>
        {Array(5).fill(0).map((_, j) => (
          <div key={j} style={{
            flex: 1,
            height: 20,
            borderRadius: 6,
            background: 'var(--bg-secondary, #e2e8f0)',
            animation: 'pulse 1.5s infinite'
          }}/>
        ))}
      </div>
    ))}
  </div>
);

export const CardSkeleton = () => (
  <div className="card" style={{
    animation: 'pulse 1.5s infinite',
    padding: '24px',
    background: 'var(--bg-card, #ffffff)',
    borderRadius: '16px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.05)'
  }}>
    <div style={{
      width: 44, height: 44,
      borderRadius: 12,
      background: 'var(--bg-secondary, #e2e8f0)',
      marginBottom: 16
    }}/>
    <div style={{
      width: '60%', height: 28,
      borderRadius: 6,
      background: 'var(--bg-secondary, #e2e8f0)',
      marginBottom: 8
    }}/>
    <div style={{
      width: '40%', height: 16,
      borderRadius: 6,
      background: 'var(--bg-secondary, #e2e8f0)'
    }}/>
  </div>
);
