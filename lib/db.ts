import fs from 'fs';
import path from 'path';
import { DatabaseSchema, ExpenseMaster, FinancialLedger, BudgetTransfer, UserDirectory } from '../types';

const DB_PATH = path.join(process.cwd(), 'db.json');

const INITIAL_DB: DatabaseSchema = {
    expenses: [],
    ledger: [],
    transfers: [],
    users: [],
    settings: {
        totalBudget: 0,
        departmentBudgets: {}
    },
    metadata: {
        departments: ["Marketing", "Sales", "Engineering", "Product", "Operations", "Finance", "HR"],
        categories: ["Software", "Advertising", "Contractor", "Event", "Travel", "Office", "Training"]
    }
};

class JSONDatabase {
    private data: DatabaseSchema = INITIAL_DB;

    constructor() {
        if (!fs.existsSync(DB_PATH)) {
            this.data = INITIAL_DB;
            this.save();
        } else {
            this.load();
        }
    }

    private load() {
        try {
            this.data = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
        } catch (error) {
            console.error("Error loading DB:", error);
            this.data = INITIAL_DB;
        }
    }

    save() {
        fs.writeFileSync(DB_PATH, JSON.stringify(this.data, null, 2));
    }

    // --- Expenses ---
    getExpenses() {
        this.load();
        return this.data.expenses;
    }

    addExpense(expense: ExpenseMaster) {
        this.load();
        this.data.expenses.push(expense);
        this._log('System', 'CREATE_EXPENSE', `Created expense for ${expense.vendorName}`);
        this.save();
    }

    updateExpense(id: string, updates: Partial<ExpenseMaster>) {
        this.load();
        const index = this.data.expenses.findIndex(e => e.id === id);
        if (index !== -1) {
            this.data.expenses[index] = { ...this.data.expenses[index], ...updates };
            this._log('System', 'UPDATE_EXPENSE', `Updated expense ${id}`);
            this.save();
        }
    }

    deleteExpense(expenseId: string) {
        this.load();
        // Remove the expense
        this.data.expenses = this.data.expenses.filter(e => e.id !== expenseId);
        // Remove all associated ledger entries
        this.data.ledger = this.data.ledger.filter(l => l.expenseId !== expenseId);
        this._log('System', 'DELETE_EXPENSE', `Deleted expense ${expenseId}`);
        this.save();
    }

    clearExpenseLedger(expenseId: string) {
        this.load();
        this.data.ledger = this.data.ledger.filter(l => l.expenseId !== expenseId);
        this.save();
    }

    // --- Ledger ---
    getLedger() {
        this.load();
        return this.data.ledger;
    }

    addLedgerEntry(entry: FinancialLedger) {
        this.load();
        this.data.ledger.push(entry);
        this.save();
    }

    addLedgerEntries(entries: FinancialLedger[]) {
        this.load();
        this.data.ledger.push(...entries);
        this.save();
    }

    // --- Transfers ---
    addTransfer(transfer: BudgetTransfer) {
        this.load();
        this.data.transfers.push(transfer);
        // Logic to update a centralized 'Budget' if we were tracking it per dept directly, 
        // but here we just log it as per requirements 'creates invisible entries'.
        // We will handle the stored proc logic in the service layer.
        this.save();
    }

    getTransfers() {
        this.load();
        return this.data.transfers;
    }

    // --- Audit Logs ---
    private _log(user: string, action: string, details: string) {
        if (!this.data.auditLogs) {
            this.data.auditLogs = [];
        }
        this.data.auditLogs.unshift({
            id: Math.random().toString(36).substr(2, 9),
            timestamp: new Date().toISOString(),
            user,
            action,
            details
        });
        // Keep only last 100 logs
        if (this.data.auditLogs.length > 100) {
            this.data.auditLogs = this.data.auditLogs.slice(0, 100);
        }
    }

    logAction(user: string, action: string, details: string) {
        this.load();
        this._log(user, action, details);
        this.save();
    }

    getAuditLogs() {
        this.load();
        return this.data.auditLogs || [];
    }

    // --- Users ---
    getUsers() {
        this.load();
        return this.data.users || [];
    }

    addUser(user: UserDirectory) {
        this.load();
        if (!this.data.users) this.data.users = [];
        this.data.users.push(user);
        this._log('System', 'ADD_USER', `Added user ${user.email}`);
        this.save();
    }

    removeUser(id: string) {
        this.load();
        if (!this.data.users) return;
        this.data.users = this.data.users.filter(u => u.id !== id);
        this.logAction('System', 'REMOVE_USER', `Removed user ${id}`);
        this.save();
    }

    // --- Settings ---
    getSettings() {
        this.load();
        return this.data.settings;
    }

    updateSettings(settings: Partial<DatabaseSchema['settings']>) {
        this.load();
        this.data.settings = { ...this.data.settings, ...settings };
        this.save();
        return this.data.settings;
    }

    // --- Metadata ---
    getMetadata() {
        this.load();
        return this.data.metadata || { departments: [], categories: [] };
    }

    updateMetadata(updates: Partial<DatabaseSchema['metadata']>) {
        this.load();
        if (!this.data.metadata) {
            this.data.metadata = { departments: [], categories: [] };
        }
        this.data.metadata = { ...this.data.metadata, ...updates };
        this.save();
        return this.data.metadata;
    }

    // -- Raw Access for Seed --
    getRawData() {
        this.load();
        return this.data;
    }
}

// Singleton-ish export for server-side usage
export const db = new JSONDatabase();
