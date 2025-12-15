import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
    try {
        const metadata = db.getMetadata();
        return NextResponse.json(metadata);
    } catch (error) {
        console.error('Error fetching metadata:', error);
        return NextResponse.json({ departments: [], categories: [] });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { departments, categories } = body;

        const updates: any = {};
        if (departments) updates.departments = departments;
        if (categories) updates.categories = categories;

        db.updateMetadata(updates);

        return NextResponse.json({
            success: true,
            ...updates
        });
    } catch (error) {
        console.error('Error updating metadata:', error);
        return NextResponse.json(
            { error: 'Failed to update metadata' },
            { status: 500 }
        );
    }
}
