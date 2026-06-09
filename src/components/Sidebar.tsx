import React from 'react';
import { 
  LayoutDashboard, 
  Sparkles, 
  FileText, 
  LineChart, 
  Users, 
  FileCheck, 
  Settings, 
  ChevronLeft, 
  ChevronRight, 
  Coins,
  LogOut,
  Building2
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  userName?: string;
  userEmail?: string;
  userRole?: string;
  onLogout?: () => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  collapsed,
  setCollapsed,
  userName,
  userEmail,
  userRole,
  onLogout,
}: SidebarProps) {
  const menuItems = [
    { name: 'Overview', icon: LayoutDashboard },
    { name: 'Upload Bill', icon: Sparkles },
    { name: 'All Expenses', icon: FileText },
    { name: 'Expense Analytics', icon: LineChart },
    { name: 'Employee Expenses', icon: Users },
    { name: 'Reports', icon: FileCheck },
    { name: 'Settings', icon: Settings },
  ];

  return (
    <aside 
      id="desktop-sidebar"
      className={`relative h-screen bg-background border-r border-border flex flex-col justify-between transition-all duration-300 md:flex ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div>
        {/* Sidebar Header Brand */}
        <div className={`p-6 flex items-center gap-3 border-b border-border ${collapsed ? 'justify-center' : 'justify-between'}`}>
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="p-1.5 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-lg flex items-center justify-center shrink-0">
              <Building2 className="h-4 w-4" id="brand-logo-icon" />
            </div>
            {!collapsed && (
              <div className="flex flex-col min-w-0 text-left">
                <span className="font-heading font-extrabold text-[13px] tracking-wide text-foreground uppercase truncate">
                  NEV Infotech
                </span>
                <span className="text-[8px] text-blue-500 font-mono font-bold tracking-wider leading-none">
                  CORP LEDGER
                </span>
              </div>
            )}
          </div>
          {!collapsed && (
            <button
              id="sidebar-collapse-btn-desktop"
              onClick={() => setCollapsed(true)}
              className="hidden md:flex p-1 w-7 h-7 hover:bg-muted text-muted-foreground rounded-md items-center justify-center transition"
              title="Collapse Sidebar"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Navigation Menu Links */}
        <nav className="p-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.name;
            return (
              <button
                key={item.name}
                id={`sidebar-tab-${item.name.toLowerCase()}`}
                onClick={() => setActiveTab(item.name)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition duration-150 ${
                  isActive
                    ? 'bg-muted text-foreground border-l-2 border-blue-500 rounded-l-none'
                    : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                } ${collapsed ? 'justify-center' : ''}`}
                title={item.name}
              >
                <Icon className={`h-5 w-5 shrink-0 ${isActive ? 'text-blue-500' : 'text-muted-foreground group-hover:text-foreground'}`} />
                {!collapsed && <span className="truncate">{item.name}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Expanded Collapse Button for collapsed status */}
      {collapsed && (
        <div className="p-4 flex justify-center border-t border-border">
          <button
            id="sidebar-expand-btn-desktop"
            onClick={() => setCollapsed(false)}
            className="p-2 hover:bg-muted text-muted-foreground rounded-md transition"
            title="Expand Sidebar"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
      {!collapsed && (
        <div className="p-4 border-t border-border space-y-2">
          <div className="flex items-center justify-between gap-2 p-1.5 rounded-lg bg-muted/60 text-foreground">
            <div className="flex items-center gap-2 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center justify-center text-xs font-semibold shrink-0">
                {(userName || "Kavya Mudhiraj").split(' ').map(n => n[0]).join('')}
              </div>
              <div className="overflow-hidden text-left">
                <h4 className="font-bold text-xs truncate text-slate-200">{userName || "Kavya Mudhiraj"}</h4>
                <p className="text-[9px] text-blue-400 font-mono font-bold truncate uppercase tracking-wider">{userRole || "Employee"}</p>
              </div>
            </div>

            {onLogout && (
              <button 
                onClick={onLogout}
                className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-rose-400 rounded transition shrink-0"
                title="Logout from NEV Infotech Workspace"
                id="btn-sidebar-workspace-logout"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
