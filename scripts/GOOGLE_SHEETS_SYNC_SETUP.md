# Google Sheets to Supabase Sync - Setup Guide

This guide will help you set up automatic syncing from your Google Sheets bank data to Supabase.

## Prerequisites

- ✅ A Google Sheet with your bank transaction data
- ✅ A Supabase project with the `transactions` table created
- ✅ Your Supabase Service Role Key (NOT the anon key)

## Step-by-Step Setup

### Step 1: Prepare Your Google Sheet

Your Google Sheet should have a structure similar to this:

| Date       | Description      | Amount  | Category  | Account      |
|------------|------------------|---------|-----------|--------------|
| 2024-01-15 | Grocery Store    | -45.23  | Food      | Checking     |
| 2024-01-16 | Salary Deposit   | 3000.00 | Income    | Checking     |
| 2024-01-17 | Netflix          | -15.99  | Entertainment | Credit Card |

**Important notes:**
- The first row should contain your column headers
- Date column should be in a date format (Google Sheets will recognize it)
- Amount should be numeric (negative for expenses, positive for income)
- Other columns can be text

### Step 2: Get Your Supabase Service Role Key

⚠️ **IMPORTANT:** You need the **Service Role Key**, NOT the anon key!

1. Go to your Supabase project dashboard
2. Click on **Settings** (gear icon) → **API**
3. Scroll down to **Project API keys**
4. Copy the **`service_role`** key (NOT the `anon` key)

**Why Service Role Key?**
- The anon key has restricted permissions (Row Level Security applies)
- The service role key bypasses RLS and can insert data
- This is safe because the key stays in Google Apps Script (server-side)

### Step 3: Open Google Apps Script Editor

1. Open your Google Sheet
2. Click **Extensions** → **Apps Script**
3. You'll see a code editor with a default `myFunction()`
4. Delete all the default code

### Step 4: Paste the Sync Script

1. Open the file `scripts/google-apps-script-sync.js` from this repository
2. Copy ALL the code (the entire file)
3. Paste it into the Google Apps Script editor
4. Click the **Save** icon (💾) or press `Ctrl+S` / `Cmd+S`
5. Name your project something like "Supabase Sync"

### Step 5: Configure the Script

At the top of the script, find the `CONFIG` object and update it:

```javascript
const CONFIG = {
  // Replace with your actual Supabase URL
  SUPABASE_URL: 'https://abcdefghijklmnop.supabase.co',

  // Replace with your Service Role Key
  SUPABASE_SERVICE_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',

  // Name of your sheet tab (usually "Sheet1" or "Transactions")
  SHEET_NAME: 'Sheet1',

  // Which row has headers (usually 1)
  HEADER_ROW: 1,

  // Map your columns to Supabase fields
  COLUMN_MAPPING: {
    'Date': 'date',           // Your column name → Supabase field
    'Description': 'description',
    'Amount': 'amount',
    'Category': 'category',
    'Account': 'account'
  },

  // If you have a unique ID column, specify it here
  UNIQUE_ID_COLUMN: null,  // e.g., 'Transaction ID' or null

  TABLE_NAME: 'transactions',
  BATCH_SIZE: 100
};
```

**Important Configuration Notes:**

1. **SHEET_NAME**: Must match your tab name exactly (case-sensitive)
2. **COLUMN_MAPPING**: The keys (left side) must match your Google Sheet column names exactly
3. **UNIQUE_ID_COLUMN**: If your sheet has a unique transaction ID column, specify it to prevent duplicates

### Step 6: Test the Connection

1. In the Apps Script editor, find the function dropdown at the top
2. Select **`testSupabaseConnection`** from the dropdown
3. Click the **Run** button (▶️)
4. You'll be asked to authorize the script - click **Review permissions**
5. Choose your Google account
6. Click **Advanced** → **Go to [Your Project Name] (unsafe)**
7. Click **Allow**
8. Check the execution log (View → Logs) - you should see "✅ Connection successful!"

If the connection fails:
- Double-check your `SUPABASE_URL` (should not have trailing slash)
- Verify you're using the **service role key**, not the anon key
- Make sure your `transactions` table exists in Supabase

### Step 7: Run Your First Sync

1. Change the function dropdown to **`syncToSupabase`**
2. Click **Run** (▶️)
3. Check the logs (View → Logs or Ctrl+Enter)
4. You should see something like:
   ```
   Starting sync to Supabase...
   Headers found: Date, Description, Amount, Category, Account
   Processed 150 transactions, skipped 0 rows
   Synced batch 1: 100 records
   Synced batch 2: 50 records
   ✅ Sync complete! Synced 150 transactions to Supabase
   ```

5. Go to your Supabase dashboard → Table Editor → transactions
6. You should see your data!

### Step 8: Set Up Automatic Daily Sync (Optional)

1. Change the function dropdown to **`createDailyTrigger`**
2. Click **Run** (▶️)
3. This will create a trigger that runs `syncToSupabase` every day at 3 AM
4. You can view/edit triggers: Click the clock icon (⏰) in the left sidebar

