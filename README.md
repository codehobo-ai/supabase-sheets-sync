# Personal Finance Dashboard

A React + Vite application for tracking personal finances with Google Sheets data synced to Supabase.

## Features

- 📊 View all transactions from your bank data
- 💰 Summary cards showing income, expenses, and net balance
- 🔍 Advanced filtering (date range, category, account, amount, search)
- 🎨 Clean, modern UI with dark theme
- ⚡ Fast, lightweight client-side app

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Supabase (PostgreSQL)
- **Styling**: CSS3 with CSS Variables
- **Routing**: React Router v6
- **Date Handling**: date-fns

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- A Supabase account and project
- Your bank data in Google Sheets

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd supabase-sheets-sync
npm install
```

### 2. Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. In the SQL Editor, create the transactions table:

```sql
CREATE TABLE transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL,
  description TEXT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  category TEXT,
  account TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add index for faster queries
CREATE INDEX idx_transactions_date ON transactions(date DESC);
CREATE INDEX idx_transactions_category ON transactions(category);
CREATE INDEX idx_transactions_account ON transactions(account);

-- Optional: Add Row Level Security (RLS) policies
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Example policy: Allow all operations (adjust based on your auth needs)
CREATE POLICY "Allow all operations" ON transactions
  FOR ALL USING (true);
```

3. Get your project URL and anon key from Settings > API

### 3. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and add your Supabase credentials:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Syncing Google Sheets to Supabase

You have several options to sync your Google Sheets data to Supabase:

### Option 1: Supabase Edge Function (Recommended)

Create a Supabase Edge Function that:
1. Reads data from Google Sheets API
2. Inserts/updates records in Supabase
3. Runs on a schedule using Supabase Cron

### Option 2: GitHub Actions

Create a GitHub Action workflow that:
1. Runs on a schedule (e.g., daily)
2. Fetches data from Google Sheets API
3. Updates Supabase using the service role key

### Option 3: Apps Script in Google Sheets

Set up a Google Apps Script that:
1. Triggers on sheet changes or time-based
2. Sends data to Supabase via REST API

Example Apps Script:
```javascript
function syncToSupabase() {
  const sheet = SpreadsheetApp.getActiveSheet();
  const data = sheet.getDataRange().getValues();

  const SUPABASE_URL = 'your-project-url';
  const SUPABASE_KEY = 'your-service-role-key';

  // Skip header row
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const transaction = {
      date: row[0],
      description: row[1],
      amount: row[2],
      category: row[3],
      account: row[4]
    };

    UrlFetchApp.fetch(`${SUPABASE_URL}/rest/v1/transactions`, {
      method: 'post',
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'resolution=merge-duplicates'
      },
      payload: JSON.stringify(transaction)
    });
  }
}
```

## Project Structure

```
src/
├── components/        # Reusable React components
│   ├── TransactionList.tsx
│   └── TransactionFilters.tsx
├── hooks/            # Custom React hooks
│   └── useTransactions.ts
├── lib/              # Utility libraries
│   └── supabase.ts
├── pages/            # Page components
│   └── Dashboard.tsx
├── types/            # TypeScript type definitions
│   ├── database.ts
│   └── transaction.ts
├── App.tsx           # Main app component with routing
├── App.css           # Global styles
└── main.tsx          # App entry point
```

## Customization

### Updating the Database Schema

If your Google Sheets has different columns, update:

1. The Supabase table schema (SQL above)
2. `src/types/database.ts` - Database types
3. `src/types/transaction.ts` - Application types
4. `src/components/TransactionList.tsx` - Display columns

You can auto-generate database types:
```bash
npx supabase gen types typescript --project-id YOUR_PROJECT_ID > src/types/database.ts
```

### Styling

The app uses CSS variables for theming. Edit the colors in `src/App.css`:

```css
:root {
  --color-income: #10b981;
  --color-expense: #ef4444;
  --color-neutral: #6366f1;
  --bg-card: #1e293b;
  --border-color: #334155;
}
```

## Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and import your repository
3. Add environment variables in Vercel dashboard
4. Deploy!

Vercel will auto-detect Vite and configure everything.

### Deploy to Netlify

```bash
npm run build
```

Then drag the `dist` folder to Netlify or use the Netlify CLI:

```bash
netlify deploy --prod
```

### Deploy to Cloudflare Pages

```bash
npm run build
```

Then use the Cloudflare Pages dashboard or Wrangler CLI.

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally
- `npm run lint` - Lint code with ESLint

## Future Enhancements

- [ ] Add authentication (if multi-user)
- [ ] Add transaction categorization UI
- [ ] Add charts and visualizations
- [ ] Add budget tracking
- [ ] Add expense trends analysis
- [ ] Export to CSV/PDF
- [ ] Add recurring transaction detection
- [ ] Mobile responsive improvements

## License

MIT
