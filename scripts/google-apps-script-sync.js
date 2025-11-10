/**
 * Google Apps Script to sync bank transactions from Google Sheets to Supabase
 *
 * Setup Instructions:
 * 1. Open your Google Sheet with bank data
 * 2. Go to Extensions > Apps Script
 * 3. Delete any existing code and paste this entire script
 * 4. Update the CONFIG object below with your settings
 * 5. Save and run the setup function first
 * 6. Then run syncToSupabase to test
 * 7. Set up a time-based trigger for automatic syncing
 */

// ============= CONFIGURATION =============
const CONFIG = {
  // Your Supabase project URL (find in Supabase Dashboard > Settings > API)
  SUPABASE_URL: 'https://your-project.supabase.co',

  // Your Supabase SERVICE ROLE key (NOT anon key - find in Settings > API)
  // WARNING: Keep this secret! Anyone with this key has full database access
  SUPABASE_SERVICE_KEY: 'your-service-role-key-here',

  // Name of the sheet tab containing your transactions
  SHEET_NAME: 'Transactions',

  // Which row contains the header/column names (usually 1)
  HEADER_ROW: 1,

  // Column mapping: Maps your Google Sheet column names to Supabase fields
  // Adjust these to match YOUR sheet's column names
  COLUMN_MAPPING: {
    'Date': 'date',           // Maps "Date" column to "date" field in Supabase
    'Description': 'description',
    'Amount': 'amount',
    'Category': 'category',
    'Account': 'account'
  },

  // Optional: Add a unique identifier column to prevent duplicates
  // If your sheet has a transaction ID column, specify it here
  UNIQUE_ID_COLUMN: null,  // e.g., 'Transaction ID' or null if none

  // Supabase table name
  TABLE_NAME: 'transactions',

  // Batch size for syncing (don't change unless you have issues)
  BATCH_SIZE: 100
};

// ============= MAIN FUNCTIONS =============

/**
 * Main function to sync all transactions to Supabase
 * Run this manually or set up a trigger to run automatically
 */
function syncToSupabase() {
  try {
    Logger.log('Starting sync to Supabase...');

    // Validate configuration
    if (CONFIG.SUPABASE_URL === 'https://your-project.supabase.co') {
      throw new Error('Please update CONFIG.SUPABASE_URL with your actual Supabase URL');
    }
    if (CONFIG.SUPABASE_SERVICE_KEY === 'your-service-role-key-here') {
      throw new Error('Please update CONFIG.SUPABASE_SERVICE_KEY with your actual service role key');
    }

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.SHEET_NAME);
    if (!sheet) {
      throw new Error(`Sheet "${CONFIG.SHEET_NAME}" not found. Available sheets: ${getAvailableSheetNames()}`);
    }

    // Get all data from the sheet
    const data = sheet.getDataRange().getValues();
    if (data.length <= CONFIG.HEADER_ROW) {
      Logger.log('No data to sync');
      return;
    }

    // Get headers
    const headers = data[CONFIG.HEADER_ROW - 1];
    Logger.log('Headers found: ' + headers.join(', '));

    // Build column index map
    const columnIndexes = {};
    for (const [sheetColumn, supabaseField] of Object.entries(CONFIG.COLUMN_MAPPING)) {
      const index = headers.indexOf(sheetColumn);
      if (index === -1) {
        Logger.log(`WARNING: Column "${sheetColumn}" not found in sheet. Skipping.`);
      } else {
        columnIndexes[supabaseField] = index;
      }
    }

    // Process rows in batches
    const transactions = [];
    let skipped = 0;
    let processed = 0;

    for (let i = CONFIG.HEADER_ROW; i < data.length; i++) {
      const row = data[i];

      // Skip empty rows
      if (isRowEmpty(row)) {
        skipped++;
        continue;
      }

      // Build transaction object
      const transaction = {};
      let hasRequiredFields = true;

      for (const [field, colIndex] of Object.entries(columnIndexes)) {
        let value = row[colIndex];

        // Handle different data types
        if (field === 'date') {
          value = formatDate(value);
          if (!value) {
            Logger.log(`Skipping row ${i + 1}: Invalid date`);
            hasRequiredFields = false;
            break;
          }
        } else if (field === 'amount') {
          value = parseFloat(value);
          if (isNaN(value)) {
            Logger.log(`Skipping row ${i + 1}: Invalid amount`);
            hasRequiredFields = false;
            break;
          }
        } else {
          // Convert to string and trim
          value = value ? String(value).trim() : null;
        }

        transaction[field] = value;
      }

      if (!hasRequiredFields) {
        skipped++;
        continue;
      }

      // Add unique identifier if configured
      if (CONFIG.UNIQUE_ID_COLUMN) {
        const idIndex = headers.indexOf(CONFIG.UNIQUE_ID_COLUMN);
        if (idIndex !== -1 && row[idIndex]) {
          transaction.id = String(row[idIndex]).trim();
        }
      }

      transactions.push(transaction);
      processed++;
    }

    Logger.log(`Processed ${processed} transactions, skipped ${skipped} rows`);

    // Send to Supabase in batches
    if (transactions.length === 0) {
      Logger.log('No valid transactions to sync');
      return;
    }

    let synced = 0;
    for (let i = 0; i < transactions.length; i += CONFIG.BATCH_SIZE) {
      const batch = transactions.slice(i, i + CONFIG.BATCH_SIZE);
      const result = upsertToSupabase(batch);
      synced += result;
      Logger.log(`Synced batch ${Math.floor(i / CONFIG.BATCH_SIZE) + 1}: ${result} records`);
    }

    Logger.log(`✅ Sync complete! Synced ${synced} transactions to Supabase`);

  } catch (error) {
    Logger.log(`❌ Error during sync: ${error.message}`);
    throw error;
  }
}

