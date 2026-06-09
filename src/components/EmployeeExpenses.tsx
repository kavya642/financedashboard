import React, { useState, useMemo } from 'react';
import { 
  Users, 
  Coins, 
  CheckCircle, 
  AlertCircle, 
  ExternalLink, 
  Building, 
  ArrowUpRight,
  ShieldCheck,
  Send,
  Loader2,
  FileCheck,
  Plus,
  ShieldAlert,
  Lock
} from 'lucide-react';
import { Expense, ExpenseStatus } from '../types';

interface EmployeeExpensesProps {
  expenses: Expense[];
  onUpdateStatus: (id: string, status: ExpenseStatus) => void;
  employeeRoster: string[];
  onCreateEmployee: (name: string) => void;
  userRole?: string;
}

export default function EmployeeExpenses({ expenses, onUpdateStatus, employeeRoster, onCreateEmployee, userRole }: EmployeeExpensesProps) {
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
  const [clearingPayoutId, setClearingPayoutId] = useState<string | null>(null);
  const [payoutSuccessMessage, setPayoutSuccessMessage] = useState<string | null>(null);
  const [newEmployeeInput, setNewEmployeeInput] = useState('');

  const onSubmitNewEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newEmployeeInput.trim();
    if (trimmed) {
      onCreateEmployee(trimmed);
      setNewEmployeeInput('');
    }
  };

  // Group everything by employee
  const employeeStats = useMemo(() => {
    const summary: Record<string, { 
      totalClaimed: number; 
      pendingAuditValue: number; 
      approvedPayoutValue: number; 
      reimbursedTotal: number;
      receipts: Expense[];
    }> = {};

    // Seed empty profile containers for everyone currently registered
    employeeRoster.forEach((name) => {
      summary[name] = {
        totalClaimed: 0,
        pendingAuditValue: 0,
        approvedPayoutValue: 0,
        reimbursedTotal: 0,
        receipts: []
      };
    });

    expenses.forEach((e) => {
      if (!summary[e.employeeName]) {
        summary[e.employeeName] = {
          totalClaimed: 0,
          pendingAuditValue: 0,
          approvedPayoutValue: 0,
          reimbursedTotal: 0,
          receipts: []
        };
      }

      summary[e.employeeName].totalClaimed += e.amount;
      summary[e.employeeName].receipts.push(e);

      if (e.status === 'Pending') {
        summary[e.employeeName].pendingAuditValue += e.amount;
      } else if (e.status === 'Approved') {
        summary[e.employeeName].approvedPayoutValue += e.amount;
      } else if (e.status === 'Reimbursed') {
        summary[e.employeeName].reimbursedTotal += e.amount;
      }
    });

    return Object.keys(summary).map((name) => ({
      name,
      ...summary[name],
    })).sort((a, b) => b.totalClaimed - a.totalClaimed);
  }, [expenses, employeeRoster]);

  // Handle high-fidelity simulation of live corporate IMPS bank payout transfer
  const handleSimulatePayout = (empName: string, approvedAmount: number) => {
    if (approvedAmount <= 0) return;
    setClearingPayoutId(empName);
    setPayoutSuccessMessage(null);

    setTimeout(() => {
      // Find all approved bills for this employee and transitions them to "Reimbursed" bulk-wise
      const targetBills = expenses.filter(e => e.employeeName === empName && e.status === 'Approved');
      targetBills.forEach(b => {
        onUpdateStatus(b.id, 'Reimbursed');
      });

      setClearingPayoutId(null);
      setPayoutSuccessMessage(`IMPS Instant Bank Payout of ₹${approvedAmount.toLocaleString('en-IN')} successfully settled with ${empName} via Corporate Bank Account!`);
      setTimeout(() => setPayoutSuccessMessage(null), 5000);
    }, 1500); // 1.5 seconds simulated wire transit
  };

  const activeEmployeeData = useMemo(() => {
    if (!selectedEmployee) return null;
    return employeeStats.find(e => e.name === selectedEmployee) || null;
  }, [employeeStats, selectedEmployee]);

  return (
    <div className="space-y-6 text-left" id="panel-employee-reimbursements">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-heading text-foreground tracking-tight flex items-center gap-2">
            <Users className="h-5 w-5 text-emerald-500" />
            Employee Claims & Payouts
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Perform digital salary tracking, evaluate incoming claim requests, and settle employee travel & dining bills securely via simulated IMPS/NEFT corporate bank transfers.
          </p>
        </div>
        
        <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-900 border border-slate-800 rounded-lg shrink-0">
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
          <span className="text-[10px] font-mono text-slate-400 font-bold uppercase">
            Active Workspace Scope: {userRole || 'Employee'}
          </span>
        </div>
      </div>

      {/* Role Restriction Warning Banner */}
      {userRole !== 'Manager' && (
        <div className="p-3.5 bg-blue-500/10 border border-blue-500/25 rounded-xl flex items-start gap-2.5 text-xs text-slate-300">
          <ShieldAlert className="h-4.5 w-4.5 text-blue-400 shrink-0 mt-0.5 animate-pulse" />
          <p className="leading-relaxed">
            <strong>Simulation View-Only Level:</strong> Reviewing and approving vouchers or triggering IMPS banker payouts is restricted to the <strong>Manager</strong> role. To toggle roles and test these operations, click the Sign-Out icon in the top-right corner or bottom of the sidebar to access the <strong>Rahul Verma (Regional Operations Manager)</strong> account.
          </p>
        </div>
      )}

      {/* PAYOUT TOAST MESSAGE */}
      {payoutSuccessMessage && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl flex items-start gap-3.5 animate-in zoom-in-95 duration-150">
          <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-400" />
          <div>
            <p className="font-bold">IMPS Payout Disbursed!</p>
            <p className="text-[10px] text-muted-foreground mt-0.5 leading-relaxed">{payoutSuccessMessage}</p>
          </div>
        </div>
      )}

      {/* MASTER LIST BY COLLEAGUES GROUP */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
        {/* LEFT COLUMN: EMPLOYEE LEDGER CARDS */}
        <div className="lg:col-span-5 space-y-4">
          {/* ONBOARD EMPLOYEE PROFILE DOCK CARD */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4 space-y-3">
            <h4 className="font-bold flex items-center gap-1.5 text-slate-200">
              <Plus className="h-4 w-4 text-emerald-500 animate-bounce" />
              Onboard Employee Profile
            </h4>
            <p className="text-[10px] text-slate-400">
              Add a new operational team member or contractor to route expenses and manage GSTR reimbursements.
            </p>
            <form onSubmit={onSubmitNewEmployee} className="flex gap-2">
              <input 
                type="text" 
                placeholder="Full Name (e.g. Rahul Verma)" 
                required
                value={newEmployeeInput}
                onChange={(e) => setNewEmployeeInput(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-805 rounded px-2.5 py-1.5 text-slate-100 placeholder:text-slate-600 font-medium focus:outline-none focus:border-emerald-500/50"
              />
              <button 
                type="submit"
                className="px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-bold transition flex items-center gap-1 shrink-0"
              >
                Onboard
              </button>
            </form>
          </div>

          <h3 className="text-xs font-bold font-mono tracking-wider text-muted-foreground uppercase">Company Employee Roster</h3>
          
          {employeeStats.length === 0 ? (
            <div className="bg-card border border-border rounded-xl p-8 text-center text-muted-foreground">
              No employee data logged inside corporate ledger.
            </div>
          ) : (
            employeeStats.map((emp) => {
              const isSelected = selectedEmployee === emp.name;
              return (
                <div
                  key={emp.name}
                  onClick={() => setSelectedEmployee(emp.name)}
                  className={`border rounded-xl p-4 cursor-pointer transition flex flex-col space-y-3.5 ${
                    isSelected 
                      ? 'bg-emerald-500/[0.03] border-emerald-500' 
                      : 'bg-card border-border hover:bg-muted/40 hover:border-border/80'
                  }`}
                >
                  {/* Top line colleague identifier */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-500/15 text-emerald-400 font-bold flex items-center justify-center font-heading text-sm">
                        {emp.name.split(' ').map(n=>n[0]).join('')}
                      </div>
                      <div>
                        <h4 className="font-bold text-foreground text-[12px]">{emp.name}</h4>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{emp.receipts.length} total receipts filed</p>
                      </div>
                    </div>
                    {/* Total balance badge */}
                    <div className="text-right">
                      <p className="font-mono font-bold text-foreground text-[12px]">₹{emp.totalClaimed.toLocaleString('en-IN')}</p>
                      <p className="text-[9px] text-muted-foreground uppercase">Cumulative claims</p>
                    </div>
                  </div>

                  {/* Pricing stats breakup */}
                  <div className="grid grid-cols-3 gap-2 font-mono text-[10px] border-t border-b border-border/50 py-2.5">
                    <div>
                      <span className="text-muted-foreground block text-[9px] uppercase">Pending</span>
                      <span className="font-bold text-amber-500">₹{emp.pendingAuditValue.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[9px] uppercase">Approved</span>
                      <span className="font-bold text-emerald-400">₹{emp.approvedPayoutValue.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[9px] uppercase">Settled</span>
                      <span className="font-bold text-blue-400">₹{emp.reimbursedTotal.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Settle Action button */}
                  {emp.approvedPayoutValue > 0 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSimulatePayout(emp.name, emp.approvedPayoutValue);
                      }}
                      disabled={clearingPayoutId === emp.name || userRole !== 'Manager'}
                      title={userRole !== 'Manager' ? "Requires Manager role authorization to disburse payouts" : `Trigger IMPS transfer for ${emp.name}`}
                      className={`w-full flex items-center justify-center gap-1.5 py-2 rounded-lg font-bold transition text-[11px] ${
                        userRole !== 'Manager'
                          ? 'bg-slate-900 text-slate-500 cursor-not-allowed border border-slate-800'
                          : 'bg-emerald-505 bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-900/10'
                      }`}
                    >
                      {clearingPayoutId === emp.name ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Processing Bank Wire...
                        </>
                      ) : userRole !== 'Manager' ? (
                        <>
                          <Lock className="h-3.5 w-3.5 text-slate-500" />
                          Payment Restricted to Managers
                        </>
                      ) : (
                        <>
                          <Send className="h-3.5 w-3.5" />
                          Settle ₹{emp.approvedPayoutValue.toLocaleString('en-IN')} approved claims
                        </>
                      )}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* RIGHT COLUMN: ACTIVE SELECTED COLLEAGUE INDIVIDUAL RECEIPTS DETAILED RECORD */}
        <div className="lg:col-span-7 flex flex-col h-full min-h-[400px]">
          {!activeEmployeeData ? (
            <div className="flex-1 bg-card/40 border border-border rounded-xl flex flex-col items-center justify-center p-8 text-center space-y-3">
              <Users className="h-8 w-8 text-emerald-500/40 animate-pulse" />
              <div>
                <h4 className="font-bold text-foreground text-xs">Select Employee Profile</h4>
                <p className="text-muted-foreground text-[11px] mt-1 pr-3 max-w-sm mx-auto leading-relaxed">
                  Select a team member from the corporate directory on the left to audit their submitted invoices, tax compliance split, duplicates rating, and disburse reimbursements directly.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex-1 bg-card border border-border rounded-xl p-5 shadow-sm space-y-4 animate-in fade-in duration-200">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div>
                  <h3 className="text-sm font-bold text-foreground">Claims History for {activeEmployeeData.name}</h3>
                  <p className="text-[10px] text-muted-foreground">Manage line item receipts submitted by this team member.</p>
                </div>
                <span className="font-mono text-[10px] text-muted-foreground font-semibold">Total Claimed: ₹{activeEmployeeData.totalClaimed.toLocaleString('en-IN')}</span>
              </div>

              {/* Claims line ledger list */}
              <div className="divide-y divide-border overflow-y-auto max-h-[450px] pr-1">
                {activeEmployeeData.receipts.length === 0 ? (
                  <p className="text-muted-foreground italic text-center py-12">No active invoice scan records.</p>
                ) : (
                  activeEmployeeData.receipts.map((tx) => (
                    <div key={tx.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold font-mono text-[10px] bg-muted px-1.5 py-0.5 rounded text-foreground">{tx.id}</span>
                          <span className="font-bold text-foreground text-[11px]">{tx.vendorName}</span>
                          {tx.isSuspicious && (
                            <span className="px-1.5 py-0.2 rounded-full font-mono font-bold text-[8px] bg-amber-500/10 text-amber-500">ANOMALY</span>
                          )}
                        </div>
                        <p className="text-[11px] text-muted-foreground font-sans">Notes: {tx.description}</p>
                        <p className="text-[10px] text-muted-foreground font-mono">Date: {tx.date} • Code: {tx.category} • Method: {tx.paymentMethod}</p>
                        {tx.gstNumber && (
                          <p className="text-[9px] text-emerald-500 font-mono">Vendor GSTIN: {tx.gstNumber}</p>
                        )}
                      </div>

                      <div className="flex sm:flex-col items-start sm:items-end justify-between sm:justify-start gap-2 shrink-0">
                        <div className="text-left sm:text-right">
                          <p className="font-mono font-bold text-foreground text-[11px]">₹{tx.amount.toLocaleString('en-IN')}</p>
                          <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold font-mono ${
                            tx.status === 'Approved' 
                              ? 'bg-emerald-500/10 text-emerald-500' 
                              : tx.status === 'Reimbursed' 
                              ? 'bg-blue-500/15 text-blue-400'
                              : tx.status === 'Pending' 
                              ? 'bg-amber-500/10 text-amber-500' 
                              : 'bg-rose-500/10 text-rose-500'
                          }`}>
                            {tx.status}
                          </span>
                        </div>

                        {/* Line specific status change widgets */}
                        <div className="flex gap-1.5">
                          {tx.status === 'Pending' && (
                            <>
                              <button 
                                onClick={() => onUpdateStatus(tx.id, 'Approved')}
                                disabled={userRole !== 'Manager'}
                                title={userRole !== 'Manager' ? "Requires Manager role authorization to approve" : "Approve this line expense"}
                                className={`px-1.5 py-0.5 text-[10px] font-semibold rounded transition ${
                                  userRole !== 'Manager'
                                    ? 'bg-slate-900 text-slate-500 cursor-not-allowed border border-slate-800/60'
                                    : 'bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500 hover:text-white'
                                }`}
                              >
                                Approve
                              </button>
                              <button 
                                onClick={() => onUpdateStatus(tx.id, 'Rejected')}
                                disabled={userRole !== 'Manager'}
                                title={userRole !== 'Manager' ? "Requires Manager role authorization to reject" : "Reject this line expense"}
                                className={`px-1.5 py-0.5 text-[10px] font-semibold rounded transition ${
                                  userRole !== 'Manager'
                                    ? 'bg-slate-900 text-slate-500 cursor-not-allowed border border-slate-800/60'
                                    : 'bg-rose-500/15 text-rose-400 hover:bg-rose-500 hover:text-white'
                                }`}
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {tx.status === 'Approved' && (
                            <button 
                              onClick={() => onUpdateStatus(tx.id, 'Reimbursed')}
                              disabled={userRole !== 'Manager'}
                              title={userRole !== 'Manager' ? "Requires Manager role authorization to pay" : "Settle this claim"}
                              className={`px-1.5 py-0.5 text-[10px] font-semibold rounded transition ${
                                userRole !== 'Manager'
                                  ? 'bg-slate-900 text-slate-500 cursor-not-allowed border border-slate-800/60'
                                  : 'bg-blue-500/15 text-blue-400 hover:bg-blue-505 hover:text-white'
                              }`}
                            >
                              Settle Claim
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
