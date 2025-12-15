import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { RenewalStatus, LedgerScenario } from '@/types';

// PUT - Update existing expense
export async function PUT(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json(
                { error: 'Missing expense ID' },
                { status: 400 }
            );
        }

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
            numberOfMonths,
            autoRenewal
        } = body;

        // Validate required fields
        if (!vendorName || !department || !amount || !expenseDate) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Generate UUID helper
        const generateUUID = () => {
            return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
                var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
                return v.toString(16);
            });
        };

        // Get current data
        const data = db.getRawData();

        // Find and update expense
        const expenseIndex = data.expenses.findIndex(e => e.id === id);
        if (expenseIndex === -1) {
            return NextResponse.json(
                { error: 'Expense not found' },
                { status: 404 }
            );
        }

        // Update expense fields
        data.expenses[expenseIndex] = {
            ...data.expenses[expenseIndex],
            vendorName,
            accountCategory: accountCategory || 'Uncategorized',
            department,
            description: description || '',
            keepRemoveDecision: keepRemoveDecision || 'TBD',
            contractEndDate: contractEndDate || null,
            autoRenewal: autoRenewal || false
        };

        // Delete old ledger entries for this expense
        data.ledger = data.ledger.filter(l => l.expenseId !== id);

        // Create new ledger entries with updated amounts
        const numMonths = parseInt(numberOfMonths) || 12;
        const monthlyAmount = parseFloat(amount) / numMonths;
        const startDate = new Date(expenseDate);
        const ledgerEntries = [];

        for (let i = 0; i < numMonths; i++) {
            const entryDate = new Date(startDate);
            entryDate.setMonth(startDate.getMonth() + i);

            const ledgerEntry = {
                id: generateUUID(),
                expenseId: id,
                date: entryDate.toISOString().split('T')[0],
                amount: monthlyAmount,
                scenario: (scenario || 'Actuals') as LedgerScenario
            };

            data.ledger.push(ledgerEntry);
            ledgerEntries.push(ledgerEntry);
        }

        // Save everything
        db.save();

        return NextResponse.json({
            success: true,
            expense: data.expenses[expenseIndex],
            ledgerEntries,
            message: `Updated with ${numMonths} monthly entries of $${monthlyAmount.toFixed(2)} each`
        });
    } catch (error) {
        console.error('Error updating expense:', error);
        return NextResponse.json(
            { error: 'Failed to update expense' },
            { status: 500 }
        );
    }
}
