import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Settings as SettingsIcon, 
  HelpCircle, 
  ArrowRight, 
  Download, 
  Trash2, 
  Volume2, 
  ShieldCheck, 
  Database,
  Globe,
  Bell,
  Sparkles,
  RefreshCw,
  Search,
  CheckCircle2,
  Lock,
  X,
  FileCheck,
  Users,
  Activity,
  FileText,
  ExternalLink
} from 'lucide-react';
import { useDashboard } from './hooks/useDashboard';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import KpiCards from './components/KpiCards';
import UploadBill from './components/UploadBill';
import AllExpenses from './components/AllExpenses';
import ExpenseAnalytics from './components/ExpenseAnalytics';
import EmployeeExpenses from './components/EmployeeExpenses';
import Reports from './components/Reports';
import Settings from './components/Settings';
import CompanyLoginGate from './components/CompanyLoginGate';

export default function App() {
  const {
    isDarkMode,
    toggleDarkMode,
    expenses,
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
    categoryExpenses,
    monthlyTrend,
    fetchDb,
  } = useDashboard();

  // Mobile navigation overlay
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Active User Security Authentication Session Gate
  const [userSession, setUserSession] = useState<{
    email: string;
    name: string;
    role: 'Employee' | 'Manager' | 'Business Analyst';
  } | null>(() => {
    const saved = localStorage.getItem('nev_user_session');
    return saved ? JSON.parse(saved) : null;
  });

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  const handleManualLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginPassword.length < 4) {
      setLoginError("Passphrase key must contain at least 4 characters.");
      return;
    }
    setLoginError(null);
    const emailLower = loginEmail.toLowerCase();
    
    // Auto-detect role and assign human-friendly designation
    let role: 'Employee' | 'Manager' | 'Business Analyst' = 'Employee';
    let detectedName = '';
    
    if (emailLower.includes('manager') || emailLower.includes('admin') || emailLower.startsWith('rahul')) {
      role = 'Manager';
      detectedName = emailLower.startsWith('rahul') ? 'Rahul Verma' : 'Project Manager';
    } else if (emailLower.includes('analyst') || emailLower.includes('priya') || emailLower.includes('advisor') || emailLower.includes('business')) {
      role = 'Business Analyst';
      detectedName = emailLower.includes('priya') ? 'Priya Sharma' : 'Business Analyst';
    } else {
      role = 'Employee';
      const handle = emailLower.split('@')[0];
      detectedName = handle.charAt(0).toUpperCase() + handle.slice(1);
    }
    
    const session = { email: loginEmail, name: detectedName, role };
    setUserSession(session);
    localStorage.setItem('nev_user_session', JSON.stringify(session));
  };

  const handleLogout = () => {
    setUserSession(null);
    localStorage.removeItem('nev_user_session');
  };

  // Unified Database-Backed Employee Roster Registry
  const employeeRoster = useMemo(() => {
    const list = [
      ...employees.map(emp => emp.name),
      'Kavya Mudhiraj', 'Rahul Verma', 'Priya Sharma', 'Amit Patel', 'Nisha Gupta' // fallback list
    ];
    return Array.from(new Set([...list, ...expenses.map(e => e.employeeName)]));
  }, [employees, expenses]);

  const handleCreateEmployee = async (name: string) => {
    if (!name.trim()) return;
    const exists = employees.some(emp => emp.name.toLowerCase() === name.trim().toLowerCase());
    if (exists) return;

    await addEmployee({
      name: name.trim(),
      email: `${name.trim().toLowerCase().replace(/\s+/g, '.')}@nev.co.in`,
      department: 'Operations',
      managerName: 'Rahul Verma',
      spendingLimit: 120000
    });
  };

  const employeeName = userSession?.name || "Kavya Mudhiraj";

  if (!userSession) {
    return (
      <CompanyLoginGate 
        onLoginSuccess={(session) => {
          setUserSession(session);
          localStorage.setItem('nev_user_session', JSON.stringify(session));
        }} 
      />
    );
  }

  return (
    <div className={`min-h-screen bg-background text-foreground flex font-sans transition-colors duration-200 select-none ${isDarkMode ? 'dark' : 'light-mode-active'}`}>
      
      {/* 1. COLLAPSIBLE DESKTOP SIDEBAR */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        userName={userSession?.name}
        userEmail={userSession?.email}
        userRole={userSession?.role}
        onLogout={handleLogout}
      />

      {/* 2. RESPONSIVE MOBILE OVERLAY DRAWER */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden animate-in fade-in duration-150">
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-xs" 
            onClick={() => setIsMobileSidebarOpen(false)}
          />
          <div className="relative flex flex-col w-64 max-w-xs bg-card border-r border-border h-full p-4 animate-in slide-in-from-left duration-200 text-left">
            <div className="flex items-center justify-between pb-4 border-b border-border mb-4">
              <span className="font-semibold text-sm font-heading text-foreground">Expense Hub Menu</span>
              <button 
                onClick={() => setIsMobileSidebarOpen(false)}
                className="p-1 hover:bg-muted rounded text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <nav className="flex-1 space-y-1">
              {[
                { name: 'Overview', icon: CheckCircle2 },
                { name: 'Upload Bill', icon: Sparkles },
                { name: 'All Expenses', icon: FileText },
                { name: 'Expense Analytics', icon: Activity },
                { name: 'Employee Expenses', icon: Users },
                { name: 'Reports', icon: FileCheck },
                { name: 'Settings', icon: SettingsIcon },
              ].map((tab) => (
                <button
                  key={tab.name}
                  onClick={() => {
                    setActiveTab(tab.name);
                    setIsMobileSidebarOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                    activeTab === tab.name 
                      ? 'bg-muted text-foreground font-semibold shadow-sm border-l-2 border-blue-500 rounded-l-none' 
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  {tab.name}
                </button>
              ))}
            </nav>

            <div className="border-t border-border pt-4 flex items-center justify-between">
              <p className="text-[10px] text-muted-foreground font-mono truncate">
                Role: <span className="font-semibold text-blue-400">{userSession?.role}</span>
              </p>
              <button 
                onClick={handleLogout}
                className="text-[9px] font-mono font-bold text-rose-500 hover:underline uppercase"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. CORE CONTENT COMPILER */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen overflow-y-auto">
        <Navbar 
          isDarkMode={isDarkMode} 
          toggleDarkMode={toggleDarkMode}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onMenuClick={() => setIsMobileSidebarOpen(true)}
          activeTab={activeTab}
          userName={userSession?.name}
          userRole={userSession?.role}
          onLogout={handleLogout}
        />

        <main className="flex-1 p-6 space-y-6 max-w-7xl w-full mx-auto" id="main-view-canvas">
          {/* DATABASE loading screen */}
          {loading && (
            <div className="flex flex-col items-center justify-center p-16 space-y-3.5">
              <RefreshCw className="h-8 w-8 text-blue-500 animate-spin" />
              <p className="text-xs text-muted-foreground font-mono uppercase tracking-widest">
                Fetching secure GSTR Ledger dataset...
              </p>
            </div>
          )}

          {!loading && errorStatus && (
            <div className="p-6 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl max-w-lg mx-auto text-left space-y-4 text-xs">
              <div>
                <p className="font-semibold text-sm">Server synchronization disruption</p>
                <p className="mt-1 text-red-300 font-mono">{errorStatus}</p>
                <p className="text-[10px] text-muted-foreground mt-2">Please ensure that the full-stack development server has rebooted correctly.</p>
              </div>
              <div>
                <button
                  onClick={() => fetchDb()}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg shadow-sm transition cursor-pointer flex items-center gap-1.5"
                >
                  <RefreshCw className="h-3.5 w-3.5 animate-spin-hover" />
                  Retry Connection
                </button>
              </div>
            </div>
          )}

          {!loading && !errorStatus && (
            <>
              {/* TAB A: OVERVIEW PANEL WITH THE BEAUTIFUL COMBINATION GRID */}
              {activeTab === 'Overview' && (
                <div className="space-y-6 animate-in fade-in duration-200 text-left" id="panel-overview">
                  
                  {/* Hero welcome header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h1 className="text-xl sm:text-2xl font-bold font-heading text-foreground tracking-tight">
                        Namaste, {employeeName}
                      </h1>
                      <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                        Operational overview of your firm's Indian GST tracking, automated OCR claims, and verified outflows.
                      </p>
                    </div>
                    
                    <div className="flex gap-3 shrink-0">
                      <button
                        onClick={() => setActiveTab('Upload Bill')}
                        className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-sm transition"
                      >
                        <Sparkles className="h-4 w-4" />
                        AI Scan Bill Receipt
                      </button>
                    </div>
                  </div>

                  {/* Kpi Board cards */}
                  <KpiCards 
                    revenue={kpis.totalRevenue}
                    expenses={kpis.totalExpenses}
                    netProfit={kpis.netProfit}
                    savingsRate={kpis.savingsRate}
                    pendingClaims={kpis.pendingVerification}
                    gstCredits={kpis.gstCreditTotal}
                    monthlyBudget={settings.monthlyBudget}
                    yearlyRevenue={settings.yearlyRevenue}
                  />

                  {/* Combination grid: Highlights, Recent files */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    
                    {/* Brief Recent Ledger Files table */}
                    <div className="lg:col-span-2 bg-card border border-border rounded-xl p-5 shadow-sm space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-border">
                        <div>
                          <h3 className="text-sm font-bold text-foreground">Recent Scan Activity Log</h3>
                          <p className="text-[10px] text-muted-foreground">Displaying latest corporate cash outflows scanned to ledger.</p>
                        </div>
                        <button
                          onClick={() => setActiveTab('All Expenses')}
                          className="flex items-center gap-1.5 text-xs text-blue-400 font-bold hover:underline"
                        >
                          See full ledger registry
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Spend index */}
                      <div className="divide-y divide-border text-xs">
                        {expenses.length === 0 ? (
                          <p className="text-muted-foreground italic text-center py-10">No bills logged. Engage "Upload Bill" page scanning module to log invoices.</p>
                        ) : (
                          expenses.slice(0, 5).map((exp) => {
                            const isSuspicious = exp.isSuspicious || exp.isDuplicate;
                            return (
                              <div key={exp.id} className="py-3 flex items-center justify-between hover:bg-muted/10 transition rounded px-2 text-left">
                                <div className="flex items-center gap-3 min-w-0">
                                  <div className={`p-1.5 rounded-md font-bold text-[9px] font-mono shrink-0 ${
                                    exp.status === 'Approved' 
                                      ? 'bg-blue-500/10 text-blue-500' 
                                      : exp.status === 'Pending' 
                                      ? 'bg-amber-500/10 text-amber-500' 
                                      : exp.status === 'Reimbursed'
                                      ? 'bg-blue-500/15 text-blue-400'
                                      : 'bg-rose-500/10 text-rose-500'
                                  }`}>
                                    {exp.id}
                                  </div>
                                  <div className="truncate">
                                    <p className="font-bold text-foreground flex items-center gap-1">
                                      {exp.vendorName}
                                      {isSuspicious && (
                                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" title={exp.suspiciousReason} />
                                      )}
                                    </p>
                                    <p className="text-[10px] text-muted-foreground mt-0.5 truncate">{exp.category} • Scanned by {exp.employeeName}</p>
                                  </div>
                                </div>
                                <div className="text-right shrink-0">
                                  <p className="font-mono font-bold text-foreground">
                                    ₹{exp.amount.toLocaleString('en-IN')}
                                  </p>
                                  <p className="text-[10px] text-muted-foreground mt-0.5">{exp.date}</p>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>

                    {/* Left Column: Quick Compliance audit tips */}
                    <div className="bg-card border border-border rounded-xl p-5 shadow-sm space-y-4 text-xs">
                      <div>
                        <h3 className="text-sm font-bold text-foreground">Firm Compliance Audit Score</h3>
                        <p className="text-[10px] text-muted-foreground">Compliance check on scanned corporate vouchers.</p>
                      </div>

                      <div className="space-y-3 pt-2">
                        <div className="p-3 bg-muted rounded-lg space-y-1">
                          <p className="text-muted-foreground uppercase text-[9px] font-mono tracking-wider">Average OCR Matching</p>
                          <p className="text-base font-bold text-blue-400">97.8% Confidence</p>
                        </div>

                        <div className="p-3 bg-muted rounded-lg space-y-1">
                          <p className="text-muted-foreground uppercase text-[9px] font-mono tracking-wider">GSTR Integrity Status</p>
                          <p className="text-base font-bold text-blue-400">Excellent (GSTR-2B Ready)</p>
                        </div>

                        <p className="text-muted-foreground text-[10px] leading-relaxed font-sans pt-1">
                          The artificial intelligence performs standard schema validation, cross-references vendor invoice keys against pre-existing items, and logs SGST/CGST tax components automatically. Discard high values dynamically using Managerial approval buttons.
                        </p>
                      </div>
                    </div>

                  </div>
                </div>
              )}

              {/* TAB B: OCR scanning uploader */}
              {activeTab === 'Upload Bill' && (
                <UploadBill 
                  onAddExpense={addExpense} 
                  employeeName={employeeName}
                  expenses={expenses}
                  employeeRoster={employeeRoster}
                />
              )}

              {/* TAB C: ALL EXPENSES LIST REGISTRY AND LOGS */}
              {activeTab === 'All Expenses' && (
                <AllExpenses 
                  expenses={expenses}
                  onDeleteExpense={deleteExpense}
                  onUpdateStatus={updateExpenseStatus}
                  onResetDb={resetDb}
                  onAddManual={addExpense}
                />
              )}

              {/* TAB D: EXPENSE ANALYTICS BOARD */}
              {activeTab === 'Expense Analytics' && (
                <ExpenseAnalytics 
                  expenses={expenses}
                  monthlyTrend={monthlyTrend}
                  categoryExpenses={categoryExpenses}
                />
              )}

              {/* TAB E: EMPLOYEE OUTFLOWS CLAIM AND BULK DISBURSEMENT */}
              {activeTab === 'Employee Expenses' && (
                <EmployeeExpenses 
                  expenses={expenses}
                  onUpdateStatus={updateExpenseStatus}
                  employeeRoster={employeeRoster}
                  onCreateEmployee={handleCreateEmployee}
                  userRole={userSession?.role}
                />
              )}

              {/* TAB F: GST AND STRATEGIC ACCOUNTING REPORTS */}
              {activeTab === 'Reports' && (
                <Reports 
                  expenses={expenses}
                  settings={settings}
                />
              )}

              {/* TAB G: LEGAL CONFIGURATION SETTINGS */}
              {activeTab === 'Settings' && (
                <Settings 
                  settings={settings}
                  expenses={expenses}
                  onUpdateSettings={updateSettings}
                  onResetDb={resetDb}
                  employees={employees}
                  onAddEmployee={addEmployee}
                  onUpdateEmployee={updateEmployee}
                  onDeleteEmployee={deleteEmployee}
                />
              )}
            </>
          )}
        </main>
      </div>

    </div>
  );
}
