'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface BudgetTransferModalProps {
    isOpen: boolean;
    onClose: () => void;
    departments: string[];
}

export function BudgetTransferModal({ isOpen, onClose, departments }: BudgetTransferModalProps) {
    const [fromDept, setFromDept] = useState('');
    const [toDept, setToDept] = useState('');
    const [amount, setAmount] = useState('');
    const [reason, setReason] = useState('');
    const [loading, setLoading] = useState(false);

    const handleTransfer = async () => {
        if (!fromDept || !toDept || !amount) {
            alert('Please fill in all required fields');
            return;
        }

        if (fromDept === toDept) {
            alert('Cannot transfer to the same department');
            return;
        }

        setLoading(true);

        try {
            const response = await fetch('/api/transfers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    fromDepartment: fromDept,
                    toDepartment: toDept,
                    amount: parseFloat(amount),
                    reason
                })
            });

            if (response.ok) {
                alert('Transfer successful');
                onClose();
                window.location.reload(); // Simple refresh to show new values
            } else {
                alert('Transfer failed');
            }
        } catch (error) {
            console.error('Transfer error:', error);
            alert('An error occurred');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Transfer Budget</DialogTitle>
                    <DialogDescription>
                        Move allocated budget from one department to another.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="from" className="text-right">From</Label>
                        <select
                            id="from"
                            className="col-span-3 flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                            value={fromDept}
                            onChange={(e) => setFromDept(e.target.value)}
                        >
                            <option value="">Select Department...</option>
                            {departments.map(d => (
                                <option key={d} value={d}>{d}</option>
                            ))}
                        </select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="to" className="text-right">To</Label>
                        <select
                            id="to"
                            className="col-span-3 flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                            value={toDept}
                            onChange={(e) => setToDept(e.target.value)}
                        >
                            <option value="">Select Department...</option>
                            {departments.map(d => (
                                <option key={d} value={d}>{d}</option>
                            ))}
                        </select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="amount" className="text-right">Amount</Label>
                        <Input
                            id="amount"
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            className="col-span-3"
                            placeholder="0.00"
                        />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="reason" className="text-right">Reason</Label>
                        <Input
                            id="reason"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            className="col-span-3"
                            placeholder="Optional note"
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button onClick={handleTransfer} disabled={loading}>
                        {loading ? 'Processing...' : 'Transfer Funds'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
