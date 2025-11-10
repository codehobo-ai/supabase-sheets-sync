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

## 🔄 Syncing Google Sheets to Supabase

**✨ Ready-to-use Google Apps Script included!**

This repository includes a complete, production-ready Google Apps Script that syncs your bank data from Google Sheets to Supabase automatically.

### Quick Start

1. **Get the Script**: Open `scripts/google-apps-script-sync.js`
2. **Follow the Setup Guide**: See `scripts/GOOGLE_SHEETS_SYNC_SETUP.md` for detailed instructions
3. **Quick Reference**: See `scripts/QUICK_REFERENCE.md` for a checklist and common issues

### Features of the Sync Script

✅ **Automatic syncing** - Set up daily auto-sync at your preferred time
✅ **Custom menu in Google Sheets** - Sync with one click
✅ **Batch processing** - Handles large datasets efficiently
✅ **Duplicate prevention** - Optional unique ID tracking
✅ **Error handling** - Detailed logs and error messages
✅ **Configurable column mapping** - Works with any sheet structure
✅ **Connection testing** - Verify setup before syncing

### 5-Minute Setup

1. Open your Google Sheet → **Extensions** → **Apps Script**
2. Paste the code from `scripts/google-apps-script-sync.js`
3. Update the `CONFIG` object with your Supabase URL and Service Role Key
4. Run `testSupabaseConnection()` to verify
5. Run `syncToSupabase()` to sync your data
6. Run `createDailyTrigger()` to enable automatic daily syncing

**📖 Full documentation:** `scripts/GOOGLE_SHEETS_SYNC_SETUP.md`

### Other Sync Options

If you prefer a different approach:

**Option 2: Supabase Edge Function**
- Serverless function that pulls from Google Sheets API
- Requires Supabase CLI and Google Sheets API setup
- Can run on a schedule with Supabase Cron

**Option 3: GitHub Actions**
- Workflow that runs on a schedule
- Requires GitHub repository and secrets management
- Good for version-controlled sync logic

## Project Structure

```
supabase-sheets-sync/
├── src/
│   ├── components/        # Reusable React components
│   │   ├── TransactionList.tsx
│   │   └── TransactionFilters.tsx
│   ├── hooks/            # Custom React hooks
│   │   └── useTransactions.ts
│   ├── lib/              # Utility libraries
│   │   └── supabase.ts
│   ├── pages/            # Page components
│   │   └── Dashboard.tsx
│   ├── types/            # TypeScript type definitions
│   │   ├── database.ts
│   │   └── transaction.ts
│   ├── App.tsx           # Main app component with routing
│   ├── App.css           # Global styles
│   └── main.tsx          # App entry point
├── scripts/              # Google Sheets sync scripts
│   ├── google-apps-script-sync.js      # Complete sync script
│   ├── GOOGLE_SHEETS_SYNC_SETUP.md     # Detailed setup guide
│   └── QUICK_REFERENCE.md              # Quick reference card
├── .env.example          # Environment variables template
└── README.md             # This file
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
