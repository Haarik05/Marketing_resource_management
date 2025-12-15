import { db } from './db';
import { FinancialLedger, LedgerScenario } from '../types';

export const getFinancialSummary = () => {
    const expenses = db.getExpenses();
    const ledger = db.getLedger();
    const transfers = db.getTransfers();
    const data = db.getRawData();
    const settings = data.settings || { totalBudget: 0, departmentBudgets: {} };

    // 1. Calculate Aggregates
    const totalBudget = settings.totalBudget || 0;
    let totalActuals = 0;
    let totalCommitted = 0;

    const budgetByDept: Record<string, number> = {};
    const actualsByDept: Record<string, number> = {};

    // Initialize allocations from settings
    if (settings.departmentBudgets) {
        Object.entries(settings.departmentBudgets).forEach(([dept, amount]) => {
            budgetByDept[dept] = amount as number; // Safe cast as we know the structure
        });
    }

    ledger.forEach(entry => {
        const expense = expenses.find(e => e.id === entry.expenseId);
        if (!expense) return;

        // Initialize Dept if not present
        if (!actualsByDept[expense.department]) actualsByDept[expense.department] = 0;

        if (entry.scenario === 'Actuals') {
            totalActuals += entry.amount;
            actualsByDept[expense.department] += entry.amount;
        } else if (entry.scenario === 'Committed') {
            totalCommitted += entry.amount;
        }
    });

    // 2. Apply Transfers (Budget Fluidity)
    transfers.forEach(transfer => {
        // From Dept (Debit)
        if (budgetByDept[transfer.fromDepartment]) {
            budgetByDept[transfer.fromDepartment] -= transfer.amount;
        }
        // To Dept (Credit)
        if (!budgetByDept[transfer.toDepartment]) budgetByDept[transfer.toDepartment] = 0;
        budgetByDept[transfer.toDepartment] += transfer.amount;
    });

    const utilizedPct = totalBudget > 0 ? ((totalActuals + totalCommitted) / totalBudget) : 0;

    return {
        totalBudget,
        totalActuals,
        totalCommitted,
        availableBalance: totalBudget - (totalActuals + totalCommitted),
        budgetByDept,
        actualsByDept,
        utilizedPct
    };
};

export const getMonthlyBurnRate = () => {
    const ledger = db.getLedger();
    // Filter for actuals, group by month, average
    // Since we likely don't have actuals yet in the mock, this might return 0.
    // For demo purposes, we might want to project the "Budget" as burn rate if Actuals are 0
    // But let's stick to logic: Burn Rate = Avg Monthly Actuals.

    const actuals = ledger.filter(l => l.scenario === 'Actuals');
    if (actuals.length === 0) return 0;

    // Logic implementation...
    return 0; // Placeholder until we have actual data
};

export const getSpendingVelocity = () => {
    // Return data aimed for the Line Chart (Actuals vs Budget over time)
    const ledger = db.getLedger();

    // Define months for the chart
    const monthLabels = [
        { label: 'Jan', yearMonth: '2026-01' },
        { label: 'Feb', yearMonth: '2026-02' },
        { label: 'Mar', yearMonth: '2026-03' },
        { label: 'Apr', yearMonth: '2026-04' },
        { label: 'May', yearMonth: '2026-05' },
        { label: 'Jun', yearMonth: '2026-06' },
        { label: 'Jul', yearMonth: '2026-07' },
        { label: 'Aug', yearMonth: '2026-08' },
        { label: 'Sep', yearMonth: '2026-09' },
        { label: 'Oct', yearMonth: '2026-10' },
        { label: 'Nov', yearMonth: '2026-11' },
        { label: 'Dec', yearMonth: '2026-12' }
    ];

    const data = monthLabels.map(({ label, yearMonth }) => {
        // Match any date in the same year-month (e.g., all dates starting with '2026-01')
        const monthLedger = ledger.filter(l => l.date && l.date.startsWith(yearMonth));

        // Sum up actuals and budget for this month
        const actuals = monthLedger
            .filter(l => l.scenario === 'Actuals')
            .reduce((sum, l) => sum + l.amount, 0);
        const budget = monthLedger
            .filter(l => l.scenario === 'Budget_Fixed')
            .reduce((sum, l) => sum + l.amount, 0);

        return {
            date: label, // Use short month name for x-axis
            Budget: budget || actuals, // Show actuals as budget if no budget data
            Actuals: actuals
        };
    });

    return data;
};

export const getCategorySpendSummary = () => {
    const expenses = db.getExpenses();
    const ledger = db.getLedger();

    const categoryMap: { [key: string]: number } = {};

    expenses.forEach(expense => {
        const cat = expense.accountCategory || 'Uncategorized';
        const expenseLedger = ledger.filter(l => l.expenseId === expense.id && l.scenario === 'Actuals');
        const spend = expenseLedger.reduce((sum, l) => sum + l.amount, 0);

        categoryMap[cat] = (categoryMap[cat] || 0) + spend;
    });

    return Object.entries(categoryMap)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);
};

export const getVendorSpendSummary = () => {
    const expenses = db.getExpenses();
    const ledger = db.getLedger();

    const vendorMap: { [key: string]: number } = {};

    expenses.forEach(expense => {
        const vendor = expense.vendorName || 'Unknown';
        const expenseLedger = ledger.filter(l => l.expenseId === expense.id && l.scenario === 'Actuals');
        const spend = expenseLedger.reduce((sum, l) => sum + l.amount, 0);

        vendorMap[vendor] = (vendorMap[vendor] || 0) + spend;
    });

    return Object.entries(vendorMap)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 10); // Top 10
};
