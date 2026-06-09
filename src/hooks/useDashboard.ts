import { useState, useEffect, useMemo } from 'react';
import { Expense, ExpenseCategory, ExpenseStatus, RevenueDataPoint, CategoryExpense, CompanySetting, EmployeeProfile } from '../types';

export function useDashboard() {
  // Theme State
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('expense_hub_dark_mode');
    if (saved) return saved === 'true';
    return true; // default dark mode for 'Elegant Dark' theme
  });

  // DB States
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [employees, setEmployees] = useState<EmployeeProfile[]>([]);
  const [settings, setSettings] = useState<CompanySetting>({
    companyName: 'NEV Infotech Pvt Ltd',
    gstNumber: '29AABCN3288L1Z9',
    registeredState: 'Karnataka',
    monthlyBudget: 350000,
    fyStartMonth: 'April',
    monthlyRevenue: 750000,
    yearlyRevenue: 9000000,
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);

  // Active Tab View State
  const [activeTab, setActiveTab] = useState<string>('Overview');

  // Search & Filtering States
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ExpenseStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ExpenseCategory>('all');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Timeframe for Charts
  const [timeframe, setTimeframe] = useState<'3m' | '6m'>('6m');

  // Side Navigation Collapsed
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Sync dark mode class with page
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('expense_hub_dark_mode', String(isDarkMode));
  }, [isDarkMode]);

  // Load everything from the full-stack database api with automatic retries for robust boot sequencing
  const fetchDb = async (retries = 4, delay = 1500) => {
    try {
      if (retries === 4) {
        setLoading(true);
      }
      const res = await fetch('/api/expenses');
      if (!res.ok) throw new Error('Failed to retrieve expenses dataset');
      const data = await res.json();
      setExpenses(data.expenses || []);
      if (data.settings) {
        setSettings(data.settings);
      }
      if (data.employees) {
        setEmployees(data.employees);
      } else {
        // Fallback to fetch from employees endpoint
        try {
          const empRes = await fetch('/api/employees');
          if (empRes.ok) {
            const empData = await empRes.json();
            setEmployees(empData || []);
          }
        } catch (e1) {
          console.warn("Could not load employees separately", e1);
        }
      }
      setErrorStatus(null);
      setLoading(false);
    } catch (err: any) {
      console.warn('Fetch DB trial failed, retries left:', retries, err);
      if (retries > 0) {
        setTimeout(() => {
          fetchDb(retries - 1, delay);
        }, delay);
      } else {
        setErrorStatus(err.message || 'Server connection issue');
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchDb();
  }, []);

  const addEmployee = async (newEmp: Omit<EmployeeProfile, 'id'>) => {
    try {
      const res = await fetch('/api/employees', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newEmp),
      });
      if (res.ok) {
        const added = await res.json();
        setEmployees(prev => [...prev, added]);
        return added;
      }
    } catch (err) {
      console.error('addEmployee failed:', err);
    }
    return null;
  };

  const updateEmployee = async (id: string, updatedFields: Partial<EmployeeProfile>) => {
    try {
      const res = await fetch(`/api/employees/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedFields),
      });
      if (res.ok) {
        const updated = await res.json();
        setEmployees(prev => prev.map(e => e.id === id ? updated : e));
        return updated;
      }
    } catch (err) {
      console.error('updateEmployee failed:', err);
    }
    return null;
  };

  const deleteEmployee = async (id: string) => {
    try {
      const res = await fetch(`/api/employees/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setEmployees(prev => prev.filter(e => e.id !== id));
        return true;
      }
    } catch (err) {
      console.error('deleteEmployee failed:', err);
    }
    return false;
  };

  // Post dynamic manual manual additions
  const addExpense = async (newExp: Omit<Expense, 'id'>) => {
    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newExp),
      });
      if (res.ok) {
        const added = await res.json();
        setExpenses((prev) => [added, ...prev]);
        return added;
      }
    } catch (err) {
      console.error('addExpense failed:', err);
    }
    return null;
  };

  // Status transitions
  const updateExpenseStatus = async (id: string, state: ExpenseStatus) => {
    try {
      const res = await fetch(`/api/expenses/${id}/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: state }),
      });
      if (res.ok) {
        const updated = await res.json();
        setExpenses((prev) => prev.map((e) => (e.id === id ? updated : e)));
      }
    } catch (err) {
      console.error('update status failed:', err);
    }
  };

  // Delete an expense
  const deleteExpense = async (id: string) => {
    try {
      const res = await fetch(`/api/expenses/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setExpenses((prev) => prev.filter((exp) => exp.id !== id));
      }
    } catch (err) {
      console.error('delete failed:', err);
    }
  };

  // Commit settings
  const updateSettings = async (newSettings: CompanySetting) => {
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newSettings),
      });
      if (res.ok) {
        const payload = await res.json();
        setSettings(payload);
        return true;
      }
    } catch (err) {
      console.error('update setting failed:', err);
    }
    return false;
  };

  // Reset database back to default parameters
  const resetDb = async () => {
    try {
      const res = await fetch('/api/reset', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setExpenses(data.db.expenses || []);
        setSettings(data.db.settings);
        return true;
      }
    } catch (err) {
      console.error('resetDb failed:', err);
    }
    return false;
  };

  // Toggle Dark Mode
  const toggleDarkMode = () => setIsDarkMode((prev) => !prev);

  // Computed Values - KPI Stats based on dynamic transaction listing
  const kpis = useMemo(() => {
    let approvedTotal = 0;
    let pendingVerification = 0;
    let gstCreditTotal = 0;

    expenses.forEach((ex) => {
      // Approved or reimbursed counts towards corporate total expenses
      if (ex.status === 'Approved' || ex.status === 'Reimbursed') {
        approvedTotal += ex.amount;
        gstCreditTotal += ex.gstAmount || 0;
      } else if (ex.status === 'Pending') {
        pendingVerification += ex.amount;
      }
    });

    // Dynamic monthly revenue comparison line inside SaaS hub
    const companyMonthlyIncome = settings.monthlyRevenue || 750000;
    const netProfitRate = companyMonthlyIncome > 0 ? ((companyMonthlyIncome - approvedTotal) / companyMonthlyIncome) * 100 : 0;

    return {
      totalRevenue: companyMonthlyIncome,
      totalExpenses: approvedTotal,
      netProfit: companyMonthlyIncome - approvedTotal,
      savingsRate: Math.max(0, netProfitRate),
      pendingVerification,
      gstCreditTotal
    };
  }, [expenses, settings]);

  // Filtered Expenses
  const filteredExpenses = useMemo(() => {
    return expenses
      .filter((ex) => {
        const matchesSearch =
          ex.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          ex.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
          ex.vendorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          ex.id.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesStatus = statusFilter === 'all' || ex.status === statusFilter;
        const matchesCategory = categoryFilter === 'all' || ex.category === categoryFilter;

        return matchesSearch && matchesStatus && matchesCategory;
      })
      .sort((a, b) => {
        if (sortBy === 'date') {
          const ad = new Date(a.date).getTime();
          const bd = new Date(b.date).getTime();
          return sortOrder === 'asc' ? ad - bd : bd - ad;
        } else {
          return sortOrder === 'asc' ? a.amount - b.amount : b.amount - a.amount;
        }
      });
  }, [expenses, searchQuery, statusFilter, categoryFilter, sortBy, sortOrder]);

  // Dynamic Category chart calculations based on active expenses
  const dynamicCategoryExpenses = useMemo(() => {
    const expenseMap: Record<string, number> = {};
    const colors: Record<string, string> = {
      'Employee Travel': '#10b981',      // Emerald
      'Fuel': '#3b82f6',                 // Blue
      'Food & Meals': '#f59e0b',          // Amber
      'Hotel': '#ec4899',                // Pink
      'Office Rent': '#8b5cf6',          // Violet
      'Electricity': '#06b6d4',          // Cyan
      'Internet': '#14b8a6',             // Teal
      'Mobile Bills': '#f43f5e',         // Rose
      'Software Subscriptions': '#a855f7', // Purple
      'Equipment Purchases': '#e11d48',  // Deep Rose
      'Marketing': '#f97316',            // Orange
      'Salaries': '#22c55e',             // Green
      'Miscellaneous': '#6b7280',        // Gray
    };

    expenses
      .filter((ex) => ex.status !== 'Rejected')
      .forEach((ex) => {
        expenseMap[ex.category] = (expenseMap[ex.category] || 0) + ex.amount;
      });

    const categories = Object.keys(expenseMap).map((key) => ({
      name: key,
      value: expenseMap[key],
      color: colors[key] || '#9ca3af',
    }));

    return categories.sort((a, b) => b.value - a.value);
  }, [expenses]);

  // Recharts Monthly trend tracker (last 6 months setup)
  const dynamicMonthlyTrend = useMemo<RevenueDataPoint[]>(() => {
    // Collect last 6 months starting April 2026 or back
    // We compute dynamically from the loaded expenses dates
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const trendMap: Record<string, number> = {
      'Jan': 148000,
      'Feb': 165000,
      'Mar': 189000,
      'Apr': 210000,
      'May': 235000,
      'Jun': 0
    };

    // Overlay dynamically based on our real database items for May and Jun
    expenses.forEach((ex) => {
      if (ex.status === 'Approved' || ex.status === 'Reimbursed') {
        const dateObj = new Date(ex.date);
        const mName = monthNames[dateObj.getMonth()];
        if (trendMap[mName] !== undefined) {
          trendMap[mName] += ex.amount;
        } else {
          trendMap[mName] = ex.amount;
        }
      }
    });

    const baseRevenue = settings.monthlyRevenue || 750000;
    const revenueMap: Record<string, number> = {
      'Jan': Math.round(baseRevenue * 0.90),
      'Feb': Math.round(baseRevenue * 0.96),
      'Mar': Math.round(baseRevenue * 1.05),
      'Apr': Math.round(baseRevenue * 1.00),
      'May': Math.round(baseRevenue * 1.10),
      'Jun': Math.round(baseRevenue * 1.00)
    };

    return Object.keys(revenueMap).map((m) => {
      const rev = revenueMap[m];
      const exps = trendMap[m] || 0;
      return {
        month: m,
        revenue: rev,
        expenses: exps,
        net: rev - exps
      };
    });
  }, [expenses, settings]);

  return {
    isDarkMode,
    toggleDarkMode,
    expenses,
    setExpenses,
    employees,
    settings,
    loading,
    errorStatus,
    addExpense,
    deleteExpense,
    updateExpenseStatus,
    updateSettings,
    resetDb,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    categoryFilter,
    setCategoryFilter,
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
    timeframe,
    setTimeframe,
    sidebarCollapsed,
    setSidebarCollapsed,
    kpis,
    filteredExpenses,
    categoryExpenses: dynamicCategoryExpenses,
    monthlyTrend: dynamicMonthlyTrend,
    fetchDb,
  };
}
