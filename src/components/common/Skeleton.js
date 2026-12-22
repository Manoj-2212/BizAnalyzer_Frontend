import React from 'react';

export const TableSkeleton = ({ rows = 5, cols = 5 }) =>
  Array.from({ length: rows }, (_, row) => (
    <tr key={row}>
      {Array.from({ length: cols }, (_, col) => (
        <td key={col}><div className="skeleton" /></td>
      ))}
    </tr>
  ));
