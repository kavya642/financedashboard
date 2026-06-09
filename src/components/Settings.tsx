import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  CheckCircle2, 
  Trash2, 
  Download, 
  Building, 
  Briefcase, 
  AlertTriangle,
  User,
  Users,
  UserPlus,
  Mail,
  ShieldAlert,
  Edit2,
  X,
  Save,
  DollarSign,
  Layers,
  Contact
} from 'lucide-react';
import { CompanySetting, Expense, EmployeeProfile } from '../types';

interface SettingsProps {
  settings: CompanySetting;
  expenses: Expense[];
  onUpdateSettings: (newSet: CompanySetting) => Promise<boolean>;
  onResetDb: () => Promise<boolean>;
  // Employee profile props
  employees: EmployeeProfile[];
  onAddEmployee: (newEmp: Omit<EmployeeProfile, 'id'>) => Promise<any>;
  onUpdateEmployee: (id: string, updatedFields: Partial<EmployeeProfile>) => Promise<any>;
  onDeleteEmployee: (id: string) => Promise<boolean>;
}

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", 
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", 
  "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", 
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", 
  "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", 
  "Uttarakhand", "West Bengal", "Andaman & Nicobar Islands", "Chandigarh", 
  "Dadra & Nagar Haveli and Daman & Diu", "Delhi", "Jammu & Kashmir", 
  "Ladakh", "Lakshadweep", "Puducherry"
];

const DEPARTMENTS = [
  "Engineering",
  "Finance & Accounts",
  "Sales & Marketing",
  "Operations",
  "Executive Management",
  "Human Resources",
  "Product & Design",
  "Legal & Compliance"
];

