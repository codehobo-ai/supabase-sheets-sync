# Google Sheets Sync - Quick Reference

## One-Time Setup Checklist

- [ ] Get Supabase Service Role Key (Settings → API)
- [ ] Open Google Sheet → Extensions → Apps Script
- [ ] Paste the script from `scripts/google-apps-script-sync.js`
- [ ] Update `CONFIG` object with your settings
- [ ] Run `testSupabaseConnection()` to verify
- [ ] Run `syncToSupabase()` to perform first sync
- [ ] Run `createDailyTrigger()` to enable auto-sync

## Key Configuration Settings

```javascript
const CONFIG = {
  SUPABASE_URL: 'https://YOUR-PROJECT.supabase.co',
  SUPABASE_SERVICE_KEY: 'eyJ...',  // Service Role Key!
  SHEET_NAME: 'Sheet1',             // Your tab name
  HEADER_ROW: 1,
  COLUMN_MAPPING: {
    'Date': 'date',                 // Sheet column → DB field
    'Description': 'description',
    'Amount': 'amount',
    'Category': 'category',
    'Account': 'account'
  },
  UNIQUE_ID_COLUMN: null,           // Set if you have unique IDs
  TABLE_NAME: 'transactions',
  BATCH_SIZE: 100
};
```

## Available Functions

| Function | Purpose |
|----------|---------|
| `syncToSupabase()` | Sync all data to Supabase |
| `testSupabaseConnection()` | Test if Supabase is reachable |
| `createDailyTrigger()` | Set up automatic daily sync at 3 AM |
| `clearSupabaseTable()` | ⚠️ Delete all data from Supabase |
| `setup()` | Show setup instructions |

## Custom Menu (After Setup)

In your Google Sheet, look for the **💰 Supabase Sync** menu:
- 🔄 Sync Now
- 🧪 Test Connection
- ⏰ Setup Daily Auto-Sync
- 📋 View Logs
- ⚠️ Clear Supabase Table

## Common Issues

| Problem | Solution |
|---------|----------|
| "Sheet not found" | Check `SHEET_NAME` matches your tab name (case-sensitive) |
| "Column not found" | Check `COLUMN_MAPPING` keys match your headers exactly |
| "Invalid date/amount" | Ensure Date and Amount columns are formatted correctly |
| Connection fails | Verify you're using **Service Role Key**, not anon key |
| Duplicates | Set `UNIQUE_ID_COLUMN` or add unique constraint in Supabase |

## Prevent Duplicates

### Option 1: Unique ID Column
If your sheet has transaction IDs:
```javascript
UNIQUE_ID_COLUMN: 'Transaction ID'
```

### Option 2: Unique Constraint in Supabase
```sql
ALTER TABLE transactions
ADD CONSTRAINT unique_transaction
UNIQUE (date, description, amount, account);
```

## View Logs

**In Apps Script:**
- View → Logs (or Ctrl+Enter / Cmd+Enter)

**In Google Sheet:**
- Use the custom menu: 💰 Supabase Sync → 📋 View Logs

## Change Sync Schedule

Edit `createDailyTrigger()` function:

**Different time of day:**
```javascript
.atHour(3)  // Change to 0-23
```

**Every 6 hours:**
```javascript
.timeBased().everyHours(6).create()
```

**Weekly:**
```javascript
.timeBased().onWeekDay(ScriptApp.WeekDay.SUNDAY).atHour(2).create()
```

## Security Reminders

- ✅ Use **Service Role Key** (not anon key)
- ✅ Never commit keys to git
- ✅ Only share sheet with trusted people
- ✅ Use RLS in Supabase for frontend access
- ✅ Monitor Supabase logs regularly

## Expected Log Output (Success)

```
Starting sync to Supabase...
Headers found: Date, Description, Amount, Category, Account
Processed 150 transactions, skipped 0 rows
Synced batch 1: 100 records
Synced batch 2: 50 records
✅ Sync complete! Synced 150 transactions to Supabase
```

## Testing Checklist

After setup, verify:
- [ ] Run `testSupabaseConnection()` - shows success message
- [ ] Run `syncToSupabase()` - shows "✅ Sync complete"
- [ ] Check Supabase Table Editor - see your data
- [ ] Check dashboard app - transactions appear
- [ ] Add a new row in Google Sheet
- [ ] Run sync again - new row appears in dashboard

---

For detailed instructions, see `GOOGLE_SHEETS_SYNC_SETUP.md`
