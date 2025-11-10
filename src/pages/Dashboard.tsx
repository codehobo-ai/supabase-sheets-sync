import { useState } from 'react';
import { useTransactions } from '../hooks/useTransactions';
import { TransactionList } from '../components/TransactionList';
import { TransactionFilters as Filters } from '../components/TransactionFilters';
import type { TransactionFilters } from '../types/transaction';

export function Dashboard() {
  const [filters, setFilters] = useState<TransactionFilters>({});
  const { transactions, loading, error } = useTransactions(filters);

  const totalIncome = transactions
    .filter(t => t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter(t => t.amount < 0)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const netBalance = totalIncome - totalExpenses;

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Personal Finance Dashboard</h1>
      </header>

      <div className="summary-cards">
        <div className="card income">
          <h3>Total Income</h3>
          <p className="amount">${totalIncome.toFixed(2)}</p>
        </div>
        <div className="card expenses">
          <h3>Total Expenses</h3>
          <p className="amount">${totalExpenses.toFixed(2)}</p>
        </div>
        <div className="card balance">
          <h3>Net Balance</h3>
          <p className="amount">${netBalance.toFixed(2)}</p>
        </div>
      </div>

      <Filters filters={filters} onFiltersChange={setFilters} />

      {error && (
        <div className="error-message">
          Error loading transactions: {error.message}
        </div>
      )}

      <TransactionList transactions={transactions} loading={loading} />
    </div>
  );
}
