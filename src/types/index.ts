export type TransactionType = "income" | "expense";

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  title: string;
  amount: number;
  category: string;
  note: string;
  paymentMethod: string;
  date: string;
  createdAt: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  createdAt: string;
  monthlyBudget: number;
  savingsGoal: number;
}
