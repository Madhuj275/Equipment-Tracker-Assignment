import React from 'react';

export default function EquipmentTable({ items, sortBy, sortDir, onSort, onEdit, onDelete }) {
  function header(label, key) {
    const active = sortBy === key;
    return (
      <th onClick={() => onSort(key)} className={active ? 'sorted ' + sortDir : ''}>
        {label}
        {active && <span className="sort-indicator">{sortDir === 'asc' ? '▲' : '▼'}</span>}
      </th>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="equipment-table">
        <thead>
          <tr>
            {header('Name', 'name')}
            {header('Type', 'type')}
            {header('Status', 'status')}
            {header('Last Cleaned', 'lastCleanedDate')}
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr>
              <td colSpan={5} className="empty">No equipment found</td>
            </tr>
          ) : (
            items.map(item => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{item.type}</td>
                <td>{item.status}</td>
                <td>{new Date(item.lastCleanedDate).toLocaleDateString()}</td>
                <td className="row-actions">
                  <button onClick={() => onEdit(item)}>Edit</button>
                  <button className="danger" onClick={() => onDelete(item.id)}>Delete</button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}