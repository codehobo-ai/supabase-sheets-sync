import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Transaction, TransactionFilters } from '../types/transaction';

export function useTransactions(filters?: TransactionFilters) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchTransactions() {
      try {
        setLoading(true);
        let query = supabase
          .from('transactions')
          .select('*')
          .order('date', { ascending: false });

        if (filters?.startDate) {
          query = query.gte('date', filters.startDate);
        }
        if (filters?.endDate) {
          query = query.lte('date', filters.endDate);
        }
        if (filters?.category) {
          query = query.eq('category', filters.category);
        }
        if (filters?.account) {
          query = query.eq('account', filters.account);
        }
        if (filters?.minAmount !== undefined) {
          query = query.gte('amount', filters.minAmount);
        }
        if (filters?.maxAmount !== undefined) {
          query = query.lte('amount', filters.maxAmount);
        }
        if (filters?.search) {
          query = query.ilike('description', `%${filters.search}%`);
        }

        const { data, error } = await query;

        if (error) throw error;
        setTransactions(data || []);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Unknown error'));
      } finally {
        setLoading(false);
      }
    }

    fetchTransactions();
  }, [
    filters?.startDate,
    filters?.endDate,
    filters?.category,
    filters?.account,
    filters?.minAmount,
    filters?.maxAmount,
    filters?.search,
  ]);

  return { transactions, loading, error, refetch: () => setLoading(true) };
}
