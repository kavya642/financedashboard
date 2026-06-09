import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  Search, 
  Filter, 
  AlertTriangle, 
  CheckCircle, 
  XSquare, 
  Share2, 
  RefreshCw,
  Clock,
  Coins,
  ChevronDown,
  ChevronUp,
  FileSpreadsheet,
  FileWarning,
  Calendar
} from 'lucide-react';
import { Expense, ExpenseCategory, ExpenseStatus } from '../types';

interface AllExpensesProps {
  expenses: Expense[];
  onDeleteExpense: (id: string) => void;
  onUpdateStatus: (id: string, status: ExpenseStatus) => void;
  onResetDb: () => void;
  onAddManual: (exp: Omit<Expense, 'id'>) => void;
}

export default function AllExpenses({ 
  expenses, 
  onDeleteExpense, 
  onUpdateStatus, 
  onResetDb,
  onAddManual
}: AllExpensesProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ExpenseStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ExpenseCategory>('all');
  const [datePreset, setDatePreset] = useState<'all' | 'week' | 'month' | 'last30' | 'custom'>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  // Manual fast add state
  const [showManualForm, setShowManualForm] = useState(false);
  const [newManual, setNewManual] = useState({
    vendorName: '',
    invoiceNumber: '',
    date: new Date().toISOString().split('T')[0],
    amount: '',
    gstAmount: '',
    gstNumber: '',
    category: 'Miscellaneous' as ExpenseCategory,
    paymentMethod: 'UPI',
    description: '',
    employeeName: 'Kavya Mudhiraj'
  });

  // Filtered lists
  const filtered = expenses.filter((ex) => {
    const matchesSearch = 
      ex.vendorName.toLowerCase().includes(search.toLowerCase()) ||
      ex.description.toLowerCase().includes(search.toLowerCase()) ||
      ex.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
      ex.id.toLowerCase().includes(search.toLowerCase()) ||
      ex.employeeName.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'all' || ex.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || ex.category === categoryFilter;

    // Date range filter calculations
    let matchesDate = true;
    if (ex.date) {
      const expenseTime = new Date(ex.date).getTime();
      const now = new Date();
      
      if (datePreset === 'week') {
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(now.getDate() - 7);
        matchesDate = expenseTime >= oneWeekAgo.getTime();
      } else if (datePreset === 'month') {
        const expenseDateObj = new Date(ex.date);
        matchesDate = expenseDateObj.getMonth() === now.getMonth() && expenseDateObj.getFullYear() === now.getFullYear();
      } else if (datePreset === 'last30') {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(now.getDate() - 30);
        matchesDate = expenseTime >= thirtyDaysAgo.getTime();
      } else if (datePreset === 'custom') {
        if (startDate) {
          const startMs = new Date(startDate).setHours(0,0,0,0);
          if (expenseTime < startMs) matchesDate = false;
        }
        if (endDate) {
          const endMs = new Date(endDate).setHours(23,59,59,999);
          if (expenseTime > endMs) matchesDate = false;
        }
      }
    }

    return matchesSearch && matchesStatus && matchesCategory && matchesDate;
  });

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newManual.vendorName || !newManual.amount) return;

    onAddManual({
      vendorName: newManual.vendorName,
      invoiceNumber: newManual.invoiceNumber || `MAN-${Math.floor(100+Math.random()*900)}`,
      date: newManual.date,
      amount: parseFloat(newManual.amount) || 0,
      gstAmount: parseFloat(newManual.gstAmount) || 0,
      gstNumber: newManual.gstNumber || '',
      category: newManual.category,
      paymentMethod: newManual.paymentMethod,
      description: newManual.description || `Manual log: ${newManual.category} purchase`,
      employeeName: newManual.employeeName,
      confidenceScore: 1.0, // manually validated is 100% confidence
      isSuspicious: parseFloat(newManual.amount) > 25000,
      suspiciousReason: parseFloat(newManual.amount) > 25000 ? "High spending threshold exceeded (>₹25k limit check)." : "",
      isDuplicate: false,
      status: 'Pending' as ExpenseStatus
    });

    // Reset manual form
    setNewManual({
      vendorName: '',
      invoiceNumber: '',
      date: new Date().toISOString().split('T')[0],
      amount: '',
      gstAmount: '',
      gstNumber: '',
      category: 'Miscellaneous',
      paymentMethod: 'UPI',
      description: '',
      employeeName: 'Kavya Mudhiraj'
    });
    setShowManualForm(false);
  };

  const handleExportCSV = () => {
    const headers = ["ID", "Billing Date", "Vendor", "Invoice ID", "Amount (INR)", "GST Amount", "GSTIN", "Category", "Payment Method", "Employee", "Status"];
    const rows = expenses.map(e => [
      e.id, e.date, e.vendorName, e.invoiceNumber, e.amount, e.gstAmount, e.gstNumber, e.category, e.paymentMethod, e.employeeName, e.status
    ]);
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "corporate_expense_audit_registry.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 text-left" id="panel-all-expenses">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-heading text-foreground tracking-tight flex items-center gap-2">
            Company Ledger & Auditing
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Browse corporate cash outflows. Filter transactions by department or audit flags, change reimbursement states, or export CSV sheets.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setShowManualForm(!showManualForm)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg transition"
          >
            <Plus className="h-4 w-4" />
            Manual Log Entry
          </button>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-muted hover:bg-muted/80 text-foreground font-semibold text-xs rounded-lg border border-border transition"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Export CSV Registry
          </button>
          <button
            onClick={onResetDb}
            title="Reset Database back to demo logs"
            className="p-2 bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground rounded-lg border border-border transition"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* EXPANDABLE MANUAL LOG SLIDEBAR */}
      {showManualForm && (
        <form onSubmit={handleManualSubmit} className="bg-card border border-border rounded-xl p-5 shadow-sm space-y-4 text-xs animate-in slide-in-from-top-4 duration-200">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h3 className="font-bold text-foreground text-sm">Add Manual Corporate Expense Log</h3>
            <button 
              type="button" 
              onClick={() => setShowManualForm(false)}
              className="text-muted-foreground hover:text-foreground text-base"
            >
              ✕
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-muted-foreground mb-1">Vendor Name *</label>
              <input 
                type="text" 
                required
                placeholder="e.g. BESCOM, Uber India"
                value={newManual.vendorName}
                onChange={e => setNewManual({ ...newManual, vendorName: e.target.value })}
                className="w-full bg-muted border border-border rounded px-2.5 py-1.5 text-foreground"
              />
            </div>
            <div>
              <label className="block text-muted-foreground mb-1">Invoice ID / Bill Number</label>
              <input 
                type="text" 
                placeholder="INV-99210-B"
                value={newManual.invoiceNumber}
                onChange={e => setNewManual({ ...newManual, invoiceNumber: e.target.value })}
                className="w-full bg-muted border border-border rounded px-2.5 py-1.5 text-foreground"
              />
            </div>
            <div>
              <label className="block text-muted-foreground mb-1">Billing Date *</label>
              <input 
                type="date" 
                required
                value={newManual.date}
                onChange={e => setNewManual({ ...newManual, date: e.target.value })}
                className="w-full bg-muted border border-border rounded px-2.5 py-1.5 text-foreground"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-muted-foreground mb-1">Total Amount (₹ INR) *</label>
              <input 
                type="number" 
                required
                placeholder="e.g. 15400"
                value={newManual.amount}
                onChange={e => setNewManual({ ...newManual, amount: e.target.value })}
                className="w-full bg-muted border border-border rounded px-2.5 py-1.5 text-foreground font-mono"
              />
            </div>
            <div>
              <label className="block text-muted-foreground mb-1">GST Tax Amount (₹)</label>
              <input 
                type="number" 
                placeholder="e.g. 2350"
                value={newManual.gstAmount}
                onChange={e => setNewManual({ ...newManual, gstAmount: e.target.value })}
                className="w-full bg-muted border border-border rounded px-2.5 py-1.5 text-foreground font-mono"
              />
            </div>
            <div>
              <label className="block text-muted-foreground mb-1">Vendor's Indian GSTIN (15 symbols)</label>
              <input 
                type="text" 
                placeholder="e.g. 27AAACI1021K1ZD"
                value={newManual.gstNumber}
                onChange={e => setNewManual({ ...newManual, gstNumber: e.target.value.toUpperCase() })}
                className="w-full bg-muted border border-border rounded px-2.5 py-1.5 text-foreground font-mono uppercase"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-border/60 pt-4">
            <div>
              <label className="block text-muted-foreground mb-1">Audit Category</label>
              <select 
                value={newManual.category}
                onChange={e => setNewManual({ ...newManual, category: e.target.value as ExpenseCategory })}
                className="w-full bg-muted border border-border rounded px-2.5 py-1.5 text-foreground"
              >
                {[
                  'Employee Travel', 'Fuel', 'Food & Meals', 'Hotel',
                  'Office Rent', 'Electricity', 'Internet', 'Mobile Bills',
                  'Software Subscriptions', 'Equipment Purchases', 'Marketing',
                  'Salaries', 'Miscellaneous'
                ].map(cat => (
                  <option key={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-muted-foreground mb-1">Audit Logged By Employee</label>
              <input 
                type="text"
                value={newManual.employeeName}
                onChange={e => setNewManual({ ...newManual, employeeName: e.target.value })}
                className="w-full bg-muted border border-border rounded px-2.5 py-1.5 text-foreground"
              />
            </div>
            <div>
              <label className="block text-muted-foreground mb-1">Default Settlement Channel</label>
              <select 
                value={newManual.paymentMethod}
                onChange={e => setNewManual({ ...newManual, paymentMethod: e.target.value })}
                className="w-full bg-muted border border-border rounded px-2.5 py-1.5 text-foreground font-medium"
              >
                {['UPI', 'Credit Card', 'Net Banking', 'Cash', 'Bank Transfer'].map(m => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-muted-foreground">Log Description Note</label>
            <input 
              type="text" 
              placeholder="e.g. Purchase order of office materials, project tools line"
              value={newManual.description}
              onChange={e => setNewManual({ ...newManual, description: e.target.value })}
              className="w-full bg-muted border border-border rounded px-2.5 py-1.5 text-foreground"
            />
          </div>

          <div className="flex justify-end gap-3.5 border-t border-border pt-4">
            <button 
              type="button" 
              onClick={() => setShowManualForm(false)}
              className="px-4 py-2 hover:bg-muted text-muted-foreground hover:text-foreground font-semibold"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg"
            >
              Confirm Log
            </button>
          </div>
        </form>
      )}

      {/* FILTER SEARCH WORKSPACE */}
      <div className="bg-card border border-border rounded-xl p-4 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row gap-3.5 items-center">
          {/* Search */}
          <div className="relative w-full md:flex-1 text-xs">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-muted-foreground" />
            </span>
            <input
              type="text"
              className="block w-full bg-muted/80 border border-border rounded-lg py-2.5 pl-10 pr-3 text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500/50"
              placeholder="Search vendor name, description notes, specific employee, or invoice reference numbers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Filters */}
          <div className="flex w-full md:w-auto gap-3 text-xs shrink-0">
            <div className="flex items-center gap-1 bg-muted px-2 py-1.5 rounded-lg border border-border flex-1 md:flex-none">
              <Filter className="h-3.5 w-3.5 text-muted-foreground" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="bg-transparent border-0 font-medium text-foreground text-[11px] focus:ring-0 outline-none pr-3 w-full"
              >
                <option value="all">All Verification States</option>
                <option value="Pending">Pending Audit</option>
                <option value="Approved">Approved</option>
                <option value="Reimbursed">Reimbursed</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <div className="flex items-center gap-1 bg-muted px-2 py-1.5 rounded-lg border border-border flex-1 md:flex-none">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as any)}
                className="bg-transparent border-0 font-medium text-foreground text-[11px] focus:ring-0 outline-none pr-3 w-full"
              >
                <option value="all">All Expense Categories</option>
                {[
                  'Employee Travel', 'Fuel', 'Food & Meals', 'Hotel',
                  'Office Rent', 'Electricity', 'Internet', 'Mobile Bills',
                  'Software Subscriptions', 'Equipment Purchases', 'Marketing',
                  'Salaries', 'Miscellaneous'
                ].map(cat => (
                  <option value={cat} key={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Date Filter row */}
        <div className="pt-2 border-t border-border/40 flex flex-col sm:flex-row items-start sm:items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5 text-muted-foreground shrink-0 font-semibold text-[11px]">
            <Calendar className="h-3.5 w-3.5 text-blue-500" />
            <span>Billing Period:</span>
          </div>

          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            {[
              { id: 'all', label: 'All Dates' },
              { id: 'week', label: 'This Week' },
              { id: 'month', label: 'This Month' },
              { id: 'last30', label: 'Last 30 Days' },
              { id: 'custom', label: 'Custom Range' }
            ].map(preset => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setDatePreset(preset.id as any)}
                className={`px-3 py-1 rounded-md text-[11px] font-semibold transition-all duration-200 border ${
                  datePreset === preset.id 
                    ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                    : 'bg-muted hover:bg-muted/80 border-border text-foreground hover:text-foreground'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Custom start & end date pickers */}
          {datePreset === 'custom' && (
            <div className="flex items-center gap-2 mt-2 sm:mt-0 font-sans w-full sm:w-auto animate-in fade-in slide-in-from-left-2 duration-150">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="bg-muted border border-border rounded px-2.5 py-1 text-foreground focus:outline-none text-[11px] font-mono leading-none h-[28px]"
                title="Start Date"
              />
              <span className="text-muted-foreground text-[10px] font-mono font-bold uppercase">To</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="bg-muted border border-border rounded px-2.5 py-1 text-foreground focus:outline-none text-[11px] font-mono leading-none h-[28px]"
                title="End Date"
              />
              {(startDate || endDate) && (
                <button
                  type="button"
                  onClick={() => { setStartDate(''); setEndDate(''); }}
                  className="text-[10px] text-rose-500 font-bold hover:underline ml-1"
                >
                  Clear
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* LEDGER TABLE CARD */}
      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden text-xs">
        <div className="p-4 border-b border-border bg-card/60 flex items-center justify-between">
          <h3 className="font-bold text-foreground">Verified Expense Audit Registry ({filtered.length} listings)</h3>
          {filtered.some(e => e.isSuspicious) && (
            <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 font-mono text-[9px] font-bold animate-pulse">
              <FileWarning className="h-3.5 w-3.5" />
              ANOMALOUS BILLS DETECTED
            </span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border text-muted-foreground text-[10px] font-mono uppercase tracking-wider bg-muted/30">
                <th className="px-5 py-3 font-semibold">Expense ID</th>
                <th className="px-5 py-3 font-semibold">Date</th>
                <th className="px-5 py-3 font-semibold">Vendor & GST details</th>
                <th className="px-5 py-3 font-semibold">Audit Category</th>
                <th className="px-5 py-3 font-semibold">Amount (₹)</th>
                <th className="px-5 py-3 font-semibold">Employee</th>
                <th className="px-5 py-3 font-semibold text-center">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border font-sans">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-muted-foreground">
                    No matching company expense logs found matching query parameters. Try choosing different validation filters.
                  </td>
                </tr>
              ) : (
                filtered.map((e) => {
                  const isExpanded = expandedRow === e.id;
                  const isSuspicious = e.isSuspicious || e.isDuplicate;
                  return (
                    <React.Fragment key={e.id}>
                      <tr className={`hover:bg-muted/30 transition text-[11px] ${
                        isSuspicious ? 'bg-amber-500/[0.01]' : ''
                      }`}>
                        <td className="px-5 py-3.5 font-semibold font-mono">
                          <button
                            onClick={() => setExpandedRow(isExpanded ? null : e.id)}
                            className="flex items-center gap-1 text-foreground hover:text-blue-400 font-bold"
                          >
                            {isExpanded ? <ChevronUp className="h-3.5 w-3.5 shrink-0 text-muted-foreground" /> : <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />}
                            {e.id}
                          </button>
                        </td>
                        <td className="px-5 py-3.5 text-muted-foreground whitespace-nowrap">{e.date}</td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-1.5 font-semibold text-foreground">
                            {e.vendorName}
                            {isSuspicious && (
                              <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" title={e.suspiciousReason} />
                            )}
                          </div>
                          {e.invoiceNumber && (
                            <p className="text-[10px] text-muted-foreground font-mono mt-0.5">Inv: #{e.invoiceNumber}</p>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="px-2 py-0.5 rounded-full text-[10px] bg-muted font-bold text-foreground inline-block">
                            {e.category}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 font-bold text-foreground font-mono">
                          ₹{e.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          {e.gstAmount > 0 && (
                            <p className="text-[10px] text-blue-500/90 mt-0.5 font-normal">ITC credit: ₹{e.gstAmount.toLocaleString('en-IN')}</p>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-muted-foreground whitespace-nowrap">{e.employeeName}</td>
                        <td className="px-5 py-3.5 text-center">
                          <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold inline-block font-mono ${
                            e.status === 'Approved' 
                              ? 'bg-blue-500/10 text-blue-500' 
                              : e.status === 'Reimbursed' 
                              ? 'bg-blue-500/15 text-blue-400'
                              : e.status === 'Pending' 
                              ? 'bg-amber-500/10 text-amber-500' 
                              : 'bg-rose-500/10 text-rose-500'
                          }`}>
                            {e.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          {/* Action triggers */}
                          <div className="flex items-center justify-end gap-1.5">
                            {e.status === 'Pending' && (
                              <>
                                <button 
                                  onClick={() => onUpdateStatus(e.id, 'Approved')}
                                  title="Approve expense outflow"
                                  className="p-1 px-1.5 rounded bg-blue-500/10 text-blue-400 font-bold text-[10px] hover:bg-blue-500 hover:text-white transition"
                                >
                                  Approve
                                </button>
                                <button 
                                  onClick={() => onUpdateStatus(e.id, 'Rejected')}
                                  title="Decline request"
                                  className="p-1 px-1.5 rounded bg-rose-500/10 text-rose-400 font-bold text-[10px] hover:bg-rose-500 hover:text-white transition"
                                >
                                  Decline
                                </button>
                              </>
                            )}
                            {e.status === 'Approved' && (
                              <button 
                                onClick={() => onUpdateStatus(e.id, 'Reimbursed')}
                                title="Process wire disbursement"
                                className="p-1 px-1.5 rounded bg-blue-500/10 text-blue-400 font-bold text-[10px] hover:bg-blue-500 hover:text-white transition"
                              >
                                Disburse
                              </button>
                            )}

                            <button
                              onClick={() => onDeleteExpense(e.id)}
                              title="Delete log permanently"
                              className="p-1 hover:bg-muted text-muted-foreground hover:text-destructive rounded transition border border-transparent hover:border-border"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* EXPANDABLE VERIFICATION NEST */}
                      {isExpanded && (
                        <tr className="bg-muted/20">
                          <td colSpan={8} className="px-6 py-4 border-b border-border">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-[11px] leading-relaxed">
                              {/* Left col: transaction metadata details */}
                              <div className="space-y-1.5">
                                <h4 className="font-bold text-[10px] uppercase font-mono tracking-wider text-muted-foreground">Log Details</h4>
                                <p className="text-foreground"><span className="text-muted-foreground">Payment Mode:</span> {e.paymentMethod}</p>
                                <p className="text-foreground">
                                  <span className="text-muted-foreground">Indian GSTIN Number:</span>{' '}
                                  <span className="font-mono font-bold text-foreground">{e.gstNumber || 'N/A'}</span>
                                </p>
                                <p className="text-foreground"><span className="text-muted-foreground">Assigned Employee:</span> {e.employeeName}</p>
                                <p className="text-foreground italic mt-2"><span className="text-muted-foreground font-semibold">Notes:</span> "{e.description}"</p>
                              </div>

                              {/* Center col: GST Tax Credit break up */}
                              <div className="space-y-1.5 border-l border-r border-border/60 px-5">
                                <h4 className="font-bold text-[10px] uppercase font-mono tracking-wider text-blue-500">GST Input Tax Credit (ITC)</h4>
                                {e.gstAmount > 0 ? (
                                  <>
                                    <p className="text-foreground"><span className="text-muted-foreground">Total GST Claimable:</span> ₹{e.gstAmount.toLocaleString('en-IN')}</p>
                                    <p className="text-foreground"><span className="text-muted-foreground">CGST State Split (50%):</span> ₹{(e.gstAmount / 2).toLocaleString('en-IN')}</p>
                                    <p className="text-foreground"><span className="text-muted-foreground">SGST Central Split (50%):</span> ₹{(e.gstAmount / 2).toLocaleString('en-IN')}</p>
                                    <p className="text-[10px] text-blue-500 flex items-center gap-1 mt-2">
                                      <CheckCircle className="h-3.5 w-3.5" /> Compatible for standard GSTR-2B offline utility ITC.
                                    </p>
                                  </>
                                ) : (
                                  <p className="text-muted-foreground italic">No GST taxation metadata was scanned or extracted on this bill.</p>
                                )}
                              </div>

                              {/* Right col: AI OCR compliance diagnostics */}
                              <div className="space-y-1.5">
                                <h4 className="font-bold text-[10px] uppercase font-mono tracking-wider text-[#a1a1aa]">AI OCR Diagnostics Audit</h4>
                                <p className="text-foreground">
                                  <span className="text-muted-foreground">AI System Scanner Confidence:</span>{' '}
                                  <span className="font-mono font-bold text-foreground">{Math.round((e.confidenceScore || 0.95) * 100)}%</span>
                                </p>
                                {isSuspicious ? (
                                  <div className="p-2.5 bg-amber-500/5 border border-amber-500/10 text-amber-500 rounded space-y-1">
                                    <p className="font-bold uppercase tracking-wide text-[9px] font-mono">Anomaly Alert Flagged</p>
                                    <p className="text-[10px] text-muted-foreground leading-relaxed">{e.suspiciousReason}</p>
                                  </div>
                                ) : (
                                  <p className="text-blue-500 font-bold flex items-center gap-1">
                                    <CheckCircle className="h-3.5 w-3.5 text-blue-500" /> Compliance system verified secure.
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
