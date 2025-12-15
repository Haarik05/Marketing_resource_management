'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useRouter, useSearchParams } from 'next/navigation';

export default function AddExpensePage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const editId = searchParams.get('id');
    const isEditMode = !!editId;

    const [formData, setFormData] = useState({
        vendorName: '',
        accountCategory: '',
        department: '',
        description: '',
        keepRemoveDecision: 'Keep',
        contractEndDate: '',
        amount: '',
        expenseDate: '',
        scenario: 'Actuals',
        numberOfMonths: '12',
        autoRenewal: false
    });

    const [loading, setLoading] = useState(false);

    const [departments, setDepartments] = useState<string[]>([]);
    const [categories, setCategories] = useState<string[]>([]);

    useEffect(() => {
        // Fetch metadata
        fetch('/api/metadata')
            .then(res => res.json())
            .then(data => {
                setDepartments(data.departments || []);
                setCategories(data.categories || []);
            });

        if (editId) {
            // Fetch expense data for editing
            fetch('/api/expenses')
                .then(res => res.json())
                .then(data => {
                    const expense = data.expenses?.find((e: any) => e.id === editId);
                    if (expense) {
                        setFormData({
                            vendorName: expense.vendorName || '',
                            accountCategory: expense.accountCategory || '',
                            department: expense.department || '',
                            description: expense.description || '',
                            keepRemoveDecision: expense.keepRemoveDecision || 'Keep',
                            contractEndDate: expense.contractEndDate || '',
                            amount: expense.amount ? expense.amount.toFixed(2) : '',
                            expenseDate: expense.expenseDate || '',
                            scenario: 'Actuals', // Default or infer if we added it to expense object
                            numberOfMonths: expense.numberOfMonths?.toString() || '12',
                            autoRenewal: expense.autoRenewal || false
                        });
                    }
                });
        }
    }, [editId]);

    const handleSubmit = async (e: React.FormEvent, saveAndBack: boolean = false) => {
        e.preventDefault();
        setLoading(true);

        try {
            const url = isEditMode ? `/api/expenses?id=${editId}` : '/api/expenses';
            const method = isEditMode ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            if (response.ok) {
                alert(isEditMode ? 'Expense updated successfully!' : 'Expense added successfully!');
                if (saveAndBack) {
                    router.push('/');
                } else {
                    router.push('/manage-expenses');
                }
                router.refresh();
            } else {
                alert(isEditMode ? 'Failed to update expense' : 'Failed to add expense');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Error saving expense');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    return (
        <div className="p-8 max-w-4xl mx-auto">
            {/* ... header ... */}
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                        {isEditMode ? 'Edit Expense' : 'Add New Expense'}
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        {isEditMode ? 'Update vendor and spending details' : 'Enter vendor and spending details'}
                    </p>
                </div>
                <a href="/" className="text-slate-500 hover:text-slate-900 font-medium">← Back to Dashboard</a>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Expense Information</CardTitle>
                    <CardDescription>Fill in the details below to add a new expense entry</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="vendorName">Vendor Name *</Label>
                                <Input
                                    id="vendorName"
                                    name="vendorName"
                                    value={formData.vendorName}
                                    onChange={handleChange}
                                    required
                                    placeholder="e.g., Google Ads"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="department">Department *</Label>
                                <select
                                    id="department"
                                    name="department"
                                    value={formData.department}
                                    onChange={handleChange}
                                    required
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                >
                                    <option value="">Select Department</option>
                                    {departments.map(d => (
                                        <option key={d} value={d}>{d}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="accountCategory">Account Category</Label>
                                <select
                                    id="accountCategory"
                                    name="accountCategory"
                                    value={formData.accountCategory}
                                    onChange={handleChange}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                >
                                    <option value="">Select Category</option>
                                    {categories.map(c => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">Description</Label>
                                <Input
                                    id="description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="What is this expense for?"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="amount">Total Amount ($) *</Label>
                                <Input
                                    id="amount"
                                    name="amount"
                                    type="number"
                                    step="0.01"
                                    value={formData.amount}
                                    onChange={handleChange}
                                    required
                                    placeholder="0.00"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="expenseDate">Expense Date *</Label>
                                <Input
                                    id="expenseDate"
                                    name="expenseDate"
                                    type="date"
                                    value={formData.expenseDate}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="numberOfMonths">Number of Months *</Label>
                                <Input
                                    id="numberOfMonths"
                                    name="numberOfMonths"
                                    type="number"
                                    min="1"
                                    max="12"
                                    value={formData.numberOfMonths}
                                    onChange={handleChange}
                                    required
                                    placeholder="12"
                                />
                                <p className="text-xs text-muted-foreground">
                                    {formData.amount && formData.numberOfMonths ?
                                        `$${(parseFloat(formData.amount) / parseInt(formData.numberOfMonths)).toFixed(2)}/month for ${formData.numberOfMonths} months`
                                        : 'Amount will be divided across months'}
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="keepRemoveDecision">Keep/Remove Decision</Label>
                                <select
                                    id="keepRemoveDecision"
                                    name="keepRemoveDecision"
                                    value={formData.keepRemoveDecision}
                                    onChange={handleChange}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                >
                                    <option value="Keep">Keep</option>
                                    <option value="Remove">Remove</option>
                                    <option value="Watchlist">Watchlist</option>
                                    <option value="TBD">TBD</option>
                                </select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="contractEndDate">Contract End Date</Label>
                                <Input
                                    id="contractEndDate"
                                    name="contractEndDate"
                                    type="date"
                                    value={formData.contractEndDate}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center space-x-2">
                                    <input
                                        type="checkbox"
                                        id="autoRenewal"
                                        name="autoRenewal"
                                        checked={formData.autoRenewal || false}
                                        onChange={(e) => setFormData({ ...formData, autoRenewal: e.target.checked })}
                                        className="w-4 h-4 rounded border-gray-300"
                                    />
                                    <Label htmlFor="autoRenewal" className="font-normal cursor-pointer">
                                        Auto-Renewal Contract
                                    </Label>
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Check if this contract automatically renews
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="scenario">Expense Type</Label>
                                <select
                                    id="scenario"
                                    name="scenario"
                                    value={formData.scenario}
                                    onChange={handleChange}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                >
                                    <option value="Actuals">Actual Spend</option>
                                    <option value="Budget_Fixed">Budget</option>
                                    <option value="Committed">Committed</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex gap-3 pt-6 border-t">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => router.push('/manage-expenses')}
                                className="flex-1"
                            >
                                ← Back
                            </Button>
                            <Button
                                type="submit"
                                onClick={(e) => handleSubmit(e, false)}
                                disabled={loading}
                                className="flex-1"
                            >
                                {loading ? 'Saving...' : (isEditMode ? 'Update' : 'Save')}
                            </Button>
                            <Button
                                type="button"
                                onClick={(e) => handleSubmit(e as any, true)}
                                disabled={loading}
                                className="flex-1"
                            >
                                {isEditMode ? 'Update & Back' : 'Save & Back'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
