export type ExpenseStatus = 'Pending' | 'Approved' | 'Reimbursed' | 'Rejected';

export type ExpenseCategory =
  | 'Employee Travel'
  | 'Fuel'
  | 'Food & Meals'
  | 'Hotel'
  | 'Office Rent'
  | 'Electricity'
  | 'Internet'
  | 'Mobile Bills'
  | 'Software Subscriptions'
  | 'Equipment Purchases'
  | 'Marketing'
  | 'Salaries'
  | 'Miscellaneous';

export interface Expense {
  id: string;
  date: string; // ISO format: YYYY-MM-DD
  description: string;
  amount: number; // positive number in INR (₹)
  category: ExpenseCategory;
  status: ExpenseStatus;
  paymentMethod: string;
  vendorName: string;
  invoiceNumber: string;
  gstAmount: number; // in ₹
  gstNumber: string; // GSTIN standard e.g. 27AAAAA1111A1Z1
  employeeName: string;
  confidenceScore: number; // 0.0 - 1.0 from AI ocr
  isSuspicious: boolean;
  suspiciousReason: string;
  isDuplicate: boolean;
  notes?: string;
}

export interface KpiCardData {
  title: string;
  value: number;
  change: number; // percentage comparison
  trend: 'up' | 'down' | 'neutral';
  timeframe: string;
  color: string;
  isCurrency?: boolean;
}

export interface RevenueDataPoint {
  month: string;
  revenue: number;
  expenses: number;
  net: number;
}

export interface CategoryExpense {
  name: string;
  value: number;
  color: string;
}

export interface CompanySetting {
  companyName: string;
  gstNumber: string;
  registeredState: string;
  monthlyBudget: number;
  fyStartMonth: string; // "April"
  monthlyRevenue?: number;
  yearlyRevenue?: number;
}

export interface EmployeeProfile {
  id: string;
  name: string;
  email: string;
  department: string;
  managerName: string;
  spendingLimit: number;
}
