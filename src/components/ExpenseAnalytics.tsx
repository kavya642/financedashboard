import React, { useState, useMemo } from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar,
  ComposedChart,
  Line
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Users, 
  ShieldAlert, 
  PieChart as PieIcon,
  BadgeAlert,
  Percent,
  CheckCircle2,
  ListOrdered
} from 'lucide-react';
import { Expense, CategoryExpense, RevenueDataPoint } from '../types';

interface ExpenseAnalyticsProps {
  expenses: Expense[];
  monthlyTrend: RevenueDataPoint[];
  categoryExpenses: CategoryExpense[];
}

export default function ExpenseAnalytics({ expenses, monthlyTrend, categoryExpenses }: ExpenseAnalyticsProps) {
  // Metric Calculations
  const metrics = useMemo(() => {
    let totalScanned = expenses.length;
    let suspiciousCount = expenses.filter(e => e.isSuspicious || e.isDuplicate).length;
    let approvedStateCount = expenses.filter(e => e.status === 'Approved' || e.status === 'Reimbursed').length;
    
    // Average confidence calculation
    let sumConfidence = expenses.reduce((sum, e) => sum + (e.confidenceScore || 0.95), 0);
    const avgConfidence = totalScanned > 0 ? (sumConfidence / totalScanned) * 100 : 96.5;

    // Calc Employee claim totals
    const empTotals: Record<string, { total: number; approved: number; count: number }> = {};
    expenses.forEach(e => {
      if (!empTotals[e.employeeName]) {
        empTotals[e.employeeName] = { total: 0, approved: 0, count: 0 };
      }
      empTotals[e.employeeName].total += e.amount;
      empTotals[e.employeeName].count += 1;
      if (e.status === 'Approved' || e.status === 'Reimbursed') {
        empTotals[e.employeeName].approved += e.amount;
      }
    });

    const employeesBreakdown = Object.keys(empTotals).map(name => ({
      name,
      totalClaimed: empTotals[name].total,
      approvedOutflow: empTotals[name].approved,
      receiptCount: empTotals[name].count
    })).sort((a, b) => b.totalClaimed - a.totalClaimed);

    return {
      totalScanned,
      suspiciousCount,
      approvedStateCount,
      avgConfidence,
      employeesBreakdown
    };
  }, [expenses]);

  // Colors for Pie Charts matching the styling
  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4', '#14b8a6', '#f43f5e', '#a855f7', '#e11d48', '#f97316', '#22c55e', '#6b7280'];

  // Total expense sum
  const totalExpenseVal = useMemo(() => {
    return categoryExpenses.reduce((sum, c) => sum + c.value, 0);
  }, [categoryExpenses]);

  return (
    <div className="space-y-6 text-left hover:no-underline" id="panel-expense-analytics">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold font-heading text-foreground tracking-tight flex items-center gap-2">
          <Activity className="h-5 w-5 text-emerald-500" />
          Advanced Expense Intelligence
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          Perform a deep-dive analysis on central and state CGST breakdown, categorical allocations, corporate runway predictions, and corporate employee claims.
        </p>
      </div>

      {/* METRIC BADGE GRID */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono">
        <div className="bg-card border border-border p-4 rounded-xl space-y-1">
          <span className="text-muted-foreground uppercase text-[10px] tracking-wider block">Total Scanned Bills</span>
          <p className="text-2xl font-bold text-foreground font-heading font-sans">{metrics.totalScanned}</p>
          <span className="text-[10px] text-emerald-500 block font-normal">Active digital OCR logs</span>
        </div>
        <div className="bg-card border border-border p-4 rounded-xl space-y-1">
          <span className="text-muted-foreground uppercase text-[10px] tracking-wider block">AI Audit Alerts</span>
          <p className="text-2xl font-bold text-amber-500 font-heading font-sans">{metrics.suspiciousCount}</p>
          <span className="text-[10px] text-muted-foreground block font-normal">Anomalies flagged for review</span>
        </div>
        <div className="bg-card border border-border p-4 rounded-xl space-y-1">
          <span className="text-muted-foreground uppercase text-[10px] tracking-wider block">Avg OCR Precision</span>
          <p className="text-2xl font-bold text-emerald-400 font-heading font-sans">{Math.round(metrics.avgConfidence)}%</p>
          <span className="text-[10px] text-emerald-500 block font-normal">Gemini extraction accuracy</span>
        </div>
        <div className="bg-card border border-border p-4 rounded-xl space-y-1">
          <span className="text-muted-foreground uppercase text-[10px] tracking-wider block">Corporate Approvals</span>
          <p className="text-2xl font-bold text-foreground font-heading font-sans">
            {metrics.totalScanned > 0 ? Math.round((metrics.approvedStateCount / metrics.totalScanned) * 100) : 100}%
          </p>
          <span className="text-[10px] text-muted-foreground block font-normal">Verification release rate</span>
        </div>
      </div>

      {/* CHART 1: MONTHLY COMPOSED OUTFLOW TREND */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border pb-3 gap-2">
            <div>
              <h3 className="text-sm font-bold text-foreground">Monthly Inflow vs Corporate Outflow</h3>
              <p className="text-[10px] text-muted-foreground">Historical comparison tracking net margins across Indian accounting cycles.</p>
            </div>
            <div className="flex items-center gap-3 text-[9px] font-mono font-bold uppercase tracking-wide">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Revenue Inflow</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500/80" /> Expenses</span>
            </div>
          </div>

          <div className="h-64 w-full text-[10px] font-mono">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={monthlyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="month" stroke="#a1a1aa" />
                <YAxis stroke="#a1a1aa" tickFormatter={(v) => `₹${v/1000}k`} />
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px' }}
                  labelStyle={{ color: '#ffffff', fontWeight: 'bold' }}
                  formatter={(value: any) => [`₹${(value).toLocaleString()}`, '']}
                />
                <Bar name="Corporate Outflows" dataKey="expenses" fill="#f43f5e" fillOpacity={0.8} radius={[4, 4, 0, 0]} barSize={26} />
                <Area name="Net Inflows" type="monotone" dataKey="revenue" fill="#10b981" fillOpacity={0.06} stroke="#10b981" strokeWidth={2.5} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* PIE CHART: CATEGORICAL EXPENDITURES DISTRIBUTION */}
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm space-y-4 flex flex-col">
          <div className="border-b border-border pb-3">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
              <PieIcon className="h-4 w-4 text-emerald-500" />
              Overhead Allocations
            </h3>
            <p className="text-[10px] text-muted-foreground">Categorized corporate overhead distribution.</p>
          </div>

          <div className="flex-1 min-h-[160px] flex items-center justify-center relative">
            {categoryExpenses.length === 0 ? (
              <p className="text-muted-foreground text-[11px] italic">No active corporate expenses found to chart distribution.</p>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={categoryExpenses}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={75}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {categoryExpenses.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px' }}
                      formatter={(value: any) => [`₹${(value).toLocaleString('en-IN')}`, '']}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute text-center">
                  <p className="text-[10px] uppercase font-mono tracking-wider text-muted-foreground">Total Spent</p>
                  <p className="text-base font-bold text-foreground">₹{totalExpenseVal.toLocaleString('en-IN')}</p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* BOTTOM SECTION: CATEGORY LISTING & EMPLOYEE BREAKDOWNS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Outflow Allocations details map */}
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm space-y-4">
          <div className="border-b border-border pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-foreground flex items-center gap-1">
                <ListOrdered className="h-4 w-4 text-emerald-500" />
                Category Spending Weights
              </h3>
              <p className="text-[10px] text-muted-foreground">Cost allocations ranked from highest to lowest.</p>
            </div>
            <span className="text-[9px] font-mono text-muted-foreground uppercase">Outflow</span>
          </div>

          <div className="space-y-3.5 max-h-[240px] overflow-y-auto pr-1">
            {categoryExpenses.length === 0 ? (
              <p className="text-muted-foreground text-[11px] italic text-center py-6">No categorised items yet logged.</p>
            ) : (
              categoryExpenses.map((cat, idx) => {
                const percentage = totalExpenseVal > 0 ? (cat.value / totalExpenseVal) * 100 : 0;
                return (
                  <div key={cat.name} className="space-y-1.5 text-xs text-left">
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-foreground font-semibold flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                        {cat.name}
                      </span>
                      <span className="font-mono text-foreground font-bold">
                        ₹{cat.value.toLocaleString('en-IN')} <span className="text-muted-foreground font-normal text-[10px]">({Math.round(percentage)}%)</span>
                      </span>
                    </div>
                    {/* progress-loader bar */}
                    <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                      <div className="h-1.5 rounded-full transition-all" style={{ width: `${percentage}%`, backgroundColor: cat.color }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Employee Outflows breakdown */}
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm space-y-4">
          <div className="border-b border-border pb-3">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
              <Users className="h-4 w-4 text-emerald-500" />
              Employee Reimbursements Allocation
            </h3>
            <p className="text-[10px] text-muted-foreground">Tracking team members claims & approval percentages.</p>
          </div>

          <div className="space-y-3.5 max-h-[240px] overflow-y-auto pr-1">
            {metrics.employeesBreakdown.length === 0 ? (
              <p className="text-muted-foreground text-[11px] italic text-center py-6">No employee claims files logged to local database.</p>
            ) : (
              metrics.employeesBreakdown.map((emp) => {
                const approvalRate = emp.totalClaimed > 0 ? (emp.approvedOutflow / emp.totalClaimed) * 100 : 100;
                return (
                  <div key={emp.name} className="p-3 bg-muted/40 border border-border rounded-lg space-y-2 text-left">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold text-[10px]">
                          {emp.name.split(' ').map(n=>n[0]).join('')}
                        </div>
                        <span className="font-bold text-foreground text-[11px]">{emp.name}</span>
                      </div>
                      <div className="text-right">
                        <p className="font-mono font-bold text-foreground text-[11px]">₹{emp.totalClaimed.toLocaleString('en-IN')}</p>
                        <p className="text-[9px] text-muted-foreground mt-0.5">{emp.receiptCount} receipts scanned</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[10px]">
                      <p className="text-muted-foreground">Approval clearance rate:</p>
                      <span className={`font-mono font-bold ${
                        approvalRate > 80 ? 'text-emerald-500' : approvalRate > 50 ? 'text-amber-500' : 'text-rose-500'
                      }`}>
                        {Math.round(approvalRate)}% Approved out flow (₹{emp.approvedOutflow.toLocaleString()})
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
