import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { getFinancialSummary, getSpendingVelocity } from '@/lib/logic';
import { getExpiringContracts, getDepartmentBudgetSummary } from '@/lib/renewals';
import { SpendingVelocityChart, BalanceChart } from '@/components/dashboard-charts';
import { db } from '@/lib/db';
import { DashboardActions } from '@/components/DashboardActions';

export default function DashboardPage() {
  const summary = { ...getFinancialSummary(), ledger: db.getLedger() };
  const velocityData = getSpendingVelocity();
  const expiringContracts = getExpiringContracts(90);
  const deptBudgets = getDepartmentBudgetSummary();

  // Formatting helper
  const fmt = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
  const pct = (n: number) => new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 }).format(n);

  // Calculate utilized %
  const utilizedPct = (summary.totalActuals + summary.totalCommitted) / summary.totalBudget;

  return (
    <div className="p-8 space-y-8 bg-gray-50/50 min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">RevOps Command Center</h1>
          <p className="text-muted-foreground mt-1">Marketing Resource Management • 2026 Overview</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-right px-4 py-2 bg-slate-100 rounded-md">
            <div className="text-xs text-slate-600">Total Budget</div>
            <div className="text-lg font-bold">{fmt(summary.totalBudget)}</div>
            <div className="text-xs text-slate-600">
              Remaining: {fmt(summary.availableBalance > 0 ? summary.availableBalance : 0)}
            </div>
          </div>
          <a href="/settings">
            <button className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors">
              ⚙️ Settings
            </button>
          </a>
          <a href="/admin">
            <button className="px-4 py-2 bg-slate-800 text-white rounded-md hover:bg-slate-900 transition-colors">
              🛠️ Admin
            </button>
          </a>
          <a href="/reports">
            <button className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors">
              📊 Reports
            </button>
          </a>
          <a href="/manage-expenses">
            <button className="px-4 py-2 bg-slate-600 text-white rounded-md hover:bg-slate-700 transition-colors">
              Manage Expenses
            </button>
          </a>

          <DashboardActions departments={deptBudgets.map(d => d.department)} />

          <a href="/integrations">
            <button className="px-4 py-2 bg-slate-100 text-slate-800 rounded-md hover:bg-slate-200 transition-colors">
              🔌 Integrations
            </button>
          </a>
          <a href="/planning">
            <button className="px-4 py-2 bg-slate-100 text-slate-800 rounded-md hover:bg-slate-200 transition-colors">
              📅 Planning
            </button>
          </a>
          <span className="text-sm text-slate-500">Last Synced: Just now</span>
        </div>
      </div>

      {/* PRIORITY ALERT: Contracts Expiring in 90 Days */}
      {
        expiringContracts.length > 0 && (
          <Card className="border-l-4 border-l-red-500 bg-red-50/50 shadow-md">
            <CardHeader>
              <CardTitle className="text-red-900 flex items-center gap-2">
                🚨 {expiringContracts.length} Contract{expiringContracts.length > 1 ? 's' : ''} Expiring in Next 90 Days
              </CardTitle>
              <CardDescription className="text-red-700">
                Action required - Review and decide: Keep, Remove, or Watchlist
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {expiringContracts.slice(0, 5).map(contract => {
                  const daysUntil = Math.ceil((new Date(contract.contractEndDate!).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                  return (
                    <div key={contract.id} className="flex items-center justify-between p-3 bg-white rounded-md border">
                      <div>
                        <span className="font-semibold">{contract.vendorName}</span>
                        <span className="text-sm text-muted-foreground ml-2">• {contract.department}</span>
                        {contract.autoRenewal && (
                          <span className="ml-2 px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded">Auto-Renew</span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`text-sm font-medium ${daysUntil <= 30 ? 'text-red-600' :
                          daysUntil <= 60 ? 'text-orange-600' :
                            'text-yellow-600'
                          }`}>
                          {daysUntil} days
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(contract.contractEndDate!).toLocaleDateString()}
                        </span>
                        <a href={`/add-expense?id=${contract.id}`}>
                          <button className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700">
                            Review
                          </button>
                        </a>
                      </div>
                    </div>
                  );
                })}
                {expiringContracts.length > 5 && (
                  <a href="/renewals" className="block text-center text-sm text-blue-600 hover:underline pt-2">
                    View all {expiringContracts.length} expiring contracts →
                  </a>
                )}
              </div>
            </CardContent>
          </Card>
        )
      }

      {/* Department Budget Status */}
      {
        deptBudgets.length > 0 && (
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Department Budget Health</CardTitle>
              <CardDescription>Allocated vs Spent + Committed by Department</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {deptBudgets.map(dept => (
                  <div key={dept.department} className={`p-4 rounded-lg border-2 ${dept.status === 'danger' ? 'border-red-500 bg-red-50' :
                    dept.status === 'warning' ? 'border-orange-500 bg-orange-50' :
                      'border-green-500 bg-green-50'
                    }`}>
                    <div className="font-semibold text-lg mb-2">{dept.department}</div>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Allocated:</span>
                        <span className="font-medium">{fmt(dept.allocated)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Spent:</span>
                        <span>{fmt(dept.spent)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Committed:</span>
                        <span>{fmt(dept.committed)}</span>
                      </div>
                      <div className="flex justify-between font-semibold pt-2 border-t">
                        <span>Remaining:</span>
                        <span className={dept.remaining < 0 ? 'text-red-600' : 'text-green-600'}>
                          {fmt(dept.remaining)}
                        </span>
                      </div>
                      <div className="pt-2">
                        <div className="flex justify-between text-xs mb-1">
                          <span>Utilization</span>
                          <span className="font-medium">{dept.utilization.toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${dept.status === 'danger' ? 'bg-red-600' :
                              dept.status === 'warning' ? 'bg-orange-600' :
                                'bg-green-600'
                              }`}
                            style={{ width: `${Math.min(dept.utilization, 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )
      }

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-blue-600 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">2026 Budget</CardTitle>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              className="h-4 w-4 text-muted-foreground"
            >
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{fmt(summary.totalBudget)}</div>
            <p className="text-xs text-muted-foreground">Fixed Annual Budget</p>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">2026 Spend</CardTitle>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              className="h-4 w-4 text-muted-foreground"
            >
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{fmt(summary.totalActuals)}</div>
            <p className="text-xs text-muted-foreground">Total Actual Spend</p>
          </CardContent>
        </Card>
        <Card className="shadow-sm border-l-4 border-l-orange-400">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">The Float</CardTitle>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              className="h-4 w-4 text-muted-foreground"
            >
              <rect width="20" height="14" x="2" y="5" rx="2" />
              <line x1="2" x2="22" y1="10" y2="10" />
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{fmt(summary.totalCommitted)}</div>
            <p className="text-xs text-muted-foreground">Committed, Not Invoiced</p>
          </CardContent>
        </Card>
        <Card className="shadow-sm border-l-4 border-l-emerald-500 bg-emerald-50/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-emerald-900">True Balance</CardTitle>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              className="h-4 w-4 text-emerald-600"
            >
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-900">{fmt(summary.availableBalance)}</div>
            <p className="text-xs text-emerald-700">Remaining to Spend</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Spending Velocity Chart */}
        <Card className="col-span-4 shadow-sm">
          <CardHeader>
            <CardTitle>Month Over Month Spend</CardTitle>
            <CardDescription>
              FY2026 Spending Trend • Monthly Avg: {fmt(summary.totalActuals / 12)}
            </CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <SpendingVelocityChart data={velocityData} />
          </CardContent>
        </Card>

        {/* Department Balance Bar Chart */}
        <Card className="col-span-3 shadow-sm">
          <CardHeader>
            <CardTitle>Spend by Type vs Budget</CardTitle>
            <CardDescription>
              Overall Utilized: {pct(utilizedPct)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(summary.budgetByDept).map(([dept, budget]) => {
                const actuals = summary.actualsByDept[dept] || 0;
                const percent = budget > 0 ? (actuals / budget) * 100 : 0;
                return (
                  <div key={dept} className="flex flex-col space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-slate-700">{dept}</span>
                      <span className="text-muted-foreground">{pct(actuals / budget)}</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full"
                        style={{ width: `${Math.min(percent, 100)}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{fmt(actuals)}</span>
                      <span>{fmt(budget)}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quarterly Spend Consolidation */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Quarterly Spend Consolidation</CardTitle>
          <CardDescription>2026 Spending by Quarter</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-semibold text-sm">Quarter</th>
                  <th className="text-right py-3 px-4 font-semibold text-sm">Actual Spend</th>
                  <th className="text-right py-3 px-4 font-semibold text-sm">Budget</th>
                  <th className="text-right py-3 px-4 font-semibold text-sm">Committed</th>
                  <th className="text-right py-3 px-4 font-semibold text-sm">Total</th>
                  <th className="text-right py-3 px-4 font-semibold text-sm">Utilization</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { q: 'Q1 2026', months: ['01', '02', '03'] },
                  { q: 'Q2 2026', months: ['04', '05', '06'] },
                  { q: 'Q3 2026', months: ['07', '08', '09'] },
                  { q: 'Q4 2026', months: ['10', '11', '12'] }
                ].map(({ q, months }) => {
                  const quarterLedger = summary.ledger?.filter((l: any) =>
                    l.date && months.some((m: string) => l.date.startsWith(`2026-${m}`))
                  ) || [];

                  const actuals = quarterLedger
                    .filter((l: any) => l.scenario === 'Actuals')
                    .reduce((sum: number, l: any) => sum + l.amount, 0);

                  const budget = summary.totalBudget / 4;

                  const committed = quarterLedger
                    .filter((l: any) => l.scenario === 'Committed')
                    .reduce((sum: number, l: any) => sum + l.amount, 0);

                  const total = actuals + committed;
                  const utilization = budget > 0 ? (total / budget) * 100 : 0;

                  return (
                    <tr key={q} className="border-b hover:bg-slate-50">
                      <td className="py-3 px-4 font-medium">{q}</td>
                      <td className="py-3 px-4 text-right">{fmt(actuals)}</td>
                      <td className="py-3 px-4 text-right text-muted-foreground">{fmt(budget)}</td>
                      <td className="py-3 px-4 text-right">{fmt(committed)}</td>
                      <td className="py-3 px-4 text-right font-semibold">{fmt(total)}</td>
                      <td className="py-3 px-4 text-right">
                        <span className={`font-medium ${utilization > 100 ? 'text-red-600' :
                          utilization > 80 ? 'text-orange-600' :
                            'text-green-600'
                          }`}>
                          {utilization.toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

    </div >
  );
}