/**
 * Upsert transactions to Supabase
 * Uses upsert to insert new records or update existing ones
 */
function upsertToSupabase(transactions) {
  const url = `${CONFIG.SUPABASE_URL}/rest/v1/${CONFIG.TABLE_NAME}`;

  const options = {
    method: 'post',
    headers: {
      'apikey': CONFIG.SUPABASE_SERVICE_KEY,
      'Authorization': `Bearer ${CONFIG.SUPABASE_SERVICE_KEY}`,
      'Content-Type': 'application/json',
      'Prefer': 'resolution=merge-duplicates'
    },
    payload: JSON.stringify(transactions),
    muteHttpExceptions: true
  };

  const response = UrlFetchApp.fetch(url, options);
  const responseCode = response.getResponseCode();

  if (responseCode !== 201 && responseCode !== 200) {
    const errorText = response.getContentText();
    throw new Error(`Supabase API error (${responseCode}): ${errorText}`);
  }

  return transactions.length;
}

/**
 * Delete all transactions from Supabase
 * WARNING: This is destructive! Use with caution.
 */
function clearSupabaseTable() {
  const confirmDelete = Browser.msgBox(
    'Clear Supabase Table',
    'Are you sure you want to DELETE ALL transactions from Supabase? This cannot be undone!',
    Browser.Buttons.YES_NO
  );

  if (confirmDelete !== 'yes') {
    Logger.log('Delete cancelled');
    return;
  }

  const url = `${CONFIG.SUPABASE_URL}/rest/v1/${CONFIG.TABLE_NAME}?id=neq.00000000-0000-0000-0000-000000000000`;

  const options = {
    method: 'delete',
    headers: {
      'apikey': CONFIG.SUPABASE_SERVICE_KEY,
      'Authorization': `Bearer ${CONFIG.SUPABASE_SERVICE_KEY}`,
    },
    muteHttpExceptions: true
  };

  const response = UrlFetchApp.fetch(url, options);
  Logger.log('Table cleared. Status: ' + response.getResponseCode());
}

/**
 * Test connection to Supabase
 */