**To change the sync time:**
Edit the `createDailyTrigger` function and change `.atHour(3)` to your preferred hour (0-23).

### Step 9: Use the Custom Menu (Optional)

After you reload your Google Sheet, you'll see a new menu: **💰 Supabase Sync**

This menu provides easy access to:
- 🔄 **Sync Now** - Manually trigger a sync
- 🧪 **Test Connection** - Verify your Supabase connection
- ⏰ **Setup Daily Auto-Sync** - Create the daily trigger
- 📋 **View Logs** - See sync history
- ⚠️ **Clear Supabase Table** - Delete all data (use with caution!)

## Troubleshooting

### "Sheet not found" error
- Check that `SHEET_NAME` matches your tab name exactly (case-sensitive)
- Run `setup()` function to see available sheet names

### "Column not found" warning
- Your `COLUMN_MAPPING` keys must match your Google Sheet headers exactly
- Column names are case-sensitive

### "Invalid date" or "Invalid amount" errors
- Make sure Date column contains actual dates, not text
- Make sure Amount column contains numbers, not formatted text

### Connection fails
- Verify you're using the **Service Role Key** (starts with `eyJ...`)
- Check your `SUPABASE_URL` doesn't have a trailing slash
- Verify the `transactions` table exists in Supabase

### Duplicates in Supabase
- If you have a unique transaction ID in your sheet, set `UNIQUE_ID_COLUMN`
- Otherwise, the script will insert duplicates on each run
- Consider adding a unique constraint to your Supabase table

## Understanding the Sync Behavior

### How Duplicates are Handled

By default, the script uses `Prefer: resolution=merge-duplicates` which means:
- If a record with the same primary key (`id`) exists, it will be updated
- If no `id` is provided, a new UUID will be generated (potential duplicates)

**To prevent duplicates**, you have 2 options:

**Option 1: Use a Unique ID Column**
If your sheet has a transaction ID column:
```javascript
UNIQUE_ID_COLUMN: 'Transaction ID'
```

**Option 2: Add a Unique Constraint in Supabase**
Create a unique constraint on a combination of fields:
```sql
ALTER TABLE transactions
ADD CONSTRAINT unique_transaction
UNIQUE (date, description, amount, account);
```

This prevents duplicate transactions with the same date, description, amount, and account.

### Incremental vs Full Sync

This script performs a **full sync** every time:
- Reads ALL rows from your sheet
- Sends ALL transactions to Supabase
- Supabase handles duplicates based on your constraints

For better performance with large datasets, you could modify the script to:
- Only sync rows modified since last sync (use a "Last Synced" column)
- Only sync rows after a certain date
- Track sync status in a separate sheet

## Advanced Customization

### Adding New Fields

If your sheet has additional columns:

1. Add them to `COLUMN_MAPPING`:
```javascript
COLUMN_MAPPING: {
  'Date': 'date',
  'Description': 'description',
  'Amount': 'amount',
  'Category': 'category',
  'Account': 'account',
  'Notes': 'notes',  // New field
  'Tags': 'tags'     // Another new field
}
```

2. Update your Supabase table to include these columns:
```sql
ALTER TABLE transactions
ADD COLUMN notes TEXT,
ADD COLUMN tags TEXT;
```

### Changing Sync Schedule

Edit the `createDailyTrigger` function:

**Every 6 hours:**
```javascript
ScriptApp.newTrigger('syncToSupabase')
  .timeBased()
  .everyHours(6)
  .create();
```

**Every hour:**
```javascript
ScriptApp.newTrigger('syncToSupabase')
  .timeBased()
  .everyHours(1)
  .create();
```

**Weekly on Sundays at 2 AM:**
```javascript
ScriptApp.newTrigger('syncToSupabase')
  .timeBased()
  .onWeekDay(ScriptApp.WeekDay.SUNDAY)
  .atHour(2)
  .create();
```

### Data Transformations

To transform data before syncing, edit the script where transactions are built (around line 100):

```javascript
// Example: Convert all categories to uppercase
transaction.category = transaction.category ? transaction.category.toUpperCase() : null;

// Example: Remove dollar signs from amounts
if (typeof row[columnIndexes['amount']] === 'string') {
  value = parseFloat(row[columnIndexes['amount']].replace(/[$,]/g, ''));
}
```

## Security Best Practices

1. **Never commit your Service Role Key to git**
2. **Only share your Google Sheet with trusted people** (they can see the script)
3. **Use Row Level Security (RLS) in Supabase** for the frontend (even though the sync script bypasses it)
4. **Regularly rotate your Service Role Key** if exposed
5. **Monitor your Supabase logs** for unusual activity

## Next Steps

- ✅ Verify data looks correct in Supabase
- ✅ Set up the frontend app (see main README.md)
- ✅ Configure environment variables for the frontend
- ✅ Deploy the dashboard to Vercel
- ✅ Start tracking your finances! 💰

## Need Help?

- Check the Apps Script logs: View → Logs (or Ctrl+Enter)
- Check Supabase logs: Dashboard → Logs
- Check browser console in your dashboard app (F12)

---

**Happy syncing! 🚀**
