import React, { useState, useEffect } from 'react';

const TYPES = ['Machine', 'Vessel', 'Tank', 'Mixer'];
const STATUSES = ['Active', 'Inactive', 'Under Maintenance'];

export default function EquipmentForm({ initialValue, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    name: '',
    type: TYPES[0],
    status: STATUSES[0],
    lastCleanedDate: ''
  });
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    if (initialValue) setForm(initialValue);
  }, [initialValue]);

  function validate(values) {
    const errs = [];
    if (!values.name.trim()) errs.push('Name is required');
    if (!TYPES.includes(values.type)) errs.push('Invalid type');
    if (!STATUSES.includes(values.status)) errs.push('Invalid status');
    if (!values.lastCleanedDate || isNaN(Date.parse(values.lastCleanedDate))) errs.push('Valid date required');
    return errs;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (errs.length) return;
    onSubmit(form);
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>{initialValue ? 'Edit Equipment' : 'Add Equipment'}</h2>
      {errors.length > 0 && (
        <div className="error-box">
          {errors.map((msg, i) => (
            <div key={i}>{msg}</div>
          ))}
        </div>
      )}
      <div className="grid">
        <label>
          <span>Name</span>
          <input name="name" value={form.name} onChange={handleChange} placeholder="e.g., Mixer X-10" />
        </label>
        <label>
          <span>Type</span>
          <select name="type" value={form.type} onChange={handleChange}>
            {TYPES.map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Status</span>
          <select name="status" value={form.status} onChange={handleChange}>
            {STATUSES.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Last Cleaned Date</span>
          <input type="date" name="lastCleanedDate" value={form.lastCleanedDate} onChange={handleChange} />
        </label>
      </div>
      <div className="actions">
        <button type="submit" className="primary">{initialValue ? 'Save' : 'Add'}</button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}