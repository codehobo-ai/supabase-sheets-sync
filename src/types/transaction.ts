export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: string | null;
  account: string | null;
  created_at: string;
  updated_at: string;
}

export interface TransactionFilters {
  startDate?: string;
  endDate?: string;
  category?: string;
  account?: string;
  minAmount?: number;
  maxAmount?: number;
  search?: string;
}
