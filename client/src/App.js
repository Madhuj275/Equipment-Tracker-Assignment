import React, { useEffect, useMemo, useState } from 'react';
import './App.css';
import EquipmentForm from './components/EquipmentForm';
import EquipmentTable from './components/EquipmentTable';

const TYPES = ['Machine', 'Vessel', 'Tank', 'Mixer'];
const STATUSES = ['Active', 'Inactive', 'Under Maintenance'];

function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/equipment');
      const data = await res.json();
      setItems(data);
    } catch (e) {
      setError('Failed to load equipment');
    } finally {
      setLoading(false);
    }
  }

  function applySort(list) {
    const sorted = [...list].sort((a, b) => {
      const av = a[sortBy];
      const bv = b[sortBy];
      let cmp = 0;
      if (sortBy === 'lastCleanedDate') {
        cmp = new Date(av) - new Date(bv);
      } else {
        cmp = String(av).localeCompare(String(bv));
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return sorted;
  }

  const filtered = useMemo(() => {
    let list = items;
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(i => i.name.toLowerCase().includes(q));
    }
    if (typeFilter !== 'All') {
      list = list.filter(i => i.type === typeFilter);
    }
    if (statusFilter !== 'All') {
      list = list.filter(i => i.status === statusFilter);
    }
    return applySort(list);
  }, [items, search, typeFilter, statusFilter, sortBy, sortDir]);

  function handleSort(key) {
    if (sortBy === key) {
      setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortDir('asc');
    }
  }

  async function addItem(values) {
    try {
      const res = await fetch('/api/equipment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values)
      });
      if (!res.ok) throw new Error('Add failed');
      const created = await res.json();
      setItems(prev => [...prev, created]);
      setEditing(null);
    } catch {
      setError('Failed to add equipment');
    }
  }

  async function updateItem(values) {
    try {
      const res = await fetch(`/api/equipment/${editing.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values)
      });
      if (!res.ok) throw new Error('Update failed');
      const updated = await res.json();
      setItems(prev => prev.map(i => (i.id === updated.id ? updated : i)));
      setEditing(null);
    } catch {
      setError('Failed to update equipment');
    }
  }

  async function deleteItem(id) {
    if (!window.confirm('Delete this equipment?')) return;
    try {
      const res = await fetch(`/api/equipment/${id}`, { method: 'DELETE' });
      if (!res.ok && res.status !== 204) throw new Error('Delete failed');
      setItems(prev => prev.filter(i => i.id !== id));
    } catch {
      setError('Failed to delete equipment');
    }
  }

  return (
    <div className="container">
      <h1>Equipment Tracker</h1>

      <div className="toolbar">
        <input
          placeholder="Search by name"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
          <option>All</option>
          {TYPES.map(t => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option>All</option>
          {STATUSES.map(s => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <button className="primary" onClick={() => setEditing({ name: '', type: TYPES[0], status: STATUSES[0], lastCleanedDate: '' })}>
          Add Equipment
        </button>
      </div>

      {error && <div className="error-box">{error}</div>}
      {loading ? <div>Loading...</div> : (
        <EquipmentTable
          items={filtered}
          sortBy={sortBy}
          sortDir={sortDir}
          onSort={handleSort}
          onEdit={item => setEditing(item)}
          onDelete={deleteItem}
        />
      )}

      {editing && (
        <EquipmentForm
          initialValue={editing}
          onCancel={() => setEditing(null)}
          onSubmit={editing.id ? updateItem : addItem}
        />
      )}
    </div>
  );
}

export default App;
