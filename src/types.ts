export type TransactionType = 'expense' | 'income' | 'transfer';

export interface Account {
  id: string;
  name: string;
  type: 'card' | 'cash' | 'savings' | 'credit' | 'other';
  balance: number;
  initialBalance: number;
  currency: string;
  color: string; // Tailwind bg color class
  icon: string;  // Name of lucide icon
}

export interface Category {
  id: string;
  name: string;
  type: 'expense' | 'income';
  color: string; // hex color or tailwind text/bg color
  icon: string;  // Name of lucide icon
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  accountId: string;          // Source account or receiving account (for income)
  toAccountId?: string;       // Only for 'transfer'
  categoryId?: string;        // Only for expense/income
  date: string;               // YYYY-MM-DD
  comment: string;
}

export interface Budget {
  categoryId: string;
  limit: number;
  period: 'month' | 'year';
}

export interface Debt {
  id: string;
  person: string;
  amount: number;
  type: 'owe_me' | 'i_owe'; // owe_me (someone owes me), i_owe (I owe someone)
  dueDate?: string;
  comment?: string;
  isPaid: boolean;
}

export interface SavingGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  currency: string;
  deadline?: string;
  icon: string;
}

export interface FinanceData {
  accounts: Account[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  debts: Debt[];
  savingGoals: SavingGoal[];
  currencySymbol: string;
}
