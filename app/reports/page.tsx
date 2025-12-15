import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getCategorySpendSummary, getVendorSpendSummary } from '@/lib/logic';
import { CategorySpendChart } from '@/components/reports-charts';
import { db } from '@/lib/db';

export default function ReportsPage() {
    const categoryData = getCategorySpendSummary();
    const vendorData = getVendorSpendSummary();
    const allExpenses = db.getExpenses();

    // Calculate total spend
    const totalSpend = categoryData.reduce((sum, item) => sum + item.value, 0);

    return (
        <div className="p-8 max-w-6xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Analytics & Reports</h1>
                    <p className="text-muted-foreground mt-1">Deep dive into spending patterns and ROI</p>
                </div>
                <div className="flex gap-2 items-center">
                    {/* CSV Download Link (Mock function for MVP, can be real API) */}
                    <a href="/api/expenses" download="expenses.json" target="_blank">
                        <Button variant="outline">
                            ⬇ Export JSON
                        </Button>
                    </a>
                    <a href="/" className="ml-4 text-slate-500 hover:text-slate-900 font-medium">← Dashboard</a>
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                {/* Category Breakdown */}
                <Card>
                    <CardHeader>
                        <CardTitle>Spend by Category</CardTitle>
                        <CardDescription>Distribution of budget across different areas</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <CategorySpendChart data={categoryData} />
                    </CardContent>
                </Card>

                {/* Top Vendors */}
                <Card>
                    <CardHeader>
                        <CardTitle>Top Vendors</CardTitle>
                        <CardDescription>Highest spending vendor relationships</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {vendorData.map((vendor, i) => (
                                <div key={vendor.name} className="flex items-center justify-between p-2 border-b last:border-0">
                                    <div className="flex items-center gap-3">
                                        <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
                                            {i + 1}
                                        </div>
                                        <span className="font-medium">{vendor.name}</span>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="font-bold">${vendor.value.toLocaleString()}</span>
                                        <div className="w-20 bg-gray-100 rounded-full h-2 overflow-hidden">
                                            <div
                                                className="bg-blue-600 h-full"
                                                style={{ width: `${(vendor.value / totalSpend) * 100}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Detailed Expense List Preview */}
            <Card>
                <CardHeader>
                    <CardTitle>Detailed Expense Log</CardTitle>
                    <CardDescription>Recent transaction activity</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 text-slate-600 font-medium">
                                <tr>
                                    <th className="p-3">Vendor</th>
                                    <th className="p-3">Category</th>
                                    <th className="p-3">Department</th>
                                    <th className="p-3">Contract End</th>
                                    <th className="p-3 text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {allExpenses.slice(0, 10).map(expense => (
                                    <tr key={expense.id} className="hover:bg-slate-50">
                                        <td className="p-3 font-medium">{expense.vendorName}</td>
                                        <td className="p-3 text-slate-500">{expense.accountCategory}</td>
                                        <td className="p-3 text-slate-500">{expense.department}</td>
                                        <td className="p-3 text-slate-500">{expense.contractEndDate}</td>
                                        <td className="p-3 text-right">
                                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${expense.renewalStatus === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                                                }`}>
                                                {expense.renewalStatus}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
