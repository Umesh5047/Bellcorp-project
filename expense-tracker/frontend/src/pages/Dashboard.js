import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

const fmt = (n) => new Intl.NumberFormat('en-US', { style:'currency', currency:'USD' }).format(n || 0);
const ICONS = { 'Food & Dining':'🍽️','Shopping':'🛍️','Transportation':'🚗','Entertainment':'🎬','Healthcare':'🏥','Housing':'🏠','Utilities':'⚡','Education':'📚','Travel':'✈️','Other':'📦' };

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/transactions/stats')
      .then(r => setStats(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display:'flex', justifyContent:'center', padding:'3rem' }}><span className="spinner" /></div>;

  const maxCat = Math.max(...(stats?.categoryBreakdown?.map(c => c.total) || [1]));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 style={{ fontSize:'1.5rem', fontWeight:700 }}>Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="text-muted text-sm">Here's your financial overview</p>
        </div>
        <Link to="/transactions" className="btn btn-primary">+ Add Transaction</Link>
      </div>

      {/* Summary */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Income</div>
          <div className="stat-value income">{fmt(stats?.income)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Expenses</div>
          <div className="stat-value expense">{fmt(stats?.expense)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Balance</div>
          <div className="stat-value" style={{ color: (stats?.balance || 0) >= 0 ? 'var(--green)' : 'var(--red)' }}>
            {fmt(stats?.balance)}
          </div>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
        {/* Category breakdown */}
        <div className="card">
          <h3 style={{ fontWeight:700, marginBottom:'1rem' }}>Expenses by Category</h3>
          {stats?.categoryBreakdown?.length > 0 ? (
            stats.categoryBreakdown.map(c => (
              <div key={c._id} className="cat-row">
                <div className="cat-label">{ICONS[c._id] || '📦'} {c._id}</div>
                <div className="cat-bar-wrap">
                  <div className="cat-bar" style={{ width: `${(c.total / maxCat) * 100}%` }} />
                </div>
                <div className="cat-amount">{fmt(c.total)}</div>
              </div>
            ))
          ) : (
            <p className="text-muted text-sm">No expenses yet</p>
          )}
        </div>

        {/* Recent transactions */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 style={{ fontWeight:700 }}>Recent Transactions</h3>
            <Link to="/transactions" className="text-sm" style={{ color:'var(--green)', fontWeight:600 }}>View all →</Link>
          </div>
          {stats?.recent?.length > 0 ? (
            <div className="txn-list">
              {stats.recent.map(t => (
                <div key={t._id} className="txn-row">
                  <div className="txn-icon" style={{ background: t.type==='expense' ? '#fee2e2' : '#dcfce7' }}>
                    {ICONS[t.category] || '📦'}
                  </div>
                  <div className="txn-body">
                    <div className="txn-title">{t.title}</div>
                    <div className="txn-sub">{t.category} · {new Date(t.date).toLocaleDateString()}</div>
                  </div>
                  <div className={`txn-amount ${t.type}`}>
                    {t.type === 'expense' ? '−' : '+'}{fmt(t.amount)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state" style={{ padding:'1.5rem' }}>
              <h4>No transactions yet</h4>
              <p>Add your first one!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
