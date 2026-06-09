import React, { useState, useRef, useMemo } from 'react';
import { 
  Upload, 
  FileText, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert,
  Loader2, 
  FileCheck,
  Percent,
  User,
  MapPin,
  Calendar,
  CreditCard,
  DollarSign,
  ShieldCheck,
  Lock,
  XCircle
} from 'lucide-react';
import { Expense, ExpenseCategory } from '../types';

interface UploadBillProps {
  onAddExpense: (exp: Omit<Expense, 'id'>) => Promise<any>;
  employeeName: string;
  expenses: Expense[];
  employeeRoster: string[];
}

export default function UploadBill({ onAddExpense, employeeName, expenses, employeeRoster }: UploadBillProps) {
  const [activeMode, setActiveMode] = useState<'ai' | 'manual'>('ai');
  const [isDragging, setIsDragging] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<any | null>(null);
  const [selectedSample, setSelectedSample] = useState<string | null>(null);
  const [scannedImagePreview, setScannedImagePreview] = useState<string | null>(null);
  const [fileMime, setFileMime] = useState<string>("image/png");
  const [successSaved, setSuccessSaved] = useState(false);
  const [bypassChecked, setBypassChecked] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Manual fallback form states
  const [manualForm, setManualForm] = useState({
    vendorName: '',
    invoiceNumber: '',
    date: new Date().toISOString().split('T')[0],
    amount: '',
    gstAmount: '',
    gstNumber: '',
    category: 'Miscellaneous',
    paymentMethod: 'UPI',
    description: '',
    employeeName: employeeName || 'Kavya Mudhiraj'
  });
  const [manualSuccessSaved, setManualSuccessSaved] = useState(false);

  // Helper to skip duplicate warning on non-specific placeholders
  const isPlaceholderInvoice = (num: string) => {
    const clean = num.trim().toLowerCase();
    return !clean || clean === 'n/a' || clean === 'na' || clean === 'none' || clean === 'unknown' || clean === 'null' || clean === '-' || clean === 'nil' || clean === 'undefined';
  };

  // Dynamic Real-time compliance checking
  const validation = useMemo(() => {
    if (!scanResult) return null;

    const invoiceNum = scanResult.invoiceNumber?.trim() || "";
    const vendor = scanResult.vendorName?.trim() || "";
    const amount = parseFloat(scanResult.amount) || 0;

    // 1. DUPLICATE TRANSACTION ID check
    // Match matching vendor and transaction invoice values, avoiding false-positive placeholder hits
    const duplicateMatch = isPlaceholderInvoice(invoiceNum) ? null : expenses.find(
      (e) =>
        !isPlaceholderInvoice(e.invoiceNumber || "") &&
        e.invoiceNumber?.trim().toLowerCase() === invoiceNum.toLowerCase() &&
        e.vendorName?.trim().toLowerCase() === vendor.toLowerCase()
    );
    const isDuplicate = !!duplicateMatch;

    // 2. HIGH-VALUE SPENDING ANOMALY check
    const limitMax = 25000; // standard corporate limit
    const categoryThresholds: Record<string, number> = {
      'Food & Meals': 8000,
      'Fuel': 10000,
      'Miscellaneous': 5000,
      'Employee Travel': 15000,
      'Hotel': 20000
    };
    const activeLimit = categoryThresholds[scanResult.category] || limitMax;
    const isHighValue = amount > activeLimit;

    // 3. MANDATORY GST COMPLIANCE check
    const gstRequiredCategories = [
      'Hotel', 'Office Rent', 'Electricity', 'Internet', 'Mobile Bills', 'Software Subscriptions', 'Equipment Purchases', 'Employee Travel'
    ];
    const isGstMandatory = gstRequiredCategories.includes(scanResult.category);
    // standard Indian GSTIN represents exactly 15 characters
    const isGstValid = !!scanResult.gstNumber && scanResult.gstNumber.trim().length === 15;
    const isGstAmountPresent = !!scanResult.gstAmount && parseFloat(scanResult.gstAmount) > 0;
    const isGstMissing = isGstMandatory && (!isGstValid || !isGstAmountPresent);

    // Fatal omissions blocking save
    const isVendorMissing = !vendor;
    const isDateMissing = !scanResult.date;
    const isAmountMissing = isNaN(amount) || amount <= 0;
    const isFatal = isDuplicate || isVendorMissing || isDateMissing || isAmountMissing;
    const isWarning = isHighValue || isGstMissing;

    // Action button state tracker
    const isSaveEnabled = !isFatal && (!isHighValue && !isGstMissing || bypassChecked);

    return {
      isDuplicate,
      duplicateMatch,
      isHighValue,
      activeLimit,
      isGstMissing,
      isGstValid,
      isGstMandatory,
      isVendorMissing,
      isDateMissing,
      isAmountMissing,
      isFatal,
      isWarning,
      isSaveEnabled
    };
  }, [scanResult, expenses, bypassChecked]);

  // Dynamic loading state messages for AI visual feed
  const [scanMessage, setScanMessage] = useState("");
  const scanCycles = [
    "Initializing Gemini Cloud Vision OCR engine...",
    "Scanning image pixel structures & layout coordinates...",
    "Extracting printed text lines & Indian GSTIN tokens...",
    "Classifying expense categories & assessing CGST/SGST ratios...",
    "Executing automatic duplicate & fraud verification rules..."
  ];

  // Simulated base64 receipt values for demo mode
  const samples = [
    {
      id: 'travel_ticket',
      title: 'IRCTC Shatabdi Train Bill',
      amount: '₹1,450',
      category: 'Employee Travel',
      icon: '🚇',
      image: '/samples/railway.png',
      desc: 'Shatabdi train ride from Delhi central to Jaipur HQ.'
    },
    {
      id: 'hotel_taj',
      title: 'Taj Hotels Bill Mumbai',
      amount: '₹28,500',
      category: 'Hotel',
      icon: '🏨',
      image: '/samples/taj.png',
      desc: 'Executive client stay accommodations. [Triggers >₹25k limit warning]'
    },
    {
      id: 'aws_bill',
      title: 'AWS Ingress Hosting Bill',
      amount: '₹14,450',
      category: 'Software Subscriptions',
      icon: '☁️',
      image: '/samples/aws.png',
      desc: 'AWS Cloud EC2 staging instances.'
    },
    {
      id: 'fuel_ioc',
      title: 'Indian Oil Petrol Slip',
      amount: '₹4,500',
      category: 'Fuel',
      icon: '⛽',
      image: '/samples/fuel.png',
      desc: 'Fuel refill for corporate delivery truck.'
    }
  ];

  const triggerScanCycles = (callback: () => void) => {
    let index = 0;
    setScanMessage(scanCycles[0]);
    const interval = setInterval(() => {
      index++;
      if (index < scanCycles.length) {
        setScanMessage(scanCycles[index]);
      } else {
        clearInterval(interval);
        callback();
      }
    }, 600);
  };

  const handleScanAPI = async (base64Data: string, mime: string, sampleId: string | null) => {
    setScanning(true);
    setSuccessSaved(false);
    
    triggerScanCycles(async () => {
      try {
        const payload = {
          fileBase64: base64Data,
          mimeType: mime,
          employeeName: employeeName || "Rahul Verma",
          sampleId: sampleId
        };

        const res = await fetch("/api/expenses/scan", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        });

        if (!res.ok) throw new Error("AI OCR Scan Failed");
        const parsed = await res.json();
        setScanResult(parsed);
        setBypassChecked(false); // Reset override on domestic scans
      } catch (err) {
        console.error(err);
      } finally {
        setScanning(false);
      }
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processFile(file);
  };

  const processFile = (file: File) => {
    setFileMime(file.type);
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setScannedImagePreview(base64);
      setSelectedSample(null);
      handleScanAPI(base64, file.type, null);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleSelectSample = (sample: typeof samples[0]) => {
    setSelectedSample(sample.id);
    setScannedImagePreview(null);
    // Use an elegant canvas-drawn placeholder to pass base64
    const canvas = document.createElement("canvas");
    canvas.width = 400;
    canvas.height = 150;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#1c1c1f";
      ctx.fillRect(0, 0, 400, 150);
      ctx.fillStyle = "#3b82f6";
      ctx.font = "bold 14px sans-serif";
      ctx.fillText("AI DIGITAL SCAN INVOICE", 20, 45);
      ctx.fillStyle = "#a1a1aa";
      ctx.font = "12px sans-serif";
      ctx.fillText(`Sample: ${sample.title}`, 20, 75);
      ctx.fillText(`Target classified: ${sample.category}`, 20, 100);
      ctx.fillText(`Amount: ${sample.amount} INR`, 20, 125);
    }
    const derivedBase64 = canvas.toDataURL("image/png");
    handleScanAPI(derivedBase64, "image/png", sample.id);
  };

  const handleLogToLedger = async () => {
    if (!scanResult || !validation?.isSaveEnabled) return;
    const formatted: Omit<Expense, 'id'> = {
      date: scanResult.date || new Date().toISOString().split("T")[0],
      description: scanResult.description || `Scanned bill from ${scanResult.vendorName}`,
      amount: parseFloat(scanResult.amount) || 0,
      category: scanResult.category as ExpenseCategory,
      status: 'Pending', // pending manager reimbursement clearance
      paymentMethod: scanResult.paymentMethod || 'UPI',
      vendorName: scanResult.vendorName || 'Vendor',
      invoiceNumber: scanResult.invoiceNumber || 'N/A',
      gstAmount: parseFloat(scanResult.gstAmount) || 0,
      gstNumber: scanResult.gstNumber || '',
      employeeName: scanResult.employeeName || employeeName || 'Rahul Verma',
      confidenceScore: scanResult.confidenceScore || 0.95,
      isSuspicious: validation.isHighValue || scanResult.isSuspicious || false,
      suspiciousReason: validation.isHighValue 
        ? `High limit exceeded: Spent ₹${scanResult.amount} on category ${scanResult.category}.` 
        : (scanResult.suspiciousReason || ''),
      isDuplicate: validation.isDuplicate || false,
    };

    const saved = await onAddExpense(formatted);
    if (saved) {
      setSuccessSaved(true);
      setTimeout(() => {
        setScanResult(null);
        setSelectedSample(null);
        setScannedImagePreview(null);
        setSuccessSaved(false);
      }, 2500);
    }
  };

  // Manual fallback compliance calculations
  const manualIsDuplicate = useMemo(() => {
    if (!manualForm.vendorName || !manualForm.invoiceNumber) return false;
    if (isPlaceholderInvoice(manualForm.invoiceNumber)) return false;
    return expenses.some(e => 
      !isPlaceholderInvoice(e.invoiceNumber || "") &&
      e.invoiceNumber?.trim().toLowerCase() === manualForm.invoiceNumber.trim().toLowerCase() &&
      e.vendorName?.trim().toLowerCase() === manualForm.vendorName.trim().toLowerCase()
    );
  }, [manualForm.vendorName, manualForm.invoiceNumber, expenses]);

  const manualIsHighValue = useMemo(() => {
    const amt = parseFloat(manualForm.amount) || 0;
    const categoryThresholds: Record<string, number> = {
      'Food & Meals': 8000,
      'Fuel': 10000,
      'Miscellaneous': 5000,
      'Employee Travel': 15000,
      'Hotel': 20000
    };
    const limit = categoryThresholds[manualForm.category] || 25000;
    return amt > limit;
  }, [manualForm.amount, manualForm.category]);

  const manualIsGstMissing = useMemo(() => {
    const gstRequiredCategories = [
      'Hotel', 'Office Rent', 'Electricity', 'Internet', 'Mobile Bills', 'Software Subscriptions', 'Equipment Purchases', 'Employee Travel'
    ];
    if (!gstRequiredCategories.includes(manualForm.category)) return false;
    const isGstValid = !!manualForm.gstNumber && manualForm.gstNumber.trim().length === 15;
    const isGstAmountPresent = !!manualForm.gstAmount && parseFloat(manualForm.gstAmount) > 0;
    return !isGstValid || !isGstAmountPresent;
  }, [manualForm.category, manualForm.gstNumber, manualForm.gstAmount]);

  const manualIsFatal = !manualForm.vendorName || !manualForm.date || !manualForm.amount || parseFloat(manualForm.amount) <= 0 || manualIsDuplicate;
  const manualIsSaveEnabled = !manualIsFatal && (!manualIsHighValue && !manualIsGstMissing || bypassChecked);

  const handleSaveManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (manualIsFatal) return;

    const formatted: Omit<Expense, 'id'> = {
      date: manualForm.date,
      description: manualForm.description || `Manual log: ${manualForm.category} claims`,
      amount: parseFloat(manualForm.amount) || 0,
      category: manualForm.category as ExpenseCategory,
      status: 'Pending',
      paymentMethod: manualForm.paymentMethod,
      vendorName: manualForm.vendorName,
      invoiceNumber: manualForm.invoiceNumber || 'N/A',
      gstAmount: parseFloat(manualForm.gstAmount) || 0,
      gstNumber: manualForm.gstNumber || '',
      employeeName: manualForm.employeeName,
      confidenceScore: 1.0, 
      isSuspicious: manualIsHighValue || manualIsDuplicate || false,
      suspiciousReason: manualIsHighValue 
        ? `High limit warning: Spent ₹${manualForm.amount} on category ${manualForm.category}.` 
        : (manualIsDuplicate ? "Duplicate manual invoice logged." : ""),
      isDuplicate: manualIsDuplicate
    };

    const saved = await onAddExpense(formatted);
    if (saved) {
      setManualSuccessSaved(true);
      setTimeout(() => {
        setManualForm({
          vendorName: '',
          invoiceNumber: '',
          date: new Date().toISOString().split('T')[0],
          amount: '',
          gstAmount: '',
          gstNumber: '',
          category: 'Miscellaneous',
          paymentMethod: 'UPI',
          description: '',
          employeeName: employeeName || 'Kavya Mudhiraj'
        });
        setManualSuccessSaved(false);
      }, 2500);
    }
  };

  return (
    <div className="space-y-6 text-left" id="panel-upload-bill">
      {/* 2-Option selector bar in professional design styling */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-heading text-slate-100 tracking-tight flex items-center gap-2">
            <Sparkles className="h-5.5 w-5.5 text-blue-500 animate-pulse" />
            Voucher & Operational Claims Hub
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Log Nev Infotech corporate expenses and vendor bills instantly via smart OCR scanner or rapid manual inputs.
          </p>
        </div>

        {/* Tab Selection buttons */}
        <div className="flex items-center bg-slate-900/60 p-1 rounded-lg border border-slate-800 shrink-0 self-stretch sm:self-auto">
          <button
            onClick={() => { setActiveMode('ai'); setBypassChecked(false); }}
            className={`flex-1 sm:flex-none px-3.5 py-1.5 rounded-md text-xs font-semibold font-sans transition flex items-center justify-center gap-1.5 ${
              activeMode === 'ai'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            1. AI Smart Scanner
          </button>
          <button
            onClick={() => { setActiveMode('manual'); setBypassChecked(false); }}
            className={`flex-1 sm:flex-none px-3.5 py-1.5 rounded-md text-xs font-semibold font-sans transition flex items-center justify-center gap-1.5 ${
              activeMode === 'manual'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            2. Manual entry
          </button>
        </div>
      </div>

      {activeMode === 'ai' ? (
        <div className="grid grid-cols-1 grid-rows-none lg:grid-cols-12 gap-6 animate-in fade-in duration-200">
        {/* LEFT COLUMN: UPLOAD CONTROLS & SAMPLE SELECTION */}
        <div className="lg:col-span-4 space-y-6">
          {/* UPLOAD PANEL */}
          <div 
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition relative group ${
              isDragging ? 'border-primary bg-primary/5' : 'border-border bg-card/40 hover:bg-card hover:border-blue-500/50'
            }`}
            onClick={() => fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
              accept="image/*,.pdf" 
            />
            
            <div className="flex flex-col items-center justify-center space-y-3">
              <div className="p-3 bg-muted/80 rounded-full text-muted-foreground group-hover:text-blue-400 group-hover:bg-blue-500/10 transition duration-300">
                <Upload className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-foreground">Drag & drop your invoice here OR click to browse</p>
                <p className="text-[10px] text-muted-foreground mt-1">Supports PNG, JPG, or PDF receipts (Max 10MB)</p>
              </div>
            </div>
          </div>

          {/* SIMULATE DEMO BILLS PANEL */}
          <div className="bg-card border border-border rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold font-mono tracking-wider uppercase text-muted-foreground">
              Try Instant Sample Receipts
            </h3>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Choose one of our premium Indian invoices to trigger instant compliance checks:
            </p>
            <div className="grid grid-cols-1 gap-2.5">
              {samples.map((s) => (
                <button
                  key={s.id}
                  onClick={() => handleSelectSample(s)}
                  className={`flex items-start gap-3 p-3 rounded-lg border text-left transition text-xs ${
                    selectedSample === s.id 
                      ? 'bg-blue-500/5 border-blue-500 text-foreground font-semibold' 
                      : 'bg-card border-border hover:bg-muted/40 hover:text-foreground'
                  }`}
                >
                  <span className="text-xl shrink-0 p-1 bg-muted/60 rounded-md">{s.icon}</span>
                  <div className="space-y-0.5 overflow-hidden">
                    <p className="font-semibold truncate">{s.title}</p>
                    <p className="text-[10px] text-muted-foreground font-mono">Value: <span className="text-blue-400 font-bold">{s.amount}</span></p>
                    <p className="text-[10px] text-muted-foreground truncate">{s.category}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: SCANNING & SCAN RESULT VIEW */}
        <div className="lg:col-span-8 flex flex-col h-full min-h-[400px]">
          {/* STATE A: NO SCANS ACTIVE & NO RESULT YET */}
          {!scanning && !scanResult && (
            <div className="flex-1 border border-border bg-card/20 rounded-xl flex flex-col items-center justify-center p-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center text-muted-foreground animate-pulse">
                <FileText className="h-8 w-8 text-blue-500/60" />
              </div>
              <div className="max-w-md">
                <h3 className="text-sm font-semibold text-foreground">Scanned Document Feed</h3>
                <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                  Await scanner engagement. Drag a vendor invoice file, or select a corporate sample on the left to activate physical OCR extraction, calculate GSTIN percentages, and cross-reference duplicates instantly.
                </p>
              </div>
            </div>
          )}

          {/* STATE B: SCAN ACTIVE SPINNER */}
          {scanning && (
            <div className="flex-1 border border-border bg-card rounded-xl flex flex-col items-center justify-center p-8 text-center space-y-5 animate-in fade-in duration-200">
              <Loader2 className="h-10 w-10 text-blue-500 animate-spin" />
              <div className="space-y-1.5 max-w-sm">
                <h3 className="text-xs font-bold font-mono uppercase tracking-widest text-muted-foreground animate-pulse">
                  AI OCR Parsing Active
                </h3>
                <p className="text-xs text-foreground font-medium">{scanMessage}</p>
              </div>
            </div>
          )}

          {/* STATE C: EXTRACTION REPORT DISPLAY */}
          {!scanning && scanResult && (
            <div className="flex-1 bg-card border border-border rounded-xl shadow-md p-6 space-y-6 text-xs animate-in slide-in-from-bottom-3 duration-300">
              {/* Header Title Audit status */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border pb-4 gap-4">
                <div>
                  <h3 className="text-sm font-bold text-foreground font-heading flex items-center gap-1.5">
                    <FileCheck className="h-4 w-4 text-blue-500" />
                    AI Extraction Audit Report
                  </h3>
                  <p className="text-[10px] text-muted-foreground mt-0.5">Review and authorize before committing to the corporate ledger database.</p>
                </div>
                {/* Confidence score badge */}
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <p className="text-[9px] font-mono text-muted-foreground uppercase">OCR Confidence</p>
                    <p className={`font-mono font-bold text-xs ${
                      scanResult.confidenceScore > 0.9 ? 'text-blue-500' : 'text-amber-500'
                    }`}>
                      {Math.round(scanResult.confidenceScore * 100)}% Match strength
                    </p>
                  </div>
                  <div className="w-8 h-8 rounded-full border border-blue-500/30 flex items-center justify-center font-mono font-bold text-[10px] text-blue-400 bg-blue-500/10">
                    <Percent className="h-3.5 w-3.5" />
                  </div>
                </div>
              </div>

              {/* SUCCESS TOAST EMBED */}
              {successSaved && (
                <div className="bg-blue-500/10 border border-blue-500/20 text-blue-400 p-3.5 rounded-lg flex items-center gap-2.5 animate-in zoom-in-95 duration-150">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <div>
                    <p className="font-bold">Expense Filed Successfully!</p>
                    <p className="text-[10px] text-muted-foreground">Logged with status <strong>Pending Clearance</strong>. Resetting view canvas...</p>
                  </div>
                </div>
              )}

              {/* AI RE-EVALUATION / MULTI-PASS OPTIMIZATION LOG */}
              {scanResult.didReevaluate && (
                <div id="ai-reeval-alert-card" className="bg-amber-500/10 border border-amber-500/25 text-amber-200 p-4 rounded-xl space-y-1.5 animate-in slide-in-from-top-2 duration-200">
                  <div className="flex items-center gap-1.5 text-amber-400">
                    <Sparkles className="h-4 w-4 animate-pulse" />
                    <span className="font-bold uppercase tracking-wider text-[10px] font-mono">
                      Handwritten / PDF Optimization Shield Active
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    First-pass scan returned a match confidence score of <span className="font-semibold text-amber-400 font-mono">{Math.round((scanResult.originalConfidenceScore || 0.7) * 100)}%</span>. 
                    The Nev Infotech system automatically triggered an AI **multi-pass re-evaluation** to double-check characters of this handwritten/PDF document and establish custom identifiers, avoiding false invoice duplicate blocks.
                  </p>
                  {scanResult.correctionSummary && (
                    <div className="mt-2 text-[10px] bg-slate-950/60 p-2.5 rounded border border-amber-500/10 text-slate-400 font-mono select-text">
                      <strong className="text-amber-400 font-semibold font-sans block mb-0.5">Audit Action Notes:</strong>
                      {scanResult.correctionSummary}
                    </div>
                  )}
                </div>
              )}

              {/* AI VALIDATION CHECKS INTERACTIVE MODULE CARD */}
              <div className="bg-muted/30 border border-border rounded-xl p-4 space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-border/60">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="h-4.5 w-4.5 text-blue-500" />
                    <span className="font-bold text-xs uppercase tracking-wide text-foreground">
                      Nev Infotech AI Validation Module
                    </span>
                  </div>
                  <span className="text-[9px] bg-blue-500/15 text-blue-400 font-mono font-bold px-2.5 py-0.5 rounded uppercase">
                    Verification Shield
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {/* DUPLICATE TRANSACTION ID CHECK */}
                  <div className={`p-3 rounded-lg border transition duration-200 ${
                    validation?.isDuplicate 
                      ? 'bg-rose-500/10 border-rose-500/30 text-rose-300' 
                      : 'bg-muted/40 border-border/80 text-foreground'
                  }`}>
                    <div className="flex items-center justify-between gap-1">
                      <p className="font-bold font-mono text-[9px] uppercase">1. Duplicate Claim Screen</p>
                      {validation?.isDuplicate ? (
                        <span className="text-[9px] font-bold text-rose-400 uppercase">FAILED</span>
                      ) : (
                        <span className="text-[9px] font-bold text-emerald-400 uppercase">PASSED</span>
                      )}
                    </div>
                    {validation?.isDuplicate ? (
                      <p className="text-[10px] text-rose-300/80 mt-1.5 leading-relaxed">
                        Conflict: Invoice <strong>#{scanResult.invoiceNumber}</strong> registered under <strong>{validation.duplicateMatch?.employeeName}</strong> on <strong>{validation.duplicateMatch?.date}</strong>. Duplicates are blocked.
                      </p>
                    ) : (
                      <p className="text-[10px] text-muted-foreground mt-1.5 leading-relaxed">
                        Pristine signature: No overlapping Invoice ID exists inside company databases. File claims safely.
                      </p>
                    )}
                  </div>

                  {/* HIGH-VALUE SPENDING ANOMALY CHECK */}
                  <div className={`p-3 rounded-lg border transition duration-200 ${
                    validation?.isHighValue 
                      ? 'bg-amber-500/10 border-amber-500/30 text-amber-300' 
                      : 'bg-muted/40 border-border/80 text-foreground'
                  }`}>
                    <div className="flex items-center justify-between gap-1">
                      <p className="font-bold font-mono text-[9px] uppercase">2. Outflow Limit check</p>
                      {validation?.isHighValue ? (
                        <span className="text-[9px] font-bold text-amber-400 uppercase animate-pulse">ANOMALY</span>
                      ) : (
                        <span className="text-[9px] font-bold text-emerald-400 uppercase">PASSED</span>
                      )}
                    </div>
                    {validation?.isHighValue ? (
                      <p className="text-[10px] text-amber-300/85 mt-1.5 leading-relaxed">
                        Flagged alert: Amount of <strong>₹{parseFloat(scanResult.amount).toLocaleString()}</strong> exceeds category benchmark limit (<strong>₹{validation.activeLimit.toLocaleString()}</strong>).
                      </p>
                    ) : (
                      <p className="text-[10px] text-muted-foreground mt-1.5 leading-relaxed">
                        Compliant: Spent sum fits successfully inside corporate threshold allowance limits.
                      </p>
                    )}
                  </div>

                  {/* MANDATORY GST CREDITS COMPLIANCE check */}
                  <div className={`p-3 rounded-lg border transition duration-200 ${
                    validation?.isGstMissing 
                      ? 'bg-amber-500/10 border-amber-500/30 text-amber-300' 
                      : 'bg-muted/40 border-border/80 text-foreground'
                  }`}>
                    <div className="flex items-center justify-between gap-1">
                      <p className="font-bold font-mono text-[9px] uppercase">3. GSTR-2B Eligibility</p>
                      {validation?.isGstMissing ? (
                        <span className="text-[9px] font-bold text-amber-400 uppercase">WARNING</span>
                      ) : (
                        <span className="text-[9px] font-bold text-emerald-400 uppercase">PASSED</span>
                      )}
                    </div>
                    {validation?.isGstMissing ? (
                      <p className="text-[10px] text-amber-300/85 mt-1.5 leading-relaxed">
                        Input Tax Credit: Standard 15-char Indian GSTIN/Tax is missing on eligible category <strong>{scanResult.category}</strong>. Disallows GSTR-2B offset.
                      </p>
                    ) : (
                      <p className="text-[10px] text-muted-foreground mt-1.5 leading-relaxed">
                        Valid Input Credit: Complete GST parameters. Nev Infotech gains up to 18% tax offset.
                      </p>
                    )}
                  </div>
                </div>

                {/* OVERALL BYPASS COMPLIANCE SIGN-OFF */}
                {validation?.isWarning && !validation?.isFatal && (
                  <div className="p-3 bg-amber-500/5 border border-amber-500/15 rounded-lg flex items-center justify-between text-[11px] text-amber-300 animate-in fade-in duration-200">
                    <span className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 animate-bounce" />
                      <span>Spend warnings identified. Certify manually to unlock the save.</span>
                    </span>
                    <label className="flex items-center gap-1.5 cursor-pointer select-none">
                      <input 
                        type="checkbox" 
                        id="bypass-compliance-checkbox"
                        checked={bypassChecked} 
                        onChange={(e) => setBypassChecked(e.target.checked)}
                        className="rounded border-amber-500/50 bg-background text-amber-500 focus:ring-0 focus:ring-offset-0 h-4 w-4" 
                      />
                      <span className="font-bold font-mono">Bypass Warnings</span>
                    </label>
                  </div>
                )}

                {validation?.isFatal && (
                  <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg flex items-center gap-2 text-[11px] text-rose-400">
                    <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                    <span>
                      {validation.isDuplicate 
                        ? "Duplicate detected: Cannot save this bill twice. Change the invoice number to resolve conflict." 
                        : "Required Fields Missing: Please ensure Vendor Name, Billing Date, and Amount are present."}
                    </span>
                  </div>
                )}
              </div>

              {/* CORE METADATA FORM PANEL */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Vendor details card */}
                <div className="p-3 bg-muted/40 border border-border/80 rounded-lg space-y-2 text-left">
                  <h4 className="font-bold text-[10px] uppercase font-mono tracking-wider text-muted-foreground">Vendor & Bill Info</h4>
                  <div className="space-y-1.5 font-sans">
                    <p className="text-muted-foreground">Vendor Name</p>
                    <input 
                      type="text" 
                      id="input-vendor-name"
                      value={scanResult.vendorName || ''} 
                      onChange={(e) => setScanResult({ ...scanResult, vendorName: e.target.value })}
                      className="w-full bg-background border border-border rounded px-2 py-1 text-foreground" 
                    />
                    <div className="grid grid-cols-2 gap-2 mt-1">
                      <div>
                        <p className="text-[10px] text-muted-foreground">Bill Invoice ID</p>
                        <input 
                          type="text" 
                          id="input-invoice-number"
                          value={scanResult.invoiceNumber || ''} 
                          onChange={(e) => setScanResult({ ...scanResult, invoiceNumber: e.target.value })}
                          className="w-full bg-background border border-border rounded px-2 py-1 text-foreground text-[11px]" 
                        />
                      </div>
                      <div>
                        <p className="text-[10px] text-muted-foreground">Billing Date</p>
                        <input 
                          type="date" 
                          id="input-invoice-date"
                          value={scanResult.date || ''} 
                          onChange={(e) => setScanResult({ ...scanResult, date: e.target.value })}
                          className="w-full bg-background border border-border rounded px-2 py-1 text-foreground text-[11px]" 
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Financial details & taxes */}
                <div className="p-3 bg-muted/40 border border-border/80 rounded-lg space-y-2 text-left">
                  <h4 className="font-bold text-[10px] uppercase font-mono tracking-wider text-muted-foreground">Pricing & Tax split</h4>
                  <div className="space-y-1.5 font-sans">
                    <p className="text-muted-foreground">Amount (₹ INR)</p>
                    <input 
                      type="number" 
                      id="input-invoice-amount"
                      value={scanResult.amount || 0} 
                      onChange={(e) => setScanResult({ ...scanResult, amount: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-background font-mono border border-border rounded px-2 py-1 text-foreground text-xs font-bold" 
                    />
                    
                    <div className="grid grid-cols-2 gap-2 mt-1">
                      <div>
                        <p className="text-[10px] text-muted-foreground">GST Tax (₹)</p>
                        <input 
                          type="number" 
                          id="input-gst-amount"
                          value={scanResult.gstAmount || 0} 
                          onChange={(e) => setScanResult({ ...scanResult, gstAmount: parseFloat(e.target.value) || 0 })}
                          className="w-full bg-background font-mono border border-border rounded px-2 py-1 text-foreground text-[11px]" 
                        />
                      </div>
                      <div>
                        <p className="text-[10px] text-muted-foreground font-sans flex items-center justify-between">
                          <span>Indian GSTIN</span>
                          {validation?.isGstMandatory && <span className="text-[8px] bg-red-400/10 text-red-400 px-1 rounded">Mandatory</span>}
                        </p>
                        <input 
                          type="text" 
                          id="input-gst-number"
                          placeholder="Unlisted / None"
                          value={scanResult.gstNumber || ''} 
                          onChange={(e) => setScanResult({ ...scanResult, gstNumber: e.target.value })}
                          className="w-full bg-background font-mono border border-border rounded px-2 py-1 text-foreground text-[11px] uppercase placeholder:text-[10px]" 
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* SYSTEM PARSING CLASSIFICATIONS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-border/60 pt-4">
                <div>
                  <label className="block text-muted-foreground mb-1">AI Classification Category</label>
                  <select 
                    id="select-category"
                    value={scanResult.category || ''} 
                    onChange={(e) => setScanResult({ ...scanResult, category: e.target.value })}
                    className="w-full bg-muted border border-border rounded px-2 py-1.5 text-foreground font-semibold text-xs"
                  >
                    {[
                      'Employee Travel', 'Fuel', 'Food & Meals', 'Hotel',
                      'Office Rent', 'Electricity', 'Internet', 'Mobile Bills',
                      'Software Subscriptions', 'Equipment Purchases', 'Marketing',
                      'Salaries', 'Miscellaneous'
                    ].map((cat) => (
                      <option key={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-muted-foreground mb-1">Payment Method</label>
                  <select 
                    id="select-payment-method"
                    value={scanResult.paymentMethod || ''} 
                    onChange={(e) => setScanResult({ ...scanResult, paymentMethod: e.target.value })}
                    className="w-full bg-muted border border-border rounded px-2 py-1.5 text-foreground font-semibold text-xs"
                  >
                    {['Credit Card', 'UPI', 'Net Banking', 'Cash', 'Bank Transfer'].map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Description Input */}
              <div className="space-y-1">
                <label className="block text-muted-foreground">Utility Description</label>
                <textarea 
                  id="textarea-description"
                  value={scanResult.description || ''} 
                  onChange={(e) => setScanResult({ ...scanResult, description: e.target.value })}
                  className="w-full bg-muted border border-border rounded px-2 py-1 text-foreground h-12 resize-none" 
                />
              </div>

              {/* ACTION BUTTON BOARD */}
              <div className="flex border-t border-border pt-4 justify-end gap-3.5">
                <button
                  id="btn-discard-scan"
                  onClick={() => {
                    setScanResult(null);
                    setSelectedSample(null);
                    setScannedImagePreview(null);
                  }}
                  className="px-4 py-2 hover:bg-muted text-muted-foreground hover:text-foreground font-semibold rounded-lg transition"
                >
                  Discard Scan
                </button>
                <button
                  id="btn-save-expense"
                  onClick={handleLogToLedger}
                  disabled={!validation?.isSaveEnabled || successSaved}
                  className={`px-5 py-2 text-white font-semibold rounded-lg shadow transition flex items-center gap-1.5 ${
                    validation?.isSaveEnabled 
                      ? 'bg-blue-600 hover:bg-blue-700 cursor-pointer shadow-md' 
                      : 'bg-muted border border-border text-muted-foreground cursor-not-allowed scale-95 opacity-60'
                  }`}
                  title={validation?.isSaveEnabled ? "Log this expense safely to company server ledger" : "Resolve validation warnings above to enable save button."}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Save Expense
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      ) : (
        /* MANUAL LOG ENTRY PANEL FALLBACK VIEW MODE */
        <div className="max-w-3xl mx-auto bg-slate-950/40 border border-slate-800 rounded-xl shadow-lg p-6 space-y-6 text-xs text-left animate-in fade-in duration-200">
          <div>
            <h3 className="text-sm font-bold text-slate-100 font-heading flex items-center gap-2">
              <FileText className="h-4 w-4 text-blue-500" />
              Nev Infotech Rapid Expense Filing
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Identify your claim details manually if you want immediate database commits without scanning.</p>
          </div>

          {manualSuccessSaved && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3.5 rounded-lg flex items-center gap-2.5 animate-in zoom-in-95 duration-150">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <div>
                <p className="font-bold">Expense Logged Manually!</p>
                <p className="text-[10px] text-slate-400">Saved to ledger registry with state <strong>Pending Approval</strong>. Refreshing form...</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSaveManual} className="space-y-4">
            {/* LIVE VALIDATION CHECKERS FOR MANUAL LOG */}
            <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800 space-y-3">
              <p className="font-bold uppercase text-[9px] font-mono tracking-wide text-slate-400 mb-3">Live Compliance Scan checks</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {manualIsDuplicate && (
                  <div className="p-3 rounded-lg border bg-rose-500/10 border-rose-500/20 text-rose-400 flex items-start gap-2 animate-in slide-in-from-top-2 duration-200 md:col-span-2">
                    <ShieldAlert className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Duplicate Invoice Detected</p>
                      <p className="text-[10px] text-rose-300/80 leading-relaxed">This company has already recorded Invoice #{manualForm.invoiceNumber} for vendor {manualForm.vendorName}. Saving is blocked.</p>
                    </div>
                  </div>
                )}

                {manualIsHighValue && (
                  <div className="p-3 rounded-lg border bg-amber-500/10 border-amber-500/20 text-amber-300 flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">High Outflow Warning</p>
                      <p className="text-[10px] text-amber-200/80 leading-relaxed">Amount exceeds allowed benchmark threshold. This will flag an anomaly alert.</p>
                    </div>
                  </div>
                )}

                {manualIsGstMissing && (
                  <div className="p-3 rounded-lg border bg-amber-500/10 border-amber-500/20 text-amber-300 flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">GSTR Input Offset Missing</p>
                      <p className="text-[10px] text-amber-200/80 leading-relaxed">Tax components or 15-char standard GSTIN is absent for category {manualForm.category}. Disallows tax off-set eligibility.</p>
                    </div>
                  </div>
                )}

                {!manualIsDuplicate && !manualIsHighValue && !manualIsGstMissing && (
                  <div className="p-3 rounded-lg border bg-emerald-500/10 border-emerald-500/20 text-emerald-400 md:col-span-2 flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    <span className="font-semibold">All inputs are compliant. Zero policy restrictions found.</span>
                  </div>
                )}
              </div>

              {/* Warnings checkbox manual certifier */}
              {(manualIsHighValue || manualIsGstMissing) && !manualIsDuplicate && (
                <div className="mt-3 p-2.5 bg-amber-500/5 border border-amber-500/10 rounded flex items-center justify-between text-[11px] text-amber-300">
                  <span>Sign-off expense warnings to enable manual saving.</span>
                  <label className="flex items-center gap-1.5 cursor-pointer select-none">
                    <input 
                      type="checkbox"
                      id="manual-compliance-bypass"
                      checked={bypassChecked}
                      onChange={(e) => setBypassChecked(e.target.checked)}
                      className="rounded border-amber-500/50 bg-slate-900 text-amber-500 focus:ring-0 h-4 w-4"
                    />
                    <span className="font-bold font-mono font-sans text-xs">Bypass Warnings</span>
                  </label>
                </div>
              )}
            </div>

            {/* Form layout content - beautiful grouped sections */}
            <div className="space-y-6">
              
              {/* SECTION 1: VENDOR & TRANSACTION CREDENTIALS */}
              <div className="bg-card p-5 rounded-xl border border-border space-y-4 animate-in slide-in-from-top-4 duration-300">
                <div className="flex items-center gap-2 pb-2 border-b border-border/60">
                  <div className="p-1.5 bg-blue-500/10 text-blue-500 rounded-md">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground text-xs">1. Vendor & Transaction Credentials</h4>
                    <p className="text-[10px] text-muted-foreground">Establish standard billing identification details</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="relative">
                    <label className="block text-foreground font-bold mb-1.5 text-[11px] flex justify-between">
                      <span>Vendor Name <span className="text-rose-500">*</span></span>
                      <span className="text-[9px] text-muted-foreground font-normal">Legal merchant name</span>
                    </label>
                    <input 
                      type="text"
                      required
                      placeholder="e.g. Jio Infocomm, Taj Mahal Palace"
                      value={manualForm.vendorName}
                      onChange={(e) => setManualForm({ ...manualForm, vendorName: e.target.value })}
                      className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-foreground font-semibold focus:border-blue-500/50 focus:outline-none transition text-xs font-sans placeholder:text-muted-foreground/50"
                    />
                  </div>

                  <div>
                    <label className="block text-foreground font-bold mb-1.5 text-[11px] flex justify-between">
                      <span>Invoice Reference ID</span>
                      <span className="text-[9px] text-muted-foreground font-normal">Optional custom reference</span>
                    </label>
                    <input 
                      type="text"
                      placeholder="e.g. INV-2026-928"
                      value={manualForm.invoiceNumber}
                      onChange={(e) => setManualForm({ ...manualForm, invoiceNumber: e.target.value })}
                      className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-foreground font-semibold font-mono text-xs focus:border-blue-500/50 focus:outline-none transition placeholder:text-muted-foreground/50"
                    />
                  </div>

                  <div>
                    <label className="block text-foreground font-bold mb-1.5 text-[11px] flex justify-between">
                      <span>Billing Date <span className="text-rose-500">*</span></span>
                      <span className="text-[9px] text-muted-foreground font-normal">Must correspond with bill</span>
                    </label>
                    <input 
                      type="date"
                      required
                      value={manualForm.date}
                      onChange={(e) => setManualForm({ ...manualForm, date: e.target.value })}
                      className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-foreground font-semibold text-xs focus:border-blue-500/50 focus:outline-none transition"
                    />
                  </div>

                  <div>
                    <label className="block text-foreground font-bold mb-1.5 text-[11px] flex justify-between">
                      <span>Payment Method</span>
                      <span className="text-[9px] text-muted-foreground font-normal">Settlement channel used</span>
                    </label>
                    <select 
                      value={manualForm.paymentMethod}
                      onChange={(e) => setManualForm({ ...manualForm, paymentMethod: e.target.value })}
                      className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-foreground font-semibold text-xs focus:border-blue-500/50 focus:outline-none transition"
                    >
                      {['UPI', 'Credit Card', 'Net Banking', 'Cash', 'Bank Transfer'].map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* SECTION 2: DISBURSEMENT & GST CREDITS */}
              <div className="bg-card p-5 rounded-xl border border-border space-y-4 animate-in slide-in-from-top-4 duration-300">
                <div className="flex items-center gap-2 pb-2 border-b border-border/60">
                  <div className="p-1.5 bg-amber-500/10 text-amber-500 rounded-md">
                    <CreditCard className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground text-xs">2. Financial Matrix & Indian GSTIN</h4>
                    <p className="text-[10px] text-muted-foreground">Specify pricing, taxes, and eligible input tax credit metrics</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-foreground font-bold mb-1.5 text-[11px] flex justify-between">
                      <span>Amount (₹ INR) <span className="text-rose-500">*</span></span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-muted-foreground font-bold font-sans text-xs">₹</span>
                      <input 
                        type="number"
                        required
                        placeholder="0.00"
                        value={manualForm.amount}
                        onChange={(e) => setManualForm({ ...manualForm, amount: e.target.value })}
                        className="w-full bg-muted border border-border rounded-lg pl-6 pr-3 py-2 text-foreground font-black font-mono text-xs focus:border-blue-500/50 focus:outline-none transition placeholder:text-muted-foreground/50"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-foreground font-bold mb-1.5 text-[11px] flex justify-between">
                      <span>GST Tax Portion (₹)</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-muted-foreground font-bold font-sans text-xs">₹</span>
                      <input 
                        type="number"
                        placeholder="0.00"
                        value={manualForm.gstAmount}
                        onChange={(e) => setManualForm({ ...manualForm, gstAmount: e.target.value })}
                        className="w-full bg-muted border border-border rounded-lg pl-6 pr-3 py-2 text-foreground font-semibold font-mono text-xs focus:border-blue-500/50 focus:outline-none transition placeholder:text-muted-foreground/50"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-1">
                    <label className="block text-foreground font-bold mb-1.5 text-[11px] flex justify-between">
                      <span>Vendor GSTIN</span>
                      <span className="text-[8px] text-amber-500 bg-amber-500/10 px-1.5 rounded leading-normal">Eligible ITC</span>
                    </label>
                    <input 
                      type="text"
                      maxLength={15}
                      placeholder="e.g. 29AABCN3288L1Z9"
                      value={manualForm.gstNumber}
                      onChange={(e) => setManualForm({ ...manualForm, gstNumber: e.target.value })}
                      className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-foreground font-bold font-mono text-xs uppercase focus:border-blue-500/50 focus:outline-none transition placeholder:text-muted-foreground/50"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 3: DEPT ALLOCATION & PURPOSES */}
              <div className="bg-card p-5 rounded-xl border border-border space-y-4 animate-in slide-in-from-top-4 duration-300">
                <div className="flex items-center gap-2 pb-2 border-b border-border/60">
                  <div className="p-1.5 bg-emerald-500/10 text-emerald-500 rounded-md">
                    <User className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground text-xs">3. Corporate Division & Claimant Profile</h4>
                    <p className="text-[10px] text-muted-foreground">Classify the expense category and allocate responsible corporate entity</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-foreground font-bold mb-1.5 text-[11px] flex justify-between">
                      <span>Expense Category</span>
                    </label>
                    <select 
                      value={manualForm.category}
                      onChange={(e) => setManualForm({ ...manualForm, category: e.target.value })}
                      className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-foreground font-semibold text-xs focus:border-blue-500/50 focus:outline-none transition"
                    >
                      {[
                        'Employee Travel', 'Fuel', 'Food & Meals', 'Hotel',
                        'Office Rent', 'Electricity', 'Internet', 'Mobile Bills',
                        'Software Subscriptions', 'Equipment Purchases', 'Marketing',
                        'Salaries', 'Miscellaneous'
                      ].map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-foreground font-bold mb-1.5 text-[11px] flex justify-between">
                      <span>Claimant Employee Profile</span>
                    </label>
                    <select 
                      value={manualForm.employeeName}
                      onChange={(e) => setManualForm({ ...manualForm, employeeName: e.target.value })}
                      className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-foreground font-bold text-xs focus:border-blue-500/50 focus:outline-none transition"
                    >
                      {employeeRoster.map((name) => (
                        <option key={name} value={name}>{name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-foreground font-bold mb-1.5 text-[11px] flex justify-between">
                      <span>Claim Purpose / Audit Note Description</span>
                      <span className="text-[9px] text-muted-foreground font-normal">State precise business utility context</span>
                    </label>
                    <textarea 
                      placeholder="e.g. Dinner with Nev Infotech prospective cloud consultancy client at Bengaluru hub..."
                      value={manualForm.description}
                      onChange={(e) => setManualForm({ ...manualForm, description: e.target.value })}
                      className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-foreground text-xs h-20 resize-none focus:border-blue-500/55 focus:outline-none transition placeholder:text-muted-foreground/50 font-sans"
                    />
                  </div>
                </div>
              </div>

            </div>

            <div className="flex justify-end gap-3.5 border-t border-border pt-4 font-sans">
              <button
                type="button"
                onClick={() => setManualForm({
                  vendorName: '',
                  invoiceNumber: '',
                  date: new Date().toISOString().split('T')[0],
                  amount: '',
                  gstAmount: '',
                  gstNumber: '',
                  category: 'Miscellaneous',
                  paymentMethod: 'UPI',
                  description: '',
                  employeeName: employeeName || 'Kavya Mudhiraj'
                })}
                className="px-4 py-2 hover:bg-muted text-muted-foreground hover:text-foreground font-semibold rounded-lg transition"
              >
                Clear Form
              </button>
              <button
                type="submit"
                disabled={!manualIsSaveEnabled || manualSuccessSaved}
                className={`px-6 py-2.5 text-white font-bold rounded-lg shadow-md transition flex items-center gap-1.5 ${
                  manualIsSaveEnabled 
                    ? 'bg-blue-600 hover:bg-blue-700 cursor-pointer shadow-blue-500/10' 
                    : 'bg-muted border border-border text-muted-foreground cursor-not-allowed opacity-60'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                Submit Manual Expense
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
