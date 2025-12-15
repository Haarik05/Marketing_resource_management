'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { BudgetTransferModal } from '@/components/BudgetTransferModal';

interface DashboardActionsProps {
    departments: string[];
}

export function DashboardActions({ departments }: DashboardActionsProps) {
    const [isTransferOpen, setIsTransferOpen] = useState(false);

    return (
        <>
            <a href="/add-expense">
                <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                    + Add Expense
                </button>
            </a>
            <Button onClick={() => setIsTransferOpen(true)} variant="outline" className="bg-white ml-2">
                ⇄ Transfer
            </Button>

            <BudgetTransferModal
                isOpen={isTransferOpen}
                onClose={() => setIsTransferOpen(false)}
                departments={departments}
            />
        </>
    );
}
