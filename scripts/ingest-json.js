const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');

const DB_PATH = path.join(__dirname, '../db.json');
const CSV_PATH = path.join(__dirname, '../2026 Marketing Actual Spend.csv');

function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

function cleanValue(val) {
    if (!val) return null;
    // Remove quotes and commas, trim
    let cleaned = String(val).replace(/[",\s]/g, '');
    if (cleaned === '-' || cleaned === '' || cleaned === '?' || cleaned === 'TBD') return null;
    return cleaned;
}

function main() {
    console.log("Starting Real Data Ingestion...");

    if (!fs.existsSync(CSV_PATH)) {
        console.error("CSV file not found!");
        process.exit(1);
    }

    const fileContent = fs.readFileSync(CSV_PATH, 'utf-8');
    const lines = fileContent.split('\n');

    // Skip first 4 rows (they are summary/header rows)
    // Row 5 (index 4) has the actual column headers
    const headerLine = lines[4];

    // Parse CSV starting from row 6 (index 5)
    const dataLines = [headerLine, ...lines.slice(5)].join('\n');

    const records = parse(dataLines, {
        columns: true,
        skip_empty_lines: true,
        relax_column_count: true
    });

    const dbData = {
        expenses: [],
        ledger: [],
        transfers: [],
        users: []
    };

    console.log(`Processing ${records.length} vendor records...`);

    records.forEach((record, idx) => {
        const vendorName = record['Vendor Name'];
        const account = record['Account'];
        const dept = record['Dept'];
        const type = record['Type'];
        const keepRemove = record['Keep/Remove for 2026'];
        const description = record['Description'];

        // Skip empty rows
        if (!vendorName || vendorName.trim() === '') return;

        // Create expense master
        const expense = {
            id: generateUUID(),
            vendorName: vendorName || `Vendor ${idx}`,
            accountCategory: account || 'Uncategorized',
            department: dept || 'General',
            description: description || type || '',
            renewalStatus: 'Active',
            keepRemoveDecision: keepRemove || 'TBD',
            contractEndDate: null
        };

        dbData.expenses.push(expense);

        // Map months - using FY25 actuals columns (Jan-25 through Jul-25 based on row 5)
        const months = {
            'Jan-25': '2026-01-31', 'Feb-25': '2026-02-28', 'Mar-25': '2026-03-31',
            'Apr-25': '2026-04-30', 'May-25': '2026-05-31', 'Jun-25': '2026-06-30',
            'Jul-25': '2026-07-31'
        };

        for (const [monthKey, dateStr] of Object.entries(months)) {
            const amountStr = record[monthKey];
            const cleaned = cleanValue(amountStr);
            if (!cleaned) continue;

            const amount = parseFloat(cleaned);
            if (isNaN(amount) || amount === 0) continue;

            dbData.ledger.push({
                id: generateUUID(),
                expenseId: expense.id,
                date: dateStr,
                amount: amount,
                scenario: 'Actuals' // These are actual spend numbers
            });
        }
    });

    console.log(`✓ Processed ${dbData.expenses.length} vendors`);
    console.log(`✓ Created ${dbData.ledger.length} ledger entries`);

    // Calculate Budget Settings
    const departmentBudgets = {};
    let totalBudget = 0;

    dbData.ledger.forEach(entry => {
        totalBudget += entry.amount;
        const exp = dbData.expenses.find(e => e.id === entry.expenseId);
        if (exp && exp.department) {
            departmentBudgets[exp.department] = (departmentBudgets[exp.department] || 0) + entry.amount;
        }
    });

    dbData.settings = {
        totalBudget: Math.ceil(totalBudget), // Set budget to actuals for demo
        departmentBudgets: Object.fromEntries(
            Object.entries(departmentBudgets).map(([k, v]) => [k, Math.ceil(v)])
        )
    };

    console.log(`✓ Calculated Total Budget: $${totalBudget.toFixed(2)}`);

    fs.writeFileSync(DB_PATH, JSON.stringify(dbData, null, 2));
    console.log("✓ db.json written successfully.");
}

main();
