'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export default function ManageExpensesPage() {
    const router = useRouter();
    const [expenses, setExpenses] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/expenses')
            .then(res => res.json())
            .then(data => {
                setExpenses(data.expenses || []);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this expense?')) return;

        try {
            const response = await fetch(`/api/expenses?id=${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                setExpenses(expenses.filter(e => e.id !== id));
                alert('Expense deleted successfully');
            }
        } catch (error) {
            console.error('Error deleting expense:', error);
            alert('Failed to delete expense');
        }
    };

    return (
        <div className="p-8">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Manage Expenses</h1>
                    <p className="text-muted-foreground mt-1">View and edit your vendor contracts</p>
                </div>
                <div className="flex gap-2">
                    <a href="/" className="flex items-center text-slate-500 hover:text-slate-900 font-medium px-4">← Dashboard</a>
                    <Button onClick={() => router.push('/add-expense')}>+ Add New</Button>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>All Expenses</CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <p>Loading...</p>
                    ) : expenses.length === 0 ? (
                        <p className="text-muted-foreground">No expenses yet. Add your first expense!</p>
                    ) : (
                        <div className="space-y-4">
                            {expenses.map((expense) => (
                                <div
                                    key={expense.id}
                                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50"
                                >
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-lg">{expense.vendorName}</h3>
                                        <p className="text-sm text-muted-foreground">{expense.department}</p>
                                        <p className="text-xs text-muted-foreground mt-1">{expense.description}</p>
                                        {expense.contractEndDate && (
                                            <p className="text-xs text-orange-600 mt-1">
                                                Contract ends: {new Date(expense.contractEndDate).toLocaleDateString()}
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${expense.keepRemoveDecision === 'Keep' ? 'bg-green-100 text-green-700' :
                                            expense.keepRemoveDecision === 'Remove' ? 'bg-red-100 text-red-700' :
                                                expense.keepRemoveDecision === 'Watchlist' ? 'bg-orange-100 text-orange-700' :
                                                    'bg-gray-100 text-gray-700'
                                            }`}>
                                            {expense.keepRemoveDecision}
                                        </span>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => router.push(`/add-expense?id=${expense.id}`)}
                                        >
                                            Edit
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => handleDelete(expense.id)}
                                        >
                                            Delete
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
