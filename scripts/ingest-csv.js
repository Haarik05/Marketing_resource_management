const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const fileContent = fs.readFileSync(path.join(__dirname, '../2026 Marketing Actual Spend.csv'), 'utf-8');
  
  const records = parse(fileContent, {
    columns: true,
    skip_empty_lines: true
  });

  console.log(`Found ${records.length} records. Processing...`);

  // Map month names to dates (End of month 2026)
  const months = {
    'Jan-26': '2026-01-31', 'Feb-26': '2026-02-28', 'Mar-26': '2026-03-31',
    'Apr-26': '2026-04-30', 'May-26': '2026-05-31', 'Jun-26': '2026-06-30',
    'Jul-26': '2026-07-31', 'Aug-26': '2026-08-31', 'Sep-26': '2026-09-30',
    'Oct-26': '2026-10-31', 'Nov-26': '2026-11-30', 'Dec-26': '2026-12-31'
  };

  for (const record of records) {
    const vendorName = record['Vendor Name'];
    const description = record['Description'];
    const expenseIdKey = `${vendorName}-${description}`;

    // Upsert Expense Master
    let expense = await prisma.expenseMaster.findFirst({
        where: {
            vendorName: vendorName,
            description: description
        }
    });

    if (!expense) {
        expense = await prisma.expenseMaster.create({
            data: {
                vendorName,
                description,
                accountCategory: record['Account Category'],
                department: record['Department'],
                renewalStatus: 'Active', // Default
                keepRemoveDecision: record['Keep_Remove'] || 'Keep',
                contractEndDate: record['Contract End Date'] ? new Date(record['Contract End Date']) : undefined,
                // Status column in CSV? Mapped to renewalStatus maybe?
            }
        });
    }

    // Create Ledger Entries
    for (const [monthKey, dateStr] of Object.entries(months)) {
        const amountStr = record[monthKey];
        const amount = parseFloat(amountStr || '0');
        
        if (amount > 0) {
            await prisma.financialLedger.create({
                data: {
                    expenseId: expense.id,
                    date: new Date(dateStr),
                    amount: amount,
                    scenario: 'Budget_Fixed' // As decided, import as Budget Baseline
                }
            });
        }
    }
  }

  console.log('Ingestion complete.');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
