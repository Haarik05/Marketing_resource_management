import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
    try {
        const settings = db.getSettings();
        return NextResponse.json(settings || { totalBudget: 0 });
    } catch (error) {
        console.error('Error fetching settings:', error);
        return NextResponse.json({ totalBudget: 0 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { totalBudget, departmentBudgets } = body;

        const updates: any = {};
        if (totalBudget !== undefined) updates.totalBudget = parseFloat(totalBudget);
        if (departmentBudgets !== undefined) updates.departmentBudgets = departmentBudgets;

        db.updateSettings(updates);

        return NextResponse.json({
            success: true,
            ...updates
        });
    } catch (error) {
        console.error('Error updating settings:', error);
        return NextResponse.json(
            { error: 'Failed to update settings' },
            { status: 500 }
        );
    }
}
