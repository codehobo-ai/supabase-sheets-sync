import type { TransactionFilters } from '../types/transaction';

interface TransactionFiltersProps {
  filters: TransactionFilters;
  onFiltersChange: (filters: TransactionFilters) => void;
}

export function TransactionFilters({ filters, onFiltersChange }: TransactionFiltersProps) {
  const handleChange = (key: keyof TransactionFilters, value: string | number) => {
    onFiltersChange({ ...filters, [key]: value || undefined });
  };

  const clearFilters = () => {
    onFiltersChange({});
  };

  return (
    <div className="filters">
      <h3>Filters</h3>
      <div className="filter-grid">
        <div className="filter-group">
          <label htmlFor="search">Search</label>
          <input
            type="text"
            id="search"
            placeholder="Search descriptions..."
            value={filters.search || ''}
            onChange={(e) => handleChange('search', e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="startDate">Start Date</label>
          <input
            type="date"
            id="startDate"
            value={filters.startDate || ''}
            onChange={(e) => handleChange('startDate', e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="endDate">End Date</label>
          <input
            type="date"
            id="endDate"
            value={filters.endDate || ''}
            onChange={(e) => handleChange('endDate', e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="category">Category</label>
          <input
            type="text"
            id="category"
            placeholder="Filter by category..."
            value={filters.category || ''}
            onChange={(e) => handleChange('category', e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="account">Account</label>
          <input
            type="text"
            id="account"
            placeholder="Filter by account..."
            value={filters.account || ''}
            onChange={(e) => handleChange('account', e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="minAmount">Min Amount</label>
          <input
            type="number"
            id="minAmount"
            placeholder="0"
            value={filters.minAmount || ''}
            onChange={(e) => handleChange('minAmount', parseFloat(e.target.value))}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="maxAmount">Max Amount</label>
          <input
            type="number"
            id="maxAmount"
            placeholder="0"
            value={filters.maxAmount || ''}
            onChange={(e) => handleChange('maxAmount', parseFloat(e.target.value))}
          />
        </div>

        <div className="filter-group">
          <button onClick={clearFilters} className="clear-button">
            Clear Filters
          </button>
        </div>
      </div>
    </div>
  );
}
