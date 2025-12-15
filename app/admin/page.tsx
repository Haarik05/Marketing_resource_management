'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function AdminPage() {
    const [departments, setDepartments] = useState<string[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [newDept, setNewDept] = useState('');
    const [newCat, setNewCat] = useState('');
    const [users, setUsers] = useState<any[]>([]);
    const [newUser, setNewUser] = useState({ name: '', email: '', role: 'Viewer' });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            fetch('/api/metadata').then(res => res.json()),
            fetch('/api/users').then(res => res.json())
        ]).then(([meta, usersData]) => {
            setDepartments(meta.departments || []);
            setCategories(meta.categories || []);
            setUsers(usersData || []);
            setLoading(false);
        })
            .catch(err => console.error(err));
    }, []);

    const handleAddUser = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newUser)
            });
            if (res.ok) {
                const data = await res.json();
                setUsers([...users, data.user]);
                setNewUser({ name: '', email: '', role: 'Viewer' });
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleRemoveUser = async (id: string) => {
        if (!confirm('Remove user?')) return;
        try {
            const res = await fetch(`/api/users?id=${id}`, { method: 'DELETE' });
            if (res.ok) {
                setUsers(users.filter(u => u.id !== id));
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleAddDept = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newDept.trim() || departments.includes(newDept)) return;

        const updated = [...departments, newDept.trim()];
        await updateMetadata({ departments: updated });
        setDepartments(updated);
        setNewDept('');
    };

    const handleRemoveDept = async (dept: string) => {
        if (!confirm(`Remove ${dept}?`)) return;
        const updated = departments.filter(d => d !== dept);
        await updateMetadata({ departments: updated });
        setDepartments(updated);
    };

    const handleAddCat = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newCat.trim() || categories.includes(newCat)) return;

        const updated = [...categories, newCat.trim()];
        await updateMetadata({ categories: updated });
        setCategories(updated);
        setNewCat('');
    };

    const handleRemoveCat = async (cat: string) => {
        if (!confirm(`Remove ${cat}?`)) return;
        const updated = categories.filter(c => c !== cat);
        await updateMetadata({ categories: updated });
        setCategories(updated);
    };

    const updateMetadata = async (updates: any) => {
        try {
            await fetch('/api/metadata', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates)
            });
        } catch (error) {
            console.error('Failed to update metadata', error);
            alert('Failed to save changes');
        }
    };

    if (loading) return <div className="p-8">Loading...</div>;

    return (
        <div className="p-8 max-w-6xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Admin Panel</h1>
                    <p className="text-muted-foreground mt-1">Manage system configurations and dropdown lists</p>
                </div>
                <a href="/" className="text-slate-500 hover:text-slate-900 font-medium">← Back to Dashboard</a>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                {/* Departments Manager */}
                <Card>
                    <CardHeader>
                        <CardTitle>Departments</CardTitle>
                        <CardDescription>Manage the list of available departments</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <form onSubmit={handleAddDept} className="flex gap-2">
                            <Input
                                value={newDept}
                                onChange={e => setNewDept(e.target.value)}
                                placeholder="New Department Name"
                            />
                            <Button type="submit" disabled={!newDept.trim()}>Add</Button>
                        </form>
                        <div className="border rounded-md divide-y">
                            {departments.map(dept => (
                                <div key={dept} className="p-3 flex justify-between items-center hover:bg-slate-50">
                                    <span>{dept}</span>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="text-red-500 hover:text-red-700"
                                        onClick={() => handleRemoveDept(dept)}
                                    >
                                        Remove
                                    </Button>
                                </div>
                            ))}
                            {departments.length === 0 && <div className="p-3 text-sm text-muted-foreground">No departments found</div>}
                        </div>
                    </CardContent>
                </Card>

                {/* Categories Manager */}
                <Card>
                    <CardHeader>
                        <CardTitle>Account Categories</CardTitle>
                        <CardDescription>Manage expense categories</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <form onSubmit={handleAddCat} className="flex gap-2">
                            <Input
                                value={newCat}
                                onChange={e => setNewCat(e.target.value)}
                                placeholder="New Category Name"
                            />
                            <Button type="submit" disabled={!newCat.trim()}>Add</Button>
                        </form>
                        <div className="border rounded-md divide-y">
                            {categories.map(cat => (
                                <div key={cat} className="p-3 flex justify-between items-center hover:bg-slate-50">
                                    <span>{cat}</span>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="text-red-500 hover:text-red-700"
                                        onClick={() => handleRemoveCat(cat)}
                                    >
                                        Remove
                                    </Button>
                                </div>
                            ))}
                            {categories.length === 0 && <div className="p-3 text-sm text-muted-foreground">No categories found</div>}
                        </div>
                    </CardContent>
                </Card>

                {/* Users Manager */}
                <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle>User Management</CardTitle>
                        <CardDescription>Manage team access and roles.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <form onSubmit={handleAddUser} className="flex gap-2 items-end">
                            <div className="grid gap-2 flex-1">
                                <Label htmlFor="u-name">Name</Label>
                                <Input
                                    id="u-name"
                                    value={newUser.name}
                                    onChange={e => setNewUser({ ...newUser, name: e.target.value })}
                                    placeholder="John Doe"
                                />
                            </div>
                            <div className="grid gap-2 flex-1">
                                <Label htmlFor="u-email">Email</Label>
                                <Input
                                    id="u-email"
                                    type="email"
                                    value={newUser.email}
                                    onChange={e => setNewUser({ ...newUser, email: e.target.value })}
                                    placeholder="john@example.com"
                                />
                            </div>
                            <div className="grid gap-2 w-32">
                                <Label htmlFor="u-role">Role</Label>
                                <select
                                    id="u-role"
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    value={newUser.role}
                                    onChange={e => setNewUser({ ...newUser, role: e.target.value })}
                                >
                                    <option value="Viewer">Viewer</option>
                                    <option value="Editor">Editor</option>
                                    <option value="Admin">Admin</option>
                                </select>
                            </div>
                            <Button type="submit" disabled={!newUser.name || !newUser.email}>Add User</Button>
                        </form>

                        <div className="border rounded-md divide-y">
                            <div className="grid grid-cols-4 p-3 bg-slate-50 font-medium text-sm">
                                <span>Name</span>
                                <span>Email</span>
                                <span>Role</span>
                                <span className="text-right">Actions</span>
                            </div>
                            {users.map(user => (
                                <div key={user.id} className="grid grid-cols-4 p-3 items-center text-sm">
                                    <span className="font-medium">{user.name}</span>
                                    <span className="text-slate-500">{user.email}</span>
                                    <span>
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${user.role === 'Admin' ? 'bg-purple-100 text-purple-700' :
                                            user.role === 'Editor' ? 'bg-blue-100 text-blue-700' :
                                                'bg-gray-100 text-gray-700'
                                            }`}>
                                            {user.role}
                                        </span>
                                    </span>
                                    <div className="text-right">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="text-red-500 hover:text-red-700 h-8"
                                            onClick={() => handleRemoveUser(user.id)}
                                        >
                                            Remove
                                        </Button>
                                    </div>
                                </div>
                            ))}
                            {users.length === 0 && <div className="p-4 text-center text-muted-foreground">No users found.</div>}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Audit Logging</CardTitle>
                        <CardDescription>View system history and changes</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="p-4 bg-slate-50 rounded-md mb-4 border">
                            <div className="text-sm font-medium text-slate-700">Security & Compliance</div>
                            <div className="text-xs text-slate-500 mt-1">
                                Track all changes to expenses, users, and settings.
                            </div>
                        </div>
                        <a href="/admin/audit">
                            <Button variant="outline" className="w-full">View Logs</Button>
                        </a>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
