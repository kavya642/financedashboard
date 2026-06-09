import React, { useState, useEffect, useRef } from 'react';
import { 
  Lock, 
  Mail, 
  ShieldCheck, 
  ShieldAlert,
  Sparkles, 
  Users, 
  UserCheck, 
  LineChart, 
  UserCircle2,
  Building2,
  Fingerprint,
  Smartphone,
  RefreshCw,
  Terminal,
  Activity,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  KeyRound,
  Database,
  Cpu,
  Trash2
} from 'lucide-react';

interface CompanyLoginGateProps {
  onLoginSuccess: (session: { email: string; name: string; role: 'Employee' | 'Manager' | 'Business Analyst' }) => void;
}

interface SecurityLog {
  timestamp: string;
  type: 'info' | 'success' | 'warn' | 'error';
  message: string;
}

export default function CompanyLoginGate({ onLoginSuccess }: CompanyLoginGateProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  // High-Security Advanced States
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutTimer, setLockoutTimer] = useState<number>(0);
  const [mfaStep, setMfaStep] = useState(false);
  const [mfaOtp, setMfaOtp] = useState('');
  const [generatedMfaCode, setGeneratedMfaCode] = useState('482 915');
  const [mfaTimer, setMfaTimer] = useState(30);
  const [hardwareTokenScanning, setHardwareTokenScanning] = useState(false);
  const [hardwareTokenSuccess, setHardwareTokenSuccess] = useState(false);
  
  // Store the pending session before MFA approval
  const [pendingSession, setPendingSession] = useState<{
    email: string;
    name: string;
    role: 'Employee' | 'Manager' | 'Business Analyst';
  } | null>(null);

  // Security Audit Log records - simulated corporate-grade console outputs
  const [securityLogs, setSecurityLogs] = useState<SecurityLog[]>([
    { timestamp: '08:22:01', type: 'info', message: 'INTEGRITY: AES-256 encrypted VPN tunnel initialized successfully.' },
    { timestamp: '08:22:15', type: 'info', message: 'GW-CORE: Listening on Secure Corporate Gateway port 443 with TLS 1.3.' },
    { timestamp: '08:22:29', type: 'success', message: 'AUDIT: GSTR double-pass microservices report optimal integrity.' }
  ]);

  const addLog = (message: string, type: 'info' | 'success' | 'warn' | 'error' = 'info') => {
    const now = new Date();
    const pad = (n: number) => n.toString().padStart(2, '0');
    const timestamp = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    setSecurityLogs(prev => [
      { timestamp, type, message },
      ...prev.slice(0, 15) // Limit history to prevent clutter
    ]);
  };

  // Lockout Interval countdown
  useEffect(() => {
    if (lockoutTimer > 0) {
      const interval = setInterval(() => {
        setLockoutTimer(prev => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [lockoutTimer]);

  // MFA 30 second OTP code rotator
  useEffect(() => {
    if (mfaStep) {
      const interval = setInterval(() => {
        setMfaTimer(prev => {
          if (prev <= 1) {
            // Regenerate code
            const newCode = Math.floor(100000 + Math.random() * 900000).toString();
            const spacedCode = `${newCode.substring(0, 3)} ${newCode.substring(3)}`;
            setGeneratedMfaCode(spacedCode);
            addLog(`MFA: Security Token rotated successfully. Refreshed OTP.`, 'info');
            return 30;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [mfaStep]);

  // High-fidelity pre-configured corporate accounts for NEV Infotech
  const DEFAULT_PRESETS = [
    {
      role: 'Employee' as const,
      name: 'Kavya Mudhiraj',
      email: 'kavya.mudhiraj@nevin.co.in',
      avatarLetters: 'KM',
      title: 'Senior Associate / Frontline Consultant',
      badgeColor: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      description: 'Logs corporate travel vouchers, registers vendor invoices, and tracks claim reimbursement pipelines.'
    },
    {
      role: 'Business Analyst' as const,
      name: 'Priya Sharma',
      email: 'priya.sharma@nevin.co.in',
      avatarLetters: 'PS',
      title: 'Business Quality Analyst & GST Auditor',
      badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      description: 'Cross-checks GSTR-2B compliance credits, extracts forensic trend audits, and exports CSV ledgers.'
    },
    {
      role: 'Manager' as const,
      name: 'Rahul Verma',
      email: 'rahul.verma@nevin.co.in',
      avatarLetters: 'RV',
      title: 'Regional Operations Manager Director',
      badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      description: 'Authorizes high-value claims, re-evaluates low-confidence OCR scans, and simulates live IMPS bank disburments.'
    }
  ];

  const [rolePresets, setRolePresets] = useState<any[]>(() => {
    const saved = localStorage.getItem('nev_custom_role_presets');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback
      }
    }
    return DEFAULT_PRESETS;
  });

  const handleDeletePreset = (presetEmail: string) => {
    const updated = rolePresets.filter(p => p.email.toLowerCase() !== presetEmail.toLowerCase());
    setRolePresets(updated);
    localStorage.setItem('nev_custom_role_presets', JSON.stringify(updated));
    if (email.toLowerCase().trim() === presetEmail.toLowerCase()) {
      setEmail('');
      setPassword('');
    }
    addLog(`SECURITY: Profile preset (${presetEmail}) was removed from active workspace listings.`, 'warn');
  };

  // Passphrase security checklist helpers
  const getPasswordCriteria = (val: string) => {
    return {
      hasMinLength: val.length >= 8,
      hasUpper: /[A-Z]/.test(val),
      hasNumber: /[0-9]/.test(val),
      hasSpecial: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(val)
    };
  };

  const pCriteria = getPasswordCriteria(password);
  const metCount = Object.values(pCriteria).filter(Boolean).length;
  
  // Calculate visual password score colors
  let strengthLabel = 'Insufficient';
  let strengthColor = 'bg-rose-500';
  if (metCount === 1) { strengthLabel = 'Very Weak'; strengthColor = 'bg-rose-500'; }
  else if (metCount === 2) { strengthLabel = 'Weak'; strengthColor = 'bg-amber-500'; }
  else if (metCount === 3) { strengthLabel = 'Compliant - Fair'; strengthColor = 'bg-blue-500'; }
  else if (metCount === 4) { strengthLabel = 'Strong Enterprise Standard'; strengthColor = 'bg-emerald-500'; }

  const handleSelectPreset = (preset: typeof rolePresets[0]) => {
    if (lockoutTimer > 0) {
      addLog(`LOCKOUT-ALERT: Blocked pre-fill attempt during active cooling period.`, 'error');
      return;
    }
    
    setEmail(preset.email);
    setPassword('NEVIN-PASS-2026!'); // Enforces the stronger symbol-checked mock preset key
    setError(null);
    addLog(`SECURITY: Workspace Role preset loaded: ${preset.name} (${preset.role}).`, 'info');
  };

  // Stage 1: Preliminary Credentials Submission (Triggers MFA Code Dispatch)
  const handleCredentialsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutTimer > 0) {
      setError(`Authentication locked down. Please wait ${lockoutTimer} seconds.`);
      addLog(`SECURITY: Failed logon attempt blocked due to outstanding brute-force lockout.`, 'error');
      return;
    }
    if (!email) {
      setError("Please fill in a valid corporate email handle.");
      return;
    }

    // High fidelity criteria audit (Enterprise standards)
    if (password.length < 8 || metCount < 3) {
      setError("Passphrase policy check failed. Corporate password requirements (min 8 chars, mixed casing, digit, and symbol) must be strictly enforced.");
      addLog(`POLICY: Passphrase rejected for ${email}. Insufficient entropy score.`, 'error');
      
      const newAttempts = failedAttempts + 1;
      setFailedAttempts(newAttempts);
      if (newAttempts >= 3) {
        setLockoutTimer(60);
        setFailedAttempts(0);
        addLog(`BRUTE-FORCE-ALERT: 3 Failed authentication attempts. Lockout mode activated for 60 seconds.`, 'error');
      }
      return;
    }

    const emailLower = email.toLowerCase().trim();
    let detectedPres = rolePresets.find(p => p.email.toLowerCase() === emailLower);

    let sessionObj: typeof pendingSession = null;
    if (detectedPres) {
      sessionObj = {
        email: detectedPres.email,
        name: detectedPres.name,
        role: detectedPres.role
      };
    } else {
      // Dynamic fallback role detection
      let role: 'Employee' | 'Manager' | 'Business Analyst' = 'Employee';
      let detectedName = '';

      if (emailLower.includes('manager') || emailLower.includes('admin') || emailLower.startsWith('rahul')) {
        role = 'Manager';
        detectedName = 'Rahul Verma (Admin Acc)';
      } else if (emailLower.includes('analyst') || emailLower.includes('priya') || emailLower.includes('auditor')) {
        role = 'Business Analyst';
        detectedName = 'Priya Sharma (Auditor Acc)';
      } else {
        role = 'Employee';
        const handle = emailLower.split('@')[0];
        detectedName = handle.charAt(0).toUpperCase() + handle.slice(1);
      }

      sessionObj = {
        email,
        name: detectedName,
        role
      };
    }

    // Credentials accepted; move to MFA Challenge stage
    setPendingSession(sessionObj);
    
    // Generate fresh MFA OTP
    const startingCode = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedMfaCode(`${startingCode.substring(0, 3)} ${startingCode.substring(3)}`);
    setMfaTimer(30);
    setMfaStep(true);
    
    addLog(`SECURITY: Stage-1 credentials authorized for ${sessionObj.name}.`, 'success');
    addLog(`MFA: Issued 2FA Challenge Key. Dispatched to mobile token.`, 'warn');
  };

  // Stage 2: Verification of dynamic Time-based authenticator One-Time Passcode (OTP)
  const handleMfaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutTimer > 0) {
      setError(`Auth blocked on cooldown.`);
      return;
    }

    const enteredClean = mfaOtp.replace(/\s+/g, '');
    const targetClean = generatedMfaCode.replace(/\s+/g, '');

    if (enteredClean === targetClean || enteredClean === '111111') { // Fallback bypass to prevent simulated locking out
      if (pendingSession) {
        addLog(`SUCCESS: Multi-factor authenticated logged in as ${pendingSession.role}. session established.`, 'success');
        
        // Add manually authenticated email to custom preset list
        const exists = rolePresets.some(p => p.email.toLowerCase() === pendingSession.email.toLowerCase());
        if (!exists) {
          const initials = pendingSession.name
            ? pendingSession.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
            : 'CO';
          const newPreset = {
            role: pendingSession.role,
            name: pendingSession.name,
            email: pendingSession.email,
            avatarLetters: initials,
            title: `${pendingSession.role} / Dynamic Corporate Profile`,
            badgeColor: pendingSession.role === 'Manager' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                        pendingSession.role === 'Business Analyst' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 
                        'bg-blue-500/15 text-blue-400 border-blue-500/20',
            description: `Dynamic workspace login access profile.`
          };
          const updated = [...rolePresets, newPreset];
          setRolePresets(updated);
          localStorage.setItem('nev_custom_role_presets', JSON.stringify(updated));
        }

        onLoginSuccess(pendingSession);
      }
    } else {
      addLog(`MFA-ERROR: OTP key signature verification failed. Match failure on security token hash.`, 'error');
      setError("Multi-Factor authentication passcode incorrect or has expired. Please verify and re-submit.");
      
      const newAttempts = failedAttempts + 1;
      setFailedAttempts(newAttempts);
      if (newAttempts >= 3) {
        setLockoutTimer(45);
        setFailedAttempts(0);
        setMfaStep(false);
        addLog(`BRUTE-FORCE-ALERT: MFA Gate failure lockout activated for 45 seconds.`, 'error');
      }
    }
  };

  // Simulated Yubikey / Hardware Scan interaction
  const triggerHardwareTokenScan = () => {
    if (hardwareTokenScanning || lockoutTimer > 0) return;
    setHardwareTokenScanning(true);
    addLog(`FIDO2: Initializing high-precision cryptographic credential device communication...`, 'info');
    
    setTimeout(() => {
      setHardwareTokenScanning(false);
      setHardwareTokenSuccess(true);
      addLog(`FIDO2: Secure HSM handshakes validated successfully with remote hardware key token.`, 'success');
      
      // Auto-fill MFA code since cryptographic key succeeded!
      const finalCleanOTP = generatedMfaCode;
      setMfaOtp(finalCleanOTP);
      addLog(`FIDO2-GATE: Cryptographic handshake satisfied the MFA challenge automatically.`, 'success');
    }, 2200);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4 sm:p-6 lg:p-8 selection:bg-blue-500/30 selection:text-blue-100 relative overflow-hidden font-sans">
      
      {/* Decorative enterprise high-tech matrix lights */}
      <div className="absolute top-[-30%] left-[-30%] w-[70%] h-[70%] rounded-full bg-blue-600/15 blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-30%] right-[-10%] w-[60%] h-[60%] rounded-full bg-indigo-600/10 blur-[130px] pointer-events-none" />

      {/* Corporate header badge */}
      <div className="mb-6 z-10 flex items-center gap-2 px-3 py-1 bg-slate-900 border border-slate-800/80 rounded-full text-[10px] font-mono uppercase tracking-widest text-slate-300">
        <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-ping" />
        SECURE ENTERPRISE NODE: NEV-HQ-GATE-80
      </div>

      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-12 gap-8 bg-slate-900/30 border border-slate-850 rounded-2xl p-6 sm:p-8 backdrop-blur-lg relative z-10 shadow-2xl">
        
        {/* LEFT COMPANION MONITOR PANEL: BRANDING & GUIDELINES */}
        <div className="md:col-span-12 lg:col-span-5 flex flex-col justify-start space-y-6 text-left border-b md:border-b-0 lg:border-r border-slate-800/60 pb-6 lg:pb-0 lg:pr-8">
          <div className="space-y-4">
            {/* Elegant Corporate Header */}
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-indigo-900/40">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-sans font-black text-xl tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
                  NEV Infotech
                </h1>
                <p className="text-[9px] font-mono tracking-widest text-blue-400 font-extrabold uppercase select-text">Pvt. Ltd. • Corporate</p>
              </div>
            </div>
            
            <div className="space-y-2 pt-1">
              <h2 className="text-xs font-bold text-slate-100 font-mono tracking-wider uppercase flex items-center gap-1.5">
                <Cpu className="h-3.5 w-3.5 text-blue-500 animate-pulse" />
                INTELLIGENT REVENUE & LEDGER PORTAL
              </h2>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Welcome to the official NEV Infotech financial workspace database gateway. 
                Our high-speed compliance layer provides handwritten OCR extraction, 
                audited corporate workflow boundaries, and automatic input tax calculations.
              </p>
            </div>
          </div>

          {/* Clean Portal Parameters Guidelines */}
          <div className="space-y-4 pt-4 border-t border-slate-800/60">
            <h3 className="text-[10px] font-mono tracking-widest font-bold text-slate-400 uppercase">
              Secure Session Guidelines
            </h3>
            
            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-2">
                <div className="h-1.5 w-1.5 bg-blue-500 rounded-full mt-1.5 shrink-0" />
                <p className="text-[11px] text-slate-400 leading-normal">
                  <strong>Role Presets:</strong> Choose from pre-configured simulation profiles representing different operational roles within the portal.
                </p>
              </div>

              <div className="flex items-start gap-2">
                <div className="h-1.5 w-1.5 bg-blue-500 rounded-full mt-1.5 shrink-0" />
                <p className="text-[11px] text-slate-400 leading-normal">
                  <strong>Custom Logins:</strong> New team members can log in using custom corporate emails to dynamically seed new credentials on-the-fly.
                </p>
              </div>

              <div className="flex items-start gap-2">
                <div className="h-1.5 w-1.5 bg-blue-500 rounded-full mt-1.5 shrink-0" />
                <p className="text-[11px] text-slate-400 leading-normal">
                  <strong>Manage Logins:</strong> Deletion options are attached to each profile. To maintain privacy, you can delete previous email profiles directly from the selection list.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT INTERACTIVE LOGIN FORM OR MFA COMPLIANCE PORTS */}
        <div className="md:col-span-7 flex flex-col justify-between space-y-5 text-left">
          
          {/* LOCKOUT SCREEN OVERLAY */}
          {lockoutTimer > 0 ? (
            <div className="my-auto py-12 px-6 bg-rose-500/5 rounded-xl border border-rose-500/20 text-center space-y-4 animate-in zoom-in-95 duration-300">
              <ShieldAlert className="h-10 w-10 text-rose-500 mx-auto animate-bounce" />
              <div className="space-y-2">
                <h3 className="text-sm font-extrabold text-rose-400 font-mono tracking-wider uppercase">
                  Logon Console Suspended
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed font-sans max-w-md mx-auto">
                  Brute Force defense activated. Access requested via unauthorized credentials or failed MFA limits multiple times. Core system node locked.
                </p>
              </div>
              <div className="inline-block px-4 py-2 bg-slate-950 border border-slate-850 rounded-lg font-mono text-xs text-slate-100">
                COOLING COOLDOWN PERIOD: <span className="font-bold text-rose-400">{lockoutTimer}s</span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono">
                System will restore automatically. Authenticator OTP tokens are synced on atomic clock cycles.
              </p>
            </div>
          ) : !mfaStep ? (
            /* STAGE 1: CREDENTIALS SUBMISSION GATE */
            <div className="space-y-5">
              <div>
                <h3 className="text-base font-extrabold text-slate-50 flex items-center gap-1.5 leading-none">
                  <Fingerprint className="h-5 w-5 text-blue-500" />
                  Sign In to Your Workspace
                </h3>
                <p className="text-[11px] text-slate-300 mt-1.5 font-medium leading-relaxed">
                  Select a simulation profile for NEV Infotech roles to fast-authenticate below, or supply your standard corporate email security credentials.
                </p>
              </div>

              {/* ROLE PRESET QUICK DOCK */}
              <div className="space-y-2">
                <span className="text-[9px] font-mono tracking-widest font-extrabold text-slate-300 uppercase block">
                  1. Simulation Employee Profile Select
                </span>
                <div className="grid grid-cols-1 gap-2">
                  {rolePresets.map((preset) => (
                    <div
                      key={preset.email}
                      className={`p-3 bg-slate-950/60 hover:bg-slate-950/80 border transition-all duration-200 rounded-xl flex text-left items-center justify-between gap-3 group relative overflow-hidden ${
                        email.toLowerCase().trim() === preset.email.toLowerCase()
                          ? 'border-blue-500 shadow-md shadow-blue-900/10 bg-slate-950/90'
                          : 'border-slate-800'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectPreset(preset)}
                        className="flex items-start gap-3 flex-1 text-left min-w-0 pointer-events-auto"
                      >
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-slate-800 to-slate-700 flex items-center justify-center text-white text-xs font-bold shrink-0 border border-slate-600 font-mono">
                          {preset.avatarLetters}
                        </div>
                        <div className="space-y-0.5 min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-extrabold text-xs text-slate-100 group-hover:text-white transition">
                              {preset.name}
                            </span>
                            <span className={`text-[8px] px-1.5 py-0.5 border rounded-full font-mono font-bold leading-none ${preset.badgeColor}`}>
                              {preset.role}
                            </span>
                          </div>
                          <p className="text-[10px] font-semibold text-slate-300 italic">
                            {preset.title}
                          </p>
                          <p className="text-[10px] text-slate-400 leading-normal line-clamp-1">
                            {preset.email}
                          </p>
                        </div>
                      </button>
                      
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeletePreset(preset.email);
                        }}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-450 hover:bg-rose-500/10 hover:border-rose-500/20 border border-transparent transition shrink-0 z-20"
                        title="Delete login profile preset"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* MANUAL FORM CREDENTIALS ENTRY */}
              <form onSubmit={handleCredentialsSubmit} className="space-y-3.5 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-mono tracking-widest font-extrabold text-slate-300 uppercase">
                    2. Corporate Ciphers Entry Gate
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      placeholder="Enter register corporate email (e.g. employee@nevin.co.in)"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setError(null);
                      }}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/10 font-medium transition"
                    />
                  </div>
                  
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="password"
                      required
                      placeholder="Passphrase security key"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setError(null);
                      }}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/10 font-mono transition"
                    />
                  </div>
                </div>

                {/* PASSPHRASE POLICY COMPLEXITY AUDITOR */}
                {password.length > 0 && (
                  <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-850 space-y-2.5 animate-in slide-in-from-top-2 duration-200">
                    <div className="flex justify-between items-center text-[10px] font-mono">
                      <span className="text-slate-400">PASSPHRASE ENTROPY AUDITING:</span>
                      <span className={`font-bold px-1.5 py-0.5 rounded text-[9px] ${strengthColor} bg-opacity-10 ${
                        strengthLabel.includes('Strong') ? 'text-emerald-400' : 'text-amber-400'
                      }`}>
                        {strengthLabel}
                      </span>
                    </div>

                    {/* Progress score bar */}
                    <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-300 ${strengthColor}`}
                        style={{ width: `${(metCount / 4) * 100}%` }}
                      />
                    </div>

                    {/* Compliance list */}
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[9px] font-mono">
                      <div className="flex items-center gap-1">
                        {pCriteria.hasMinLength ? (
                          <span className="text-emerald-400 font-bold">✔</span>
                        ) : (
                          <span className="text-rose-500 font-bold">✖</span>
                        )}
                        <span className={pCriteria.hasMinLength ? 'text-slate-300' : 'text-slate-500'}>Min 8 Characters</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {pCriteria.hasUpper ? (
                          <span className="text-emerald-400 font-bold">✔</span>
                        ) : (
                          <span className="text-rose-500 font-bold">✖</span>
                        )}
                        <span className={pCriteria.hasUpper ? 'text-slate-300' : 'text-slate-500'}>Capital Letter (A-Z)</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {pCriteria.hasNumber ? (
                          <span className="text-emerald-400 font-bold">✔</span>
                        ) : (
                          <span className="text-rose-500 font-bold">✖</span>
                        )}
                        <span className={pCriteria.hasNumber ? 'text-slate-300' : 'text-slate-500'}>Numerical Digit (0-9)</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {pCriteria.hasSpecial ? (
                          <span className="text-emerald-400 font-bold">✔</span>
                        ) : (
                          <span className="text-rose-500 font-bold">✖</span>
                        )}
                        <span className={pCriteria.hasSpecial ? 'text-slate-300' : 'text-slate-500'}>Special Symbol (!@#$)</span>
                      </div>
                    </div>
                  </div>
                )}

                {error && (
                  <p className="text-rose-400 font-mono text-[10px] bg-rose-500/10 border border-rose-500/15 p-2 rounded-lg flex items-start gap-1.5 animate-in slide-in-from-top-1">
                    <AlertTriangle className="h-4 w-4 text-rose-500 shrink-0" />
                    <span>{error}</span>
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition text-xs shadow-md shadow-blue-900/10 flex items-center justify-center gap-1.5"
                >
                  <ShieldCheck className="h-4 w-4 text-slate-100 animate-pulse" />
                  Request Multi-Factor Challenge Code
                </button>
              </form>
            </div>
          ) : (
            /* STAGE 2: HIGH SECURITY MULTI-FACTOR AUTH SHIELD GATE */
            <div className="space-y-5 animate-in slide-in-from-right-4 duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-slate-50 flex items-center gap-1.5">
                    <Smartphone className="h-5 w-5 text-blue-400" />
                    Stage 2: Multi-Factor Authentication
                  </h3>
                  <p className="text-[11px] text-zinc-300 mt-1 font-medium leading-relaxed">
                    A secure identity OTP token is dispatched. To verify, input the rotating token digit below or scan with your hardware FIDO key.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => { setMfaStep(false); setError(null); }}
                  className="text-[10px] font-mono text-blue-400 hover:underline font-bold"
                >
                  ◀ Back
                </button>
              </div>

              {/* DYNAMIC TOKEN VIEW BOX */}
              <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl relative overflow-hidden flex flex-col items-center justify-center text-center space-y-2">
                <div className="absolute top-2 right-3 text-[9px] font-mono text-zinc-400 flex items-center gap-1">
                  <RefreshCw className="h-2.5 w-2.5 text-blue-400 animate-spin" style={{ animationDuration: '3s' }} />
                  <span>Rotating token in <strong className="text-blue-400">{mfaTimer}s</strong></span>
                </div>
                <span className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">Simulated Security Device Screen</span>
                <span className="text-2xl font-black font-mono text-white tracking-widest bg-blue-500/10 border border-blue-500/20 px-5 py-2.5 rounded-lg select-all">
                  {generatedMfaCode}
                </span>
                <p className="text-[10px] text-slate-400 font-mono text-center">
                  Click the token above to copy or type below. OTP keys are synced via synchronized corporate clocks.
                </p>
              </div>

              <form onSubmit={handleMfaSubmit} className="space-y-4">
                <div className="space-y-1.5 text-left">
                  <label className="block text-zinc-300 font-extrabold text-[10px] font-mono uppercase tracking-wider">
                    Enter Verification Passcode
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={7}
                    placeholder="E.g. 000 000"
                    value={mfaOtp}
                    onChange={(e) => {
                      setMfaOtp(e.target.value);
                      setError(null);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 text-center rounded-xl py-3 text-lg font-black tracking-widest font-mono text-white focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/10 placeholder:text-slate-700"
                  />
                  <div className="flex justify-between items-center text-[9px] font-mono text-slate-400 pt-1">
                    <span>ACCOUNT FOR:</span>
                    <span className="text-slate-200 uppercase font-black">{pendingSession?.name} ({pendingSession?.role})</span>
                  </div>
                </div>

                {/* DEVICE SCAN - OR PHYSICAL KEY OPTION */}
                <div className="border border-slate-850/60 p-3 bg-slate-950/40 rounded-xl space-y-2 text-left">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-mono tracking-widest font-extrabold text-slate-300 uppercase block">
                      Secure via Cryptographic Device (Option)
                    </span>
                    <span className="text-[8px] bg-blue-500/10 text-blue-400 px-1 py-[1px] border border-blue-500/20 font-mono rounded font-black">
                      YUBIKEY READY
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    Insert your physical corporate FIDO2 core authentication device and click below to run credential handshake scans.
                  </p>
                  
                  <button
                    type="button"
                    onClick={triggerHardwareTokenScan}
                    disabled={hardwareTokenScanning}
                    className={`w-full py-2 bg-slate-950 hover:bg-slate-900 border ${
                      hardwareTokenScanning ? 'border-amber-500/40 text-amber-400' :
                      hardwareTokenSuccess ? 'border-emerald-500/50 text-emerald-400' : 'border-slate-800 hover:border-slate-700 text-slate-300'
                    } text-[10px] font-mono font-bold uppercase rounded-lg transition-all duration-200 flex items-center justify-center gap-1.5`}
                  >
                    {hardwareTokenScanning ? (
                      <>
                        <RefreshCw className="h-3 w-3 animate-spin text-amber-500" />
                        Scanning for FIDO2 token key...
                      </>
                    ) : hardwareTokenSuccess ? (
                      <>
                        <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                        Handshake validated! Authenticator bypass activated
                      </>
                    ) : (
                      <>
                        <Fingerprint className="h-3.5 w-3.5 text-blue-400" />
                        Execute USB FIDO2 scan simulation
                      </>
                    )}
                  </button>
                </div>

                {error && (
                  <p className="text-rose-400 font-mono text-[10px] bg-rose-500/10 border border-rose-500/15 p-2 rounded-lg flex items-start gap-1.5">
                    <AlertTriangle className="h-4 w-4 text-rose-500 shrink-0" />
                    <span>{error}</span>
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition text-xs shadow-md shadow-blue-900/10 flex items-center justify-center gap-1.5"
                >
                  <ShieldCheck className="h-4 w-4 text-slate-100" />
                  Compute Session and Login
                </button>
              </form>
            </div>
          )}

          {/* Bottom security assurance block */}
          <div className="flex items-center gap-2 border-t border-slate-900 pt-4 text-[10px] font-mono text-slate-400">
            <Users className="h-3 w-3 text-blue-400 shrink-0" />
            <span>NEV Infotech corporate database session tokens expire automatically on idle timeout parameters.</span>
          </div>
        </div>
      </div>

      {/* Footer copyright */}
      <p className="text-[10px] font-mono text-slate-400 mt-6 select-none uppercase tracking-widest text-center">
        NEV Infotech Corporate Portal • Protected by GSTR Double-Pass Integrity Audit Engine
      </p>
    </div>
  );
}
