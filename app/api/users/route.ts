import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { UserDirectory } from '@/types';

export async function GET() {
    try {
        const users = db.getUsers();
        return NextResponse.json(users);
    } catch (error) {
        return NextResponse.json([]);
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { name, email, role } = body;

        if (!name || !email) {
            return NextResponse.json({ error: 'Name and Email required' }, { status: 400 });
        }

        const newUser: UserDirectory = {
            id: crypto.randomUUID(),
            name,
            email,
            role: role || 'Viewer',
            department: 'Marketing' // Default
        };

        db.addUser(newUser);

        return NextResponse.json({ success: true, user: newUser });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to add user' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');
        if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

        db.removeUser(id);
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 });
    }
}
