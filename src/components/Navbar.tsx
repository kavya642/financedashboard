import React, { useState } from 'react';
import { 
  Sun, 
  Moon, 
  Search, 
  Bell, 
  Menu,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  X,
  LogOut,
  Trash2
} from 'lucide-react';
import { REPLAY_ALERTS } from '../data';

interface NavbarProps {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onMenuClick: () => void;
  activeTab: string;
  userName?: string;
  userRole?: string;
  onLogout?: () => void;
}

export default function Navbar({
  isDarkMode,
  toggleDarkMode,
  searchQuery,
  setSearchQuery,
  onMenuClick,
  activeTab,
  userName,
  userRole,
  onLogout,
}: NavbarProps) {
  const [showAlerts, setShowAlerts] = useState(false);
  const [alerts, setAlerts] = useState(REPLAY_ALERTS);

  const clearAlert = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setAlerts((prev) => prev.filter((alert) => alert.id !== id));
  };

  return (
    <header className="sticky top-0 z-40 w-full h-16 bg-background border-b border-border flex items-center justify-between px-6">
      {/* Search Input and Collapsible Drawer Toggle */}
      <div className="flex items-center gap-4 w-full max-w-md">
        <button
          id="mobile-sidebar-toggle"
          onClick={onMenuClick}
          className="md:hidden p-2 text-muted-foreground hover:bg-muted rounded-lg transition"
          title="Toggle Navigation Menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="relative w-full overflow-hidden">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-muted-foreground">
            <Search className="h-4 w-4" />
          </span>
          <input
            id="navbar-search-input"
            type="text"
            placeholder="Search transactions, accounts, or categories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-muted border border-border rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring transition text-foreground"
          />
        </div>
      </div>

      {/* Right Navbar Controls */}
      <div className="flex items-center gap-4">
        {/* Dark Mode Toggle */}
        <button
          id="dark-mode-toggle"
          onClick={toggleDarkMode}
          className="p-2 text-muted-foreground hover:bg-muted hover:text-foreground rounded-lg transition"
          title={isDarkMode ? 'Activate Light Theme' : 'Activate Dark Theme'}
        >
          {isDarkMode ? (
            <Sun className="h-5 w-5 text-amber-500" />
          ) : (
            <Moon className="h-5 w-5 text-slate-700" />
          )}
        </button>

        {/* Notifications and Alerts Panel */}
        <div className="relative">
          <button
            id="navbar-notifications-btn"
            onClick={() => setShowAlerts(!showAlerts)}
            className="p-2 text-muted-foreground hover:bg-muted hover:text-foreground rounded-lg transition relative"
            title="System Alert Logs"
          >
            <Bell className="h-5 w-5" />
            {alerts.length > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-destructive rounded-full border-2 border-card" />
            )}
          </button>

          {showAlerts && (
            <div 
              id="notifications-dropdown-panel"
              className="absolute right-0 mt-2 w-80 bg-card border border-border shadow-xl rounded-lg overflow-hidden py-1 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
            >
              <div className="flex items-center justify-between px-4 py-2 border-b border-border">
                <span className="text-xs font-bold text-foreground">Corporate Inbox & Alerts</span>
                {alerts.length > 0 && (
                  <button 
                    onClick={() => setAlerts([])}
                    className="text-[10px] text-rose-500 hover:text-rose-600 hover:underline font-semibold"
                  >
                    Delete all mails
                  </button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-border">
                {alerts.length === 0 ? (
                  <div className="p-4 text-center text-xs text-muted-foreground">
                    No new mail notifications or logs.
                  </div>
                ) : (
                  alerts.map((alert) => (
                    <div key={alert.id} className="p-3 flex items-start gap-2.5 hover:bg-muted transition text-left group">
                      {alert.type === 'info' && (
                        <CheckCircle2 className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                      )}
                      {alert.type === 'warning' && (
                        <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                      )}
                      {alert.type === 'error' && (
                        <XCircle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1 pr-1">
                        <p className="text-xs text-foreground leading-relaxed">
                          {alert.text}
                        </p>
                      </div>
                      <button 
                        onClick={(e) => clearAlert(alert.id, e)}
                        className="p-1 text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 rounded transition shrink-0"
                        title="Delete record permanently"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Separator */}
        <div className="h-6 w-[1px] bg-border" />

        {/* App User Status Display */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:block text-right">
            <h5 className="text-xs font-semibold text-slate-200">{userName || "Kavya Mudhiraj"}</h5>
            <p className="text-[10px] text-blue-400 font-mono font-semibold text-right">{userRole || "Employee"}</p>
          </div>
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-sm shrink-0 border border-border">
            {(userName || "Kavya Mudhiraj").split(' ').map(n=>n[0]).join('')}
          </div>
          {onLogout && (
            <button
              onClick={onLogout}
              className="p-1.5 hover:bg-muted text-muted-foreground hover:text-rose-400 rounded-lg transition"
              title="Logout from NEV Infotech Workspace"
              id="btn-navbar-logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
