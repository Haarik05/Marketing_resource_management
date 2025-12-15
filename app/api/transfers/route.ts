import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { fromDepartment, toDepartment, amount, reason } = body;

        if (!fromDepartment || !toDepartment || !amount || amount <= 0) {
            return NextResponse.json(
                { error: 'Invalid transfer details' },
                { status: 400 }
            );
        }

        // 1. Get current settings
        const data = db.getData();
        const settings = data.settings || { totalBudget: 0, departmentBudgets: {} };
        const deptBudgets = settings.departmentBudgets || {};

        // 2. Validate sufficient funds logic? 
        // For now, we allow overdrafts or just simple math, but let's check basic existence
        const currentFrom = deptBudgets[fromDepartment] || 0;
        const currentTo = deptBudgets[toDepartment] || 0;

        // 3. Update budgets
        const newFrom = currentFrom - amount;
        const newTo = currentTo + amount;

        const updatedBudgets = {
            ...deptBudgets,
            [fromDepartment]: newFrom,
            [toDepartment]: newTo
        };

        // 4. Save Settings
        db.updateSettings({ departmentBudgets: updatedBudgets });

        // 5. Log Transfer
        const transfer = {
            id: Date.now().toString(), // Simple ID
            date: new Date().toISOString(),
            fromDepartment,
            toDepartment,
            amount,
            reason: reason || '',
            authorizedBy: 'User' // Placeholder
        };
        db.addTransfer(transfer);

        return NextResponse.json({
            success: true,
            message: 'Transfer completed',
            transfer
        });

    } catch (error) {
        console.error('Transfer error:', error);
        return NextResponse.json(
            { error: 'Transfer failed' },
            { status: 500 }
        );
    }
}
