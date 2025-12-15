import { db } from './db';

export const getQuarterlySpend = () => {
    const ledger = db.getLedger();
    const expenses = db.getExpenses();

    // Define quarters
    const quarters = [
        { name: 'Q1 2026', months: ['2026-01', '2026-02', '2026-03'] },
        { name: 'Q2 2026', months: ['2026-04', '2026-05', '2026-06'] },
        { name: 'Q3 2026', months: ['2026-07', '2026-08', '2026-09'] },
        { name: 'Q4 2026', months: ['2026-10', '2026-11', '2026-12'] }
    ];

    const quarterlyData = quarters.map(quarter => {
        const quarterLedger = ledger.filter(l =>
            l.date && quarter.months.some(month => l.date.startsWith(month))
        );

        const actuals = quarterLedger
            .filter(l => l.scenario === 'Actuals')
            .reduce((sum, l) => sum + l.amount, 0);

        const budget = quarterLedger
            .filter(l => l.scenario === 'Budget_Fixed')
            .reduce((sum, l) => sum + l.amount, 0);

        const committed = quarterLedger
            .filter(l => l.scenario === 'Committed')
            .reduce((sum, l) => sum + l.amount, 0);

        return {
            quarter: quarter.name,
            actuals,
            budget: budget || actuals,
            committed,
            total: actuals + committed
        };
    });

    return quarterlyData;
};