function testSupabaseConnection() {
  try {
    const url = `${CONFIG.SUPABASE_URL}/rest/v1/${CONFIG.TABLE_NAME}?limit=1`;

    const options = {
      method: 'get',
      headers: {
        'apikey': CONFIG.SUPABASE_SERVICE_KEY,
        'Authorization': `Bearer ${CONFIG.SUPABASE_SERVICE_KEY}`,
      },
      muteHttpExceptions: true
    };

    const response = UrlFetchApp.fetch(url, options);
    const responseCode = response.getResponseCode();

    if (responseCode === 200) {
      Logger.log('✅ Connection successful! Supabase is reachable.');
      Browser.msgBox('Success', 'Connected to Supabase successfully!', Browser.Buttons.OK);
    } else {
      Logger.log(`❌ Connection failed. Status code: ${responseCode}`);
      Logger.log('Response: ' + response.getContentText());
      Browser.msgBox('Error', `Connection failed with status ${responseCode}. Check logs for details.`, Browser.Buttons.OK);
    }
  } catch (error) {
    Logger.log('❌ Connection error: ' + error.message);
    Browser.msgBox('Error', 'Connection failed: ' + error.message, Browser.Buttons.OK);
  }
}

// ============= HELPER FUNCTIONS =============

function isRowEmpty(row) {
  return row.every(cell => cell === '' || cell === null || cell === undefined);
}

function formatDate(value) {
  if (!value) return null;

  // If already a Date object
  if (value instanceof Date) {
    return Utilities.formatDate(value, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  }

  // Try to parse as string
  const date = new Date(value);
  if (isNaN(date.getTime())) {
    return null;
  }

  return Utilities.formatDate(date, Session.getScriptTimeZone(), 'yyyy-MM-dd');
}

function getAvailableSheetNames() {
  const sheets = SpreadsheetApp.getActiveSpreadsheet().getSheets();
  return sheets.map(s => s.getName()).join(', ');
}

// ============= SETUP & TRIGGERS =============

/**
 * Setup function - run this once after pasting the script
 */
function setup() {
  Logger.log('=== Google Sheets to Supabase Sync Setup ===');
  Logger.log('');
  Logger.log('1. Update the CONFIG object at the top of this script');
  Logger.log('2. Run testSupabaseConnection() to verify your configuration');
  Logger.log('3. Run syncToSupabase() to perform your first sync');
  Logger.log('4. Run createDailyTrigger() to set up automatic daily syncing');
  Logger.log('');
  Logger.log('Available sheets: ' + getAvailableSheetNames());
}

/**
 * Create a daily trigger to automatically sync data
 */
function createDailyTrigger() {
  // Delete existing triggers first
  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(trigger => {
    if (trigger.getHandlerFunction() === 'syncToSupabase') {
      ScriptApp.deleteTrigger(trigger);
    }
  });

  // Create new daily trigger at 3 AM
  ScriptApp.newTrigger('syncToSupabase')
    .timeBased()
    .atHour(3)
    .everyDays(1)
    .create();

  Logger.log('✅ Daily trigger created! Sync will run every day at 3 AM');
  Browser.msgBox('Success', 'Daily sync trigger created! Your data will sync automatically at 3 AM daily.', Browser.Buttons.OK);
}

/**
 * Create a menu in Google Sheets for easy access
 */
function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu('💰 Supabase Sync')
    .addItem('🔄 Sync Now', 'syncToSupabase')
    .addItem('🧪 Test Connection', 'testSupabaseConnection')
    .addItem('⏰ Setup Daily Auto-Sync', 'createDailyTrigger')
    .addSeparator()
    .addItem('📋 View Logs', 'showLogs')
    .addItem('⚠️ Clear Supabase Table', 'clearSupabaseTable')
    .addToUi();
}

function showLogs() {
  const logs = Logger.getLog();
  const html = HtmlService.createHtmlOutput('<pre>' + logs + '</pre>')
    .setWidth(600)
    .setHeight(400);
  SpreadsheetApp.getUi().showModalDialog(html, 'Sync Logs');
}
