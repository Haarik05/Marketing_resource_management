'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
    const router = useRouter();
    const [totalBudget, setTotalBudget] = useState('');
    const [deptBudgets, setDeptBudgets] = useState<{ [key: string]: number }>({});
    const [loading, setLoading] = useState(true); // Set initial loading to true
    const [departments, setDepartments] = useState<string[]>([]);

    useEffect(() => {
        // Fetch settings and metadata
        Promise.all([
            fetch('/api/settings').then(res => res.json()),
            fetch('/api/metadata').then(res => res.json())
        ]).then(([settingsData, metadataData]) => {
            setTotalBudget(settingsData.totalBudget?.toString() || '');
            setDeptBudgets(settingsData.departmentBudgets || {});
            setDepartments(metadataData.departments || []);
            setLoading(false);
        })
            .catch(err => {
                console.error('Error fetching initial data:', err);
                setLoading(false); // Ensure loading is false even on error
            });
    }, []);

    const handleDeptBudgetChange = (dept: string, val: string) => {
        setDeptBudgets(prev => ({
            ...prev,
            [dept]: parseFloat(val) || 0
        }));
    };

    const allocatedAmount = Object.values(deptBudgets).reduce((sum, val) => sum + val, 0);
    const totalBudgetNum = parseFloat(totalBudget) || 0;
    const unallocated = totalBudgetNum - allocatedAmount;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await fetch('/api/settings', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    totalBudget: totalBudgetNum,
                    departmentBudgets: deptBudgets
                }),
            });

            if (response.ok) {
                alert('Settings updated successfully!');
                router.push('/');
                router.refresh();
            } else {
                alert('Failed to update settings');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Error updating settings');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Settings</h1>
                    <p className="text-muted-foreground mt-1">Configure your annual budget and department allocations</p>
                </div>
                <a href="/" className="text-slate-500 hover:text-slate-900 font-medium">← Back to Dashboard</a>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Budget Management</CardTitle>
                    <CardDescription>
                        Set your total marketing budget and allocate to departments.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-8">
                        {/* Total Budget */}
                        <div className="space-y-2">
                            <Label htmlFor="budget" className="text-lg">Total Annual Budget ($) *</Label>
                            <Input
                                id="budget"
                                name="budget"
                                type="number"
                                step="0.01"
                                value={totalBudget}
                                onChange={(e) => setTotalBudget(e.target.value)}
                                required
                                placeholder="1000000"
                                className="text-lg"
                            />
                        </div>

                        {/* Allocation Summary */}
                        <div className="grid grid-cols-3 gap-4 p-4 bg-slate-50 rounded-lg border">
                            <div className="text-center">
                                <div className="text-sm text-slate-500">Total Budget</div>
                                <div className="font-bold text-lg">${totalBudgetNum.toLocaleString()}</div>
                            </div>
                            <div className="text-center">
                                <div className="text-sm text-slate-500">Allocated</div>
                                <div className="font-bold text-lg text-blue-600">${allocatedAmount.toLocaleString()}</div>
                            </div>
                            <div className="text-center">
                                <div className="text-sm text-slate-500">Unallocated</div>
                                <div className={`font-bold text-lg ${unallocated < 0 ? 'text-red-600' : 'text-green-600'}`}>
                                    ${unallocated.toLocaleString()}
                                </div>
                            </div>
                        </div>

                        {/* Department Budgets */}
                        <div>
                            <h3 className="text-md font-semibold mb-4">Department Allocations</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {departments.map(dept => (
                                    <div key={dept} className="space-y-2">
                                        <Label htmlFor={`dept-${dept}`}>{dept}</Label>
                                        <Input
                                            id={`dept-${dept}`}
                                            type="number"
                                            value={deptBudgets[dept] || ''}
                                            onChange={(e) => handleDeptBudgetChange(dept, e.target.value)}
                                            placeholder="0"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex gap-3 pt-4 border-t">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => router.push('/')}
                                className="flex-1"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={loading}
                                className="flex-1"
                            >
                                {loading ? 'Saving...' : 'Save Configuration'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
