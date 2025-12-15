import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { RenewalStatus, LedgerScenario } from '@/types';

export async function POST(request: Request) {
    try {
        const body = await request.json();

        const {
            vendorName,
            accountCategory,
            department,
            description,
            keepRemoveDecision,
            contractEndDate,
            amount,
            expenseDate,
            scenario,
            numberOfMonths
        } = body;

        // Validate required fields
        if (!vendorName || !department || !amount || !expenseDate) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        const generateUUID = () => {
            return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
                var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
                return v.toString(16);
            });
        };

        const expense = {
            id: generateUUID(),
            vendorName,
            accountCategory: accountCategory || 'Uncategorized',
            department,
            description: description || '',
            renewalStatus: 'Active' as RenewalStatus,
            keepRemoveDecision: keepRemoveDecision || 'TBD',
            contractEndDate: contractEndDate || null
        };

        db.addExpense(expense);

        const numMonths = parseInt(numberOfMonths) || 12;
        const monthlyAmount = parseFloat(amount) / numMonths;
        const startDate = new Date(expenseDate);
        const ledgerEntries = [];

        for (let i = 0; i < numMonths; i++) {
            const entryDate = new Date(startDate);
            entryDate.setMonth(startDate.getMonth() + i);

            ledgerEntries.push({
                id: generateUUID(),
                expenseId: expense.id,
                date: entryDate.toISOString().split('T')[0],
                amount: monthlyAmount,
                scenario: (scenario || 'Actuals') as LedgerScenario
            });
        }

        db.addLedgerEntries(ledgerEntries);

        return NextResponse.json({
            success: true,
            expense,
            ledgerEntries,
            message: `Created ${numMonths} monthly entries of $${monthlyAmount.toFixed(2)} each`
        });
    } catch (error) {
        console.error('Error adding expense:', error);
        return NextResponse.json(
            { error: `Failed to add expense: ${error instanceof Error ? error.message : String(error)}` },
            { status: 500 }
        );
    }
}

export async function PUT(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');
        const body = await request.json();

        if (!id) {
            return NextResponse.json({ error: 'Missing expense ID' }, { status: 400 });
        }

        const {
            vendorName,
            accountCategory,
            department,
            description,
            keepRemoveDecision,
            contractEndDate,
            amount,
            expenseDate,
            scenario,
            numberOfMonths,
            autoRenewal
        } = body;

        // Update Expense Master
        const updates: any = {
            vendorName,
            accountCategory,
            department,
            description,
            keepRemoveDecision,
            contractEndDate,
            autoRenewal
        };

        db.updateExpense(id, updates);

        // Re-generate ledger if amount/date logic provided
        if (amount && expenseDate) {
            db.clearExpenseLedger(id);

            // Create new entries
            const numMonths = parseInt(numberOfMonths) || 12;
            const monthlyAmount = parseFloat(amount) / numMonths;
            const startDate = new Date(expenseDate);
            const ledgerEntries: any[] = [];

            const generateUUID = () => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
                const r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
                return v.toString(16);
            });

            for (let i = 0; i < numMonths; i++) {
                const entryDate = new Date(startDate);
                entryDate.setMonth(startDate.getMonth() + i);

                ledgerEntries.push({
                    id: generateUUID(),
                    expenseId: id,
                    date: entryDate.toISOString().split('T')[0],
                    amount: monthlyAmount,
                    scenario: (scenario || 'Actuals') as LedgerScenario
                });
            }
            db.addLedgerEntries(ledgerEntries);
        }

        return NextResponse.json({ success: true, message: 'Expense updated' });

    } catch (error) {
        console.error('Error updating expense:', error);
        return NextResponse.json(
            { error: `Failed to update expense: ${error instanceof Error ? error.message : String(error)}` },
            { status: 500 }
        );
    }
}

export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json(
                { error: 'Missing expense ID' },
                { status: 400 }
            );
        }

        db.deleteExpense(id);

        return NextResponse.json({
            success: true,
            message: 'Expense deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting expense:', error);
        return NextResponse.json(
            { error: 'Failed to delete expense' },
            { status: 500 }
        );
    }
}

export async function GET() {
    try {
        // Force reload to get latest data
        const expenses = db.getExpenses();
        const ledger = db.getLedger();

        // Calculate metadata for frontend
        const expensesWithAmount = expenses.map(e => {
            const expenseLedger = ledger.filter(l => l.expenseId === e.id);
            const totalAmount = expenseLedger.reduce((sum, l) => sum + l.amount, 0);

            // Sort by date to find start date
            const sortedLedger = [...expenseLedger].sort((a, b) => a.date.localeCompare(b.date));
            const firstEntry = sortedLedger[0];

            return {
                ...e,
                amount: totalAmount,
                expenseDate: firstEntry ? firstEntry.date : null,
                numberOfMonths: expenseLedger.length
            };
        });

        return NextResponse.json({ expenses: expensesWithAmount });
    } catch (error) {
        console.error('Error fetching expenses:', error);
        return NextResponse.json(
            { error: 'Failed to fetch expenses' },
            { status: 500 }
        );
    }
}
