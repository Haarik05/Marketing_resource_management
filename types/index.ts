export type RenewalStatus = "Active" | "At Risk" | "Churned" | "Renewed";
export type KeepRemoveDecision = "Keep" | "Watchlist" | "Remove";
export type LedgerScenario = "Budget_Fixed" | "Actuals" | "Committed";

export interface ExpenseMaster {
    id: string;
    vendorName: string;
    accountCategory: string; // e.g., Advertising
    department: string; // e.g., Demand Gen
    description: string;

    // Lifecycle Columns
    renewalStatus: RenewalStatus;
    keepRemoveDecision: KeepRemoveDecision;
    justificationNote?: string;
    contractEndDate?: string; // ISO Date String
    autoRenewal?: boolean; // Auto-renew checkbox

    // Vendor Metadata
    csmName?: string;
    csmEmail?: string;
    supportEmail?: string;
    contractPdf?: string;
}

export interface FinancialLedger {
    id: string;
    expenseId: string;
    date: string; // ISO Date String (Month Ending)
    amount: number;
    scenario: LedgerScenario;
}

export interface BudgetTransfer {
    id: string;
    date: string;
    fromDepartment: string;
    toDepartment: string;
    amount: number;
    reason: string;
    authorizedBy: string;
}

export interface UserDirectory {
    id: string;
    name: string;
    email: string;
    role: string; // "Admin" | "Editor" | "Viewer"
    department?: string;
}

export interface AuditLog {
    id: string;
    timestamp: string;
    user: string;
    action: string;
    details: string;
}

export interface DatabaseSchema {
    expenses: ExpenseMaster[];
    ledger: FinancialLedger[];
    transfers: BudgetTransfer[];
    users: UserDirectory[];
    auditLogs?: AuditLog[];
    settings: {
        totalBudget: number;
        departmentBudgets?: { [department: string]: number };
    };
    metadata?: {
        departments: string[];
        categories: string[];
    };
}
