import { db } from './db';

export const getExpiringContracts = (daysAhead: number = 90) => {
    const expenses = db.getExpenses();
    const today = new Date();
    const futureDate = new Date();
    futureDate.setDate(today.getDate() + daysAhead);

    const expiring = expenses.filter(expense => {
        if (!expense.contractEndDate) return false;

        const endDate = new Date(expense.contractEndDate);
        return endDate >= today && endDate <= futureDate;
    });

    // Sort by date (earliest first)
    expiring.sort((a, b) => {
        const dateA = new Date(a.contractEndDate!).getTime();
        const dateB = new Date(b.contractEndDate!).getTime();
        return dateA - dateB;
    });

    return expiring;
};

export const getDepartmentBudgetSummary = () => {
    const expenses = db.getExpenses();
    const ledger = db.getLedger();
    const data = db.getRawData();
    const settings = data.settings || { totalBudget: 0, departmentBudgets: {} };

    // Get department budgets (if set, otherwise use even distribution)
    const deptBudgets = settings.departmentBudgets || {};
    const departments = [...new Set(expenses.map(e => e.department))];

    const summary = departments.map(dept => {
        // Calculate spent for this department
        const deptExpenseIds = expenses
            .filter(e => e.department === dept)
            .map(e => e.id);

        const spent = ledger
            .filter(l => deptExpenseIds.includes(l.expenseId) && l.scenario === 'Actuals')
            .reduce((sum, l) => sum + l.amount, 0);

        const committed = ledger
            .filter(l => deptExpenseIds.includes(l.expenseId) && l.scenario === 'Committed')
            .reduce((sum, l) => sum + l.amount, 0);

        const allocated = deptBudgets[dept] || 0;
        const remaining = allocated - (spent + committed);
        const utilization = allocated > 0 ? ((spent + committed) / allocated) * 100 : 0;

        // Determine status color
        let status: 'good' | 'warning' | 'danger' = 'good';
        if (utilization >= 100) status = 'danger';
        else if (utilization >= 80) status = 'warning';

        return {
            department: dept,
            allocated,
            spent,
            committed,
            remaining,
            utilization,
            status
        };
    });

    return summary;
};

export const predictBudgetOverrun = (department?: string) => {
    const ledger = db.getLedger();
    const expenses = db.getExpenses();
    const data = db.getRawData();
    const settings = data.settings || { totalBudget: 0, departmentBudgets: {} };

    // Get monthly spend trend
    const monthlySpend: { [month: string]: number } = {};

    ledger.filter(l => l.scenario === 'Actuals').forEach(entry => {
        if (department) {
            const expense = expenses.find(e => e.id === entry.expenseId);
            if (expense?.department !== department) return;
        }

        const month = entry.date.substring(0, 7); // YYYY-MM
        monthlySpend[month] = (monthlySpend[month] || 0) + entry.amount;
    });

    const months = Object.keys(monthlySpend).sort();
    if (months.length < 2) return null; // Need at least 2 months of data

    // Calculate average monthly spend
    const totalSpend = Object.values(monthlySpend).reduce((sum, val) => sum + val, 0);
    const avgMonthlySpend = totalSpend / months.length;

    // Project to year end
    const currentMonth = new Date().getMonth() + 1; // 1-12
    const remainingMonths = 12 - currentMonth;
    const projectedYearEnd = totalSpend + (avgMonthlySpend * remainingMonths);

    const budget = department && settings.departmentBudgets
        ? (settings.departmentBudgets[department] || 0)
        : settings.totalBudget;

    const willOverrun = projectedYearEnd > budget;
    const overrunAmount = willOverrun ? projectedYearEnd - budget : 0;

    return {
        currentSpend: totalSpend,
        avgMonthlySpend,
        projectedYearEnd,
        budget,
        willOverrun,
        overrunAmount,
        utilizationProjected: budget > 0 ? (projectedYearEnd / budget) * 100 : 0
    };
};
