import React, { useEffect, useState, useCallback, useRef } from 'react';
import axios from 'axios';
import TransactionModal from '../components/TransactionModal';

const fmt = (n) => new Intl.NumberFormat('en-US', { style:'currency', currency:'USD' }).format(n || 0);
const ICONS = { 'Food & Dining':'🍽️','Shopping':'🛍️','Transportation':'🚗','Entertainment':'🎬','Healthcare':'🏥','Housing':'🏠','Utilities':'⚡','Education':'📚','Travel':'✈️','Other':'📦' };
const CATEGORIES = ['Food & Dining','Shopping','Transportation','Entertainment','Healthcare','Housing','Utilities','Education','Travel','Other'];

export default function Explorer() {
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination]     = useState({});
  const [page, setPage]   = useState(1);
  const [loading, setLoading] = useState(false);

  // Filters — all preserved in state
  const [search,    setSearch]    = useState('');
  const [searchVal, setSearchVal] = useState('');   // live input
  const [category,  setCategory]  = useState('');
  const [type,      setType]      = useState('all');
  const [dateFrom,  setDateFrom]  = useState('');
  const [dateTo,    setDateTo]    = useState('');
  const [amountMin, setAmountMin] = useState('');
  const [amountMax, setAmountMax] = useState('');
  const [sortBy,    setSortBy]    = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');

  const [editing, setEditing]   = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Infinite scroll
  const [allRows, setAllRows] = useState([]);
  const sentinelRef = useRef(null);
  const observerRef = useRef(null);

  // Debounce search
  const debounceRef = useRef(null);
  const handleSearchInput = (val) => {
    setSearchVal(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => { setSearch(val); setPage(1); setAllRows([]); }, 400);
  };

  const resetPageFilters = () => { setPage(1); setAllRows([]); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await axios.get('/api/transactions', {
        params: { page, limit:15, search, category, type, dateFrom, dateTo, amountMin, amountMax, sortBy, sortOrder }
      });
      const rows = r.data.transactions;
      setAllRows(prev => page === 1 ? rows : [...prev, ...rows]);
      setPagination(r.data.pagination);
      setTransactions(rows);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, search, category, type, dateFrom, dateTo, amountMin, amountMax, sortBy, sortOrder]);

  useEffect(() => { load(); }, [load]);

  // Intersection Observer for infinite scroll
  useEffect(() => {
    observerRef.current?.disconnect();
    observerRef.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && pagination.hasNext && !loading) {
        setPage(p => p + 1);
      }
    }, { threshold: 0.1 });
    if (sentinelRef.current) observerRef.current.observe(sentinelRef.current);
    return () => observerRef.current?.disconnect();
  }, [pagination.hasNext, loading]);

  const clearFilters = () => {
    setSearchVal(''); setSearch(''); setCategory(''); setType('all');
    setDateFrom(''); setDateTo(''); setAmountMin(''); setAmountMax('');
    setSortBy('date'); setSortOrder('desc'); setPage(1); setAllRows([]);
  };

  const hasFilters = search || category || type !== 'all' || dateFrom || dateTo || amountMin || amountMax;

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    await axios.delete(`/api/transactions/${id}`);
    setAllRows(r => r.filter(t => t._id !== id));
    setPagination(p => ({ ...p, total: p.total - 1 }));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title" style={{ marginBottom:0 }}>Explorer</h1>
          <p className="text-muted text-sm">Search and filter your full transaction history</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setShowModal(true); }}>
          + Add Transaction
        </button>
      </div>

      {/* Search + Filters */}
      <div className="card mb-4">
        {/* Search bar */}
        <div style={{ position:'relative', marginBottom:'.875rem' }}>
          <span style={{ position:'absolute', left:'.875rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-2)' }}>🔍</span>
          <input className="form-control" placeholder="Search by title or notes..."
            style={{ paddingLeft:'2.25rem' }}
            value={searchVal} onChange={e => handleSearchInput(e.target.value)} />
        </div>

        {/* Filter row */}
        <div style={{ display:'flex', flexWrap:'wrap', gap:'.625rem', alignItems:'flex-end' }}>
          <div>
            <div className="form-label">Category</div>
            <select className="filter-input" value={category} onChange={e => { setCategory(e.target.value); resetPageFilters(); }}>
              <option value="">All Categories</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <div className="form-label">Type</div>
            <select className="filter-input" value={type} onChange={e => { setType(e.target.value); resetPageFilters(); }}>
              <option value="all">All</option>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>
          <div>
            <div className="form-label">From</div>
            <input type="date" className="filter-input" value={dateFrom} onChange={e => { setDateFrom(e.target.value); resetPageFilters(); }} />
          </div>
          <div>
            <div className="form-label">To</div>
            <input type="date" className="filter-input" value={dateTo} onChange={e => { setDateTo(e.target.value); resetPageFilters(); }} />
          </div>
          <div>
            <div className="form-label">Min $</div>
            <input type="number" className="filter-input" style={{ width:80 }} placeholder="0" value={amountMin} onChange={e => { setAmountMin(e.target.value); resetPageFilters(); }} />
          </div>
          <div>
            <div className="form-label">Max $</div>
            <input type="number" className="filter-input" style={{ width:80 }} placeholder="∞" value={amountMax} onChange={e => { setAmountMax(e.target.value); resetPageFilters(); }} />
          </div>
          <div>
            <div className="form-label">Sort</div>
            <select className="filter-input" value={`${sortBy}-${sortOrder}`}
              onChange={e => { const [sb,so] = e.target.value.split('-'); setSortBy(sb); setSortOrder(so); resetPageFilters(); }}>
              <option value="date-desc">Newest</option>
              <option value="date-asc">Oldest</option>
              <option value="amount-desc">Highest</option>
              <option value="amount-asc">Lowest</option>
            </select>
          </div>
          {hasFilters && (
            <button className="btn btn-ghost btn-sm" onClick={clearFilters} style={{ alignSelf:'flex-end' }}>
              ✕ Clear
            </button>
          )}
        </div>
      </div>

      {/* Result count */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-muted">
          {loading && page === 1 ? 'Searching…' : <><strong style={{ color:'var(--text)' }}>{pagination.total || 0}</strong> results{hasFilters ? ' (filtered)' : ''}</>}
        </span>
        <span className="text-sm text-muted">Showing {allRows.length} of {pagination.total || 0}</span>
      </div>

      {/* Transaction List */}
      <div className="card" style={{ padding:0, overflow:'hidden' }}>
        {loading && page === 1 ? (
          <div style={{ display:'flex', justifyContent:'center', padding:'3rem' }}><span className="spinner" /></div>
        ) : allRows.length === 0 ? (
          <div className="empty-state">
            <h4>No results found</h4>
            <p>{hasFilters ? 'Try adjusting your filters' : 'Add a transaction to get started'}</p>
            {hasFilters && <button className="btn btn-ghost btn-sm mt-2" onClick={clearFilters}>Clear filters</button>}
          </div>
        ) : (
          <div className="txn-list">
            {allRows.map(t => (
              <div key={t._id} className="txn-row">
                <div className="txn-icon" style={{ background: t.type==='expense'?'#fee2e2':'#dcfce7' }}>
                  {ICONS[t.category] || '📦'}
                </div>
                <div className="txn-body">
                  <div className="txn-title">{t.title}</div>
                  <div className="txn-sub">{t.category} · {new Date(t.date).toLocaleDateString()}{t.notes ? ` · ${t.notes.slice(0,40)}` : ''}</div>
                </div>
                <span className={`badge badge-${t.type}`}>{t.type}</span>
                <div className={`txn-amount ${t.type}`}>{t.type==='expense'?'−':'+'}{fmt(t.amount)}</div>
                <div className="txn-actions">
                  <button className="btn btn-ghost btn-sm" onClick={() => { setEditing(t); setShowModal(true); }}>✏</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(t._id)}>🗑</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Infinite scroll sentinel */}
        <div ref={sentinelRef} style={{ height:40, display:'flex', alignItems:'center', justifyContent:'center' }}>
          {loading && page > 1 && <span className="spinner" />}
          {!pagination.hasNext && allRows.length > 0 && (
            <span className="text-sm text-muted">All {allRows.length} results loaded</span>
          )}
        </div>
      </div>

      {showModal && (
        <TransactionModal
          transaction={editing}
          onClose={() => { setShowModal(false); setEditing(null); }}
          onSaved={() => {
            setShowModal(false); setEditing(null);
            setPage(1); setAllRows([]);
          }}
        />
      )}
    </div>
  );
}