export default function Settings({ 
  settings, 
  expenses, 
  onUpdateSettings, 
  onResetDb,
  employees = [],
  onAddEmployee,
  onUpdateEmployee,
  onDeleteEmployee
}: SettingsProps) {
  const [formData, setFormData] = useState<CompanySetting>({
    companyName: settings.companyName,
    gstNumber: settings.gstNumber,
    registeredState: settings.registeredState,
    monthlyBudget: settings.monthlyBudget,
    fyStartMonth: settings.fyStartMonth,
    monthlyRevenue: settings.monthlyRevenue || 750000,
    yearlyRevenue: settings.yearlyRevenue || 9000000,
  });

  const [saving, setSaving] = useState(false);
  const [successSaved, setSuccessSaved] = useState(false);

  // New Employee Form state
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newDept, setNewDept] = useState('Engineering');
  const [newManager, setNewManager] = useState('Rahul Verma');
  const [newLimit, setNewLimit] = useState<number>(100000);
  const [addSuccess, setAddSuccess] = useState(false);

  // Edit Inline state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editDept, setEditDept] = useState('');
  const [editManager, setEditManager] = useState('');
  const [editLimit, setEditLimit] = useState<number>(0);

  React.useEffect(() => {
    setFormData({
      companyName: settings.companyName,
      gstNumber: settings.gstNumber,
      registeredState: settings.registeredState,
      monthlyBudget: settings.monthlyBudget,
      fyStartMonth: settings.fyStartMonth,
      monthlyRevenue: settings.monthlyRevenue || 750000,
      yearlyRevenue: settings.yearlyRevenue || 9000000,
    });
  }, [settings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessSaved(false);

    try {
      const ok = await onUpdateSettings(formData);
      if (ok) {
        setSuccessSaved(true);
        setTimeout(() => setSuccessSaved(false), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) {
      alert("Name and email are required fields.");
      return;
    }
    
    try {
      const added = await onAddEmployee({
        name: newName.trim(),
        email: newEmail.trim(),
        department: newDept,
        managerName: newManager.trim() || 'Rahul Verma',
        spendingLimit: Number(newLimit) || 120000
      });
      if (added) {
        setNewName('');
        setNewEmail('');
        setNewDept('Engineering');
        setNewManager('Rahul Verma');
        setNewLimit(100000);
        setAddSuccess(true);
        setTimeout(() => setAddSuccess(false), 3000);
      }
    } catch (err) {
      console.error("Employee added trigger failure:", err);
    }
  };

  const startEdit = (emp: EmployeeProfile) => {
    setEditingId(emp.id);
    setEditName(emp.name);
    setEditEmail(emp.email);
    setEditDept(emp.department);
    setEditManager(emp.managerName);
    setEditLimit(emp.spendingLimit);
  };

  const handleUpdateEmployee = async (id: string) => {
    if (!editName.trim() || !editEmail.trim()) {
      alert("Employee name and email are required.");
      return;
    }
    try {
      const ok = await onUpdateEmployee(id, {
        name: editName.trim(),
        email: editEmail.trim(),
        department: editDept,
        managerName: editManager.trim(),
        spendingLimit: Number(editLimit) || 50000
      });
      if (ok) {
        setEditingId(null);
      }
    } catch (err) {
      console.error("Employee update error:", err);
    }
  };

  const handleDeleteEmployee = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete ${name}'s corporate profile record?`)) {
      try {
        await onDeleteEmployee(id);
      } catch (err) {
        console.error("Delete employee profile error:", err);
      }
    }
  };

  const handleFlushCache = async () => {
    if (confirm("Are you absolutely certain you wish to purge all transaction records? This action is irreversible.")) {
      const ok = await onResetDb();
      if (ok) {
        window.location.reload();
      }
    }
  };

  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(expenses, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `nev_compliance_ledger_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 text-left" id="panel-settings-module">
      
      {/* Dynamic Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: COMPANY SETTINGS AND STATE SELECTION */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-card border border-border rounded-xl shadow-md p-6">
            <div className="flex items-center gap-2.5 pb-4 border-b border-border mb-6">
              <SettingsIcon className="h-5 w-5 text-emerald-500" />
              <div>
                <h2 className="text-base font-bold text-foreground font-heading">Indian Compliance Parameters</h2>
                <p className="text-[11px] text-muted-foreground mt-0.5">Configure company legal entity credentials and regional compliance parameters.</p>
              </div>
            </div>

            {successSaved && (
              <div className="p-3 bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 text-xs rounded-lg flex items-center gap-2 mb-6 animate-in fade-in duration-100">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>Success: Corporate compliance parameters saved securely!</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6 text-xs text-left">
              {/* Company legal setup */}
              <div className="space-y-3">
                <h4 className="font-bold text-foreground border-b border-border/40 pb-1.5 uppercase font-mono text-[9px] tracking-wider text-muted-foreground flex items-center gap-1">
                  <Building className="h-3.5 w-3.5" /> Corporate Legal Entity Setup
                </h4>
                
                <div className="space-y-4 font-sans">
                  <div>
                    <label className="block text-muted-foreground mb-1.5 font-semibold">Company Legal Name *</label>
                    <input 
                      type="text" 
                      required
                      value={formData.companyName} 
                      onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                      className="w-full bg-muted border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-foreground font-medium" 
                    />
                  </div>
                  <div>
                    <label className="block text-muted-foreground mb-1.5 font-semibold">Corporate GSTIN (15 Symbols) *</label>
                    <input 
                      type="text" 
                      required
                      value={formData.gstNumber} 
                      onChange={(e) => setFormData({ ...formData, gstNumber: e.target.value.toUpperCase() })}
                      className="w-full bg-muted font-mono border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-foreground font-semibold" 
                    />
                  </div>

                  <div>
                    <label className="block text-muted-foreground mb-1.5 font-semibold">Headquarters State (H.O) - Extended *</label>
                    <select 
                      value={formData.registeredState} 
                      onChange={(e) => setFormData({ ...formData, registeredState: e.target.value })}
                      className="w-full bg-muted border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-foreground font-medium"
                    >
                      {INDIAN_STATES.map((state) => (
                        <option key={state} value={state}>{state}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-muted-foreground mb-1.5 font-semibold">Tax Audit Month *</label>
                    <select 
                      value={formData.fyStartMonth} 
                      onChange={(e) => setFormData({ ...formData, fyStartMonth: e.target.value })}
                      className="w-full bg-muted border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-foreground font-medium pr-8"
                    >
                      <option>April (Standard Indian Cycle)</option>
                      <option>January (Global Calendar Cycle)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Budget & Revenue Benchmarks */}
              <div className="space-y-3">
                <h4 className="font-bold text-foreground border-b border-border/40 pb-1.5 uppercase font-mono text-[9px] tracking-wider text-muted-foreground flex items-center gap-1">
                  <Briefcase className="h-3.5 w-3.5" /> Outflow & Inflow Benchmarks
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-sans">
                  <div>
                    <label className="block text-muted-foreground mb-1.5 font-semibold">Corporate Currency Base</label>
                    <div className="w-full bg-muted/60 border border-border rounded-lg px-3 py-2 text-foreground font-bold font-mono">
                      INR (₹) Rupees
                    </div>
                  </div>
                  <div>
                    <label className="block text-muted-foreground mb-1.5 font-semibold">Monthly Budget Limit (₹) *</label>
                    <input 
                      type="number" 
                      required
                      value={formData.monthlyBudget} 
                      onChange={(e) => setFormData({ ...formData, monthlyBudget: parseInt(e.target.value) || 350000 })}
                      className="w-full bg-muted border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-foreground font-mono font-bold" 
                    />
                  </div>
                  <div>
                    <label className="block text-muted-foreground mb-1.5 font-semibold">Company Monthly Revenue Target (₹) *</label>
                    <input 
                      type="number" 
                      required
                      value={formData.monthlyRevenue ?? 750000} 
                      onChange={(e) => setFormData({ ...formData, monthlyRevenue: parseInt(e.target.value) || 750000 })}
                      className="w-full bg-muted border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-foreground font-mono font-bold" 
                    />
                  </div>
                  <div>
                    <label className="block text-muted-foreground mb-1.5 font-semibold">Company Annual Revenue Target (₹) *</label>
                    <input 
                      type="number" 
                      required
                      value={formData.yearlyRevenue ?? 9000000} 
                      onChange={(e) => setFormData({ ...formData, yearlyRevenue: parseInt(e.target.value) || 9000000 })}
                      className="w-full bg-muted border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-foreground font-mono font-bold" 
                    />
                  </div>
                </div>
              </div>

              {/* Submit Save key */}
              <div className="pt-4 border-t border-border flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-emerald-500 text-white hover:bg-emerald-600 font-bold rounded-lg shadow-sm transition"
                >
                  {saving ? "Saving Changes..." : "Commit Parameters"}
                </button>
              </div>
            </form>
          </div>

          {/* ADMIN OPERATIONS PANEL */}
          <div className="bg-card border border-border rounded-xl shadow-md p-5">
            <h4 className="font-bold text-foreground border-b border-border/40 pb-1.5 uppercase font-mono text-[9px] tracking-wider text-rose-400 flex items-center gap-1 mb-3">
              <AlertTriangle className="h-3.5 w-3.5" /> Administrative Control Panel
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-sans text-xs">
              <div className="p-3 bg-muted rounded-lg flex flex-col justify-between items-start border border-border">
                <div>
                  <p className="font-bold text-foreground text-xs">Archive Ledger</p>
                  <p className="text-muted-foreground text-[10px] mt-0.5">Download full expense logs in JSON format for audits.</p>
                </div>
                <button 
                  type="button"
                  onClick={handleExportData}
                  className="mt-3.5 flex items-center gap-1.5 text-xs text-emerald-400 font-bold hover:underline"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export Json
                </button>
              </div>

              <div className="p-3 bg-rose-500/5 rounded-lg flex flex-col justify-between items-start border border-rose-500/10">
                <div>
                  <p className="font-bold text-rose-400 text-xs">Flush Cache</p>
                  <p className="text-muted-foreground text-[10px] mt-0.5">Purge local changes and restore database back to standard start.</p>
                </div>
                <button 
                  type="button"
                  onClick={handleFlushCache}
                  className="mt-3.5 flex items-center gap-1.5 text-xs text-rose-400 font-bold hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5 text-rose-400" />
                  Flush DB
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: DETAILED EMPLOYEE PROFILE MANAGEMENT */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-card border border-border rounded-xl shadow-md p-6">
            
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-border mb-6">
              <div className="flex items-center gap-2.5">
                <Users className="h-5 w-5 text-blue-500" />
                <div>
                  <h2 className="text-base font-bold text-foreground font-heading">Employee Profile Management</h2>
                  <p className="text-[11px] text-muted-foreground mt-0.5">Onboard, customize, and allocate corporate spending limits for staff members.</p>
                </div>
              </div>
              
              <div className="text-[10px] bg-blue-500/10 text-blue-400 font-mono font-bold px-2 py-0.5 rounded border border-blue-500/20 shadow-sm">
                Crew Count: {employees.length}
              </div>
            </div>

            {/* ADD INDIVIDUAL EMPLOYEE PROFILE */}
            <div className="bg-muted/40 border border-border/80 rounded-xl p-4.5 mb-6 space-y-3.5">
              <h3 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                <UserPlus className="h-4 w-4 text-emerald-400" />
                Register New Corporate Profile
              </h3>

              {addSuccess && (
                <div className="p-2 bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 text-[11px] rounded flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span>Profile successfully registered in corporate ledger!</span>
                </div>
              )}

              <form onSubmit={handleAddEmployee} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div>
                  <label className="block text-muted-foreground mb-1 font-semibold">Employee Full Name *</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Anand Mahindra" 
                    required
                    value={newName} 
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full bg-muted border border-border rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-foreground font-medium"
                  />
                </div>

                <div>
                  <label className="block text-muted-foreground mb-1 font-semibold">Corporate Email *</label>
                  <input 
                    type="email" 
                    placeholder="e.g. anand@nev.co.in" 
                    required
                    value={newEmail} 
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full bg-muted border border-border rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-foreground font-medium"
                  />
                </div>

                <div>
                  <label className="block text-muted-foreground mb-1 font-semibold">Assigned Department *</label>
                  <select 
                    value={newDept} 
                    onChange={(e) => setNewDept(e.target.value)}
                    className="w-full bg-muted border border-border rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-foreground font-medium"
                  >
                    {DEPARTMENTS.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-muted-foreground mb-1 font-semibold">Manager Assignment</label>
                  <input 
                    type="text" 
                    placeholder="Reporting Manager Name" 
                    value={newManager} 
                    onChange={(e) => setNewManager(e.target.value)}
                    className="w-full bg-muted border border-border rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-foreground font-medium"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-muted-foreground mb-1 font-semibold">Spending Limit Allowance (₹ INR per Cycle) *</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 font-bold text-xs pointer-events-none">₹</span>
                    <input 
                      type="number" 
                      required
                      placeholder="Limit in Rupees" 
                      value={newLimit} 
                      onChange={(e) => setNewLimit(parseInt(e.target.value) || 0)}
                      className="w-full bg-muted border border-border rounded-lg pl-7 pr-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-foreground font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2 flex justify-end pt-1">
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-sm transition flex items-center gap-1.5 text-xs text-center cursor-pointer"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Add Employee Profile
                  </button>
                </div>
              </form>
            </div>

            {/* LIST OF REGISTERED PROFILES */}
            <div className="space-y-3.5">
              <h3 className="text-xs font-bold text-foreground font-heading flex items-center gap-1.5 uppercase font-mono tracking-wider text-muted-foreground border-b border-border pb-2">
                <Contact className="h-4 w-4 text-blue-400" />
                Active Corporate Roster Registry
              </h3>

              {employees.length === 0 ? (
                <div className="p-6 text-center text-muted-foreground text-xs font-medium border border-dashed border-border rounded-xl">
                  No comprehensive records registered yet. Build and add detailed profiles using the panel above.
                </div>
              ) : (
                <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                  {employees.map((emp) => {
                    const isEditing = editingId === emp.id;

                    return (
                      <div 
                        key={emp.id} 
                        className={`p-3.5 rounded-xl border transition flex flex-col gap-3 text-xs text-left ${
                          isEditing 
                            ? 'bg-blue-950/20 border-blue-500/40' 
                            : 'bg-muted/30 border-border hover:bg-muted/50'
                        }`}
                      >
                        {isEditing ? (
                          /* EDIT MODE INTERFACE */
                          <div className="space-y-3">
                            <div className="flex items-center justify-between border-b border-border/60 pb-1.5">
                              <span className="font-mono text-[10px] text-blue-400 font-bold">Modifying {emp.id}</span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleUpdateEmployee(emp.id)}
                                  className="p-1 text-emerald-400 hover:bg-muted rounded text-[10px] font-bold flex items-center gap-1"
                                  title="Save Changes"
                                >
                                  <Save className="h-3.5 w-3.5" /> Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingId(null)}
                                  className="p-1 text-rose-400 hover:bg-muted rounded text-[10px] font-bold flex items-center gap-1"
                                  title="Cancel Editing"
                                >
                                  <X className="h-3.5 w-3.5" /> Cancel
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                              <div>
                                <label className="block text-[10px] text-muted-foreground mb-1">Employee Name</label>
                                <input 
                                  type="text" 
                                  value={editName} 
                                  onChange={(e) => setEditName(e.target.value)}
                                  className="w-full bg-muted border border-border rounded px-2 py-1 text-foreground font-medium focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] text-muted-foreground mb-1">Email Address</label>
                                <input 
                                  type="text" 
                                  value={editEmail} 
                                  onChange={(e) => setEditEmail(e.target.value)}
                                  className="w-full bg-muted border border-border rounded px-2 py-1 text-foreground focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] text-muted-foreground mb-1">Assigned Department</label>
                                <select 
                                  value={editDept} 
                                  onChange={(e) => setEditDept(e.target.value)}
                                  className="w-full bg-muted border border-border rounded px-2 py-1 text-foreground focus:outline-none"
                                >
                                  {DEPARTMENTS.map(d => (
                                    <option key={d} value={d}>{d}</option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-[10px] text-muted-foreground mb-1">Manager Assignment</label>
                                <input 
                                  type="text" 
                                  value={editManager} 
                                  onChange={(e) => setEditManager(e.target.value)}
                                  className="w-full bg-muted border border-border rounded px-2 py-1 text-foreground focus:outline-none"
                                />
                              </div>
                              <div className="sm:col-span-2">
                                <label className="block text-[10px] text-muted-foreground mb-1">Spending Limit Target Allowance (₹)</label>
                                <input 
                                  type="number" 
                                  value={editLimit} 
                                  onChange={(e) => setEditLimit(parseInt(e.target.value) || 0)}
                                  className="w-full bg-muted border border-border rounded px-2 py-1 font-mono font-bold text-foreground focus:outline-none"
                                />
                              </div>
                            </div>
                          </div>
                        ) : (
                          /* READ-ONLY DISPLAY RECORD CARD */
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div className="space-y-2 flex-1">
                              {/* Name, email & ID */}
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="font-bold text-foreground text-sm flex items-center gap-1.5">
                                  <User className="h-3.5 w-3.5 text-blue-400" />
                                  {emp.name}
                                </h4>
                                <span className="text-[9px] font-mono bg-muted text-muted-foreground px-1.5 py-0.5 rounded border border-border">
                                  {emp.id}
                                </span>
                              </div>

                              <div className="flex flex-col sm:flex-row sm:items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Mail className="h-3 w-3 text-slate-400" />
                                  {emp.email}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Layers className="h-3 w-3 text-slate-400" />
                                  <span className="font-medium text-slate-300">{emp.department}</span>
                                </span>
                              </div>

                              <div className="flex items-center gap-x-4 gap-y-1 pt-0.5 border-t border-border/30 text-[10px] text-muted-foreground flex-wrap">
                                <span className="font-mono">
                                  Manager: <span className="font-sans font-medium text-slate-300">{emp.managerName}</span>
                                </span>
                                <span>
                                  Spend Allowance Limit: <span className="font-mono font-bold text-emerald-400 text-[11px]">{formatCurrency(emp.spendingLimit)}</span>
                                </span>
                              </div>
                            </div>

                            {/* Control button actions */}
                            <div className="flex sm:flex-col items-center justify-end gap-1.5 shrink-0 self-end sm:self-center border-t sm:border-t-0 border-border/30 pt-2.5 sm:pt-0 w-full sm:w-auto">
                              <button
                                onClick={() => startEdit(emp)}
                                className="px-2 py-1 bg-muted hover:bg-slate-800 text-slate-300 hover:text-white rounded border border-border flex items-center gap-1 text-[10px] transition font-bold"
                              >
                                <Edit2 className="h-3 w-3 text-blue-400" />
                                Modify
                              </button>
                              
                              <button
                                onClick={() => handleDeleteEmployee(emp.id, emp.name)}
                                className="px-2 py-1 bg-rose-500/15 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/10 rounded flex items-center gap-1 text-[10px] transition font-bold"
                              >
                                <Trash2 className="h-3 w-3" />
                                Remove
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Disclaimer & Information banner */}
            <div className="mt-6 p-3.5 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-start gap-2.5 text-[11px] text-slate-300 font-sans">
              <ShieldAlert className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <strong>Corporate Threshold Policy Enforcement:</strong> Spend allowances set here govern simulated expense claims inside <strong>NEV Infotech Pvt Ltd</strong>. Claim requests exceeding individual spending allowances will automatically trigger compliance audits and generate visual highlight warnings.
              </div>
            </div>
            
          </div>
        </div>

      </div>

    </div>
  );
}
