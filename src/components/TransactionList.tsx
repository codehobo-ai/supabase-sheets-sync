import { format } from 'date-fns';
import type { Transaction } from '../types/transaction';

interface TransactionListProps {
  transactions: Transaction[];
  loading: boolean;
}

export function TransactionList({ transactions, loading }: TransactionListProps) {
  if (loading) {
    return <div className="loading">Loading transactions...</div>;
  }

  if (transactions.length === 0) {
    return <div className="empty-state">No transactions found</div>;
  }

  return (
    <div className="transaction-list">
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Description</th>
            <th>Category</th>
            <th>Account</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((transaction) => (
            <tr key={transaction.id}>
              <td>{format(new Date(transaction.date), 'MMM dd, yyyy')}</td>
              <td>{transaction.description}</td>
              <td>{transaction.category || '-'}</td>
              <td>{transaction.account || '-'}</td>
              <td className={transaction.amount >= 0 ? 'income' : 'expense'}>
                ${Math.abs(transaction.amount).toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
