import React, { useState, useEffect } from 'react';
import axios from 'axios';

const CATEGORIES = [
  'Food & Dining','Shopping','Transportation','Entertainment',
  'Healthcare','Housing','Utilities','Education','Travel','Other'
];

const today = () => new Date().toISOString().split('T')[0];

export default function TransactionModal({ transaction, onClose, onSaved }) {
  const editing = !!transaction;
  const [form, setForm]   = useState({ title:'', amount:'', type:'expense', category:'Food & Dining', date: today(), notes:'' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (transaction) {
      setForm({
        title:    transaction.title,
        amount:   transaction.amount,
        type:     transaction.type,
        category: transaction.category,
        date:     transaction.date?.split('T')[0] || today(),
        notes:    transaction.notes || ''
      });
    }
  }, [transaction]);

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError('Title is required');
    if (!form.amount || Number(form.amount) <= 0) return setError('Enter a valid amount');
    setSaving(true);
    setError('');
    try {
      if (editing) {
        await axios.put(`/api/transactions/${transaction._id}`, form);
      } else {
        await axios.post('/api/transactions', form);
      }
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3>{editing ? 'Edit Transaction' : 'New Transaction'}</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* Type toggle */}
            <div className="form-group">
              <label className="form-label">Type</label>
              <div style={{ display:'flex', gap:'.5rem' }}>
                {['expense','income'].map(t => (
                  <button key={t} type="button"
                    onClick={() => setForm(f => ({ ...f, type: t }))}
                    style={{
                      flex:1, padding:'.5rem', borderRadius:'8px', border: '2px solid',
                      fontWeight:600, fontSize:'.875rem', cursor:'pointer',
                      borderColor: form.type === t ? (t==='expense'?'#dc2626':'#16a34a') : '#e5e7eb',
                      background:  form.type === t ? (t==='expense'?'#fee2e2':'#dcfce7') : '#fff',
                      color:       form.type === t ? (t==='expense'?'#dc2626':'#16a34a') : '#6b7280'
                    }}>
                    {t === 'expense' ? '↓ Expense' : '↑ Income'}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Title *</label>
              <input className="form-control" placeholder="e.g. Grocery shopping" value={form.title} onChange={set('title')} />
            </div>

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
              <div className="form-group">
                <label className="form-label">Amount *</label>
                <input className="form-control" type="number" min="0.01" step="0.01" placeholder="0.00" value={form.amount} onChange={set('amount')} />
              </div>
              <div className="form-group">
                <label className="form-label">Date *</label>
                <input className="form-control" type="date" value={form.date} onChange={set('date')} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Category *</label>
              <select className="form-control" value={form.category} onChange={set('category')}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom:0 }}>
              <label className="form-label">Notes (optional)</label>
              <textarea className="form-control" rows={2} placeholder="Any extra details..." value={form.notes} onChange={set('notes')} style={{ resize:'vertical' }} />
            </div>

            {error && <p className="form-error mt-2">{error}</p>}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <><span className="spinner" style={{ width:14, height:14 }} /> Saving…</> : (editing ? 'Update' : 'Add Transaction')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
