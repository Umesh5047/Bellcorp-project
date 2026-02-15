import React, { useState } from 'react';
import axios from 'axios';
import TransactionModal from '../components/TransactionModal';

const CATEGORIES = ['Food & Dining','Shopping','Transportation','Entertainment','Healthcare','Housing','Utilities','Education','Travel','Other'];

export default function Transactions() {
  const [editing, setEditing]   = useState(null);
  const [showModal, setShowModal] = useState(false);

  const handleSaved = () => {
    setShowModal(false);
    setEditing(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title" style={{ marginBottom:0 }}>Transactions</h1>
          <p className="text-muted text-sm">Manage your transactions</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setShowModal(true); }}>
          + Add Transaction
        </button>
      </div>

      <div className="card">
        <p className="text-muted text-sm">Use the Explorer tab to search and view all transactions with advanced filters.</p>
      </div>

      {showModal && (
        <TransactionModal
          transaction={editing}
          onClose={() => { setShowModal(false); setEditing(null); }}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
