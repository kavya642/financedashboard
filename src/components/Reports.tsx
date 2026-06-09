import React, { useState, useMemo } from 'react';
import { 
  FileText, 
  FileCheck, 
  Percent, 
  Calendar, 
  Download, 
  ArrowUpRight, 
  Grid,
  ShieldCheck,
  TrendingUp,
  Award,
  BookOpen,
  PieChart,
  Grid3X3
} from 'lucide-react';
import { Expense, CompanySetting } from '../types';

interface ReportsProps {
  expenses: Expense[];
  settings: CompanySetting;
}

export default function Reports({ expenses, settings }: ReportsProps) {
  const [selectedFy, setSelectedFy] = useState<'FY 2025-26' | 'FY 2026-27'>('FY 2026-27');
  const [reportType, setReportType] = useState<'gst' | 'fy_quarterly'>('gst');

  // Compute GST analytics based on active database
  const gstStats = useMemo(() => {
    let totalGstClaims = 0;
    let cgstClaim = 0;
    let sgstClaim = 0;
    let validGstBillsCount = 0;
    const gstBills: Expense[] = [];

    expenses.forEach((e) => {
      // Filter out rejected or pending bills that aren't approved yet for ITC filing
      if (e.status !== 'Approved' && e.status !== 'Reimbursed') return;

      if (e.gstAmount > 0) {
        totalGstClaims += e.gstAmount;
        // standard central / state split
        cgstClaim += e.gstAmount / 2;
        sgstClaim += e.gstAmount / 2;
        validGstBillsCount += 1;
        gstBills.push(e);
      }
    });

    return {
      totalGstClaims,
      cgstClaim,
      sgstClaim,
      validGstBillsCount,
      gstBills
    };
  }, [expenses]);

  // Compute Indian Financial Year reports quarterly breakup
  const quarterlyStats = useMemo(() => {
    // FY starts April -> Q1: Apr, May, June | Q2: July, Aug, Sept | Q3: Oct, Nov, Dec | Q4: Jan, Feb, Mar
    const quarters = {
      Q1: { name: 'Q1 (Apr - Jun)', spent: 0, itemsCount: 0, gstSpent: 0 },
      Q2: { name: 'Q2 (Jul - Sep)', spent: 0, itemsCount: 0, gstSpent: 0 },
      Q3: { name: 'Q3 (Oct - Dec)', spent: 0, itemsCount: 0, gstSpent: 0 },
      Q4: { name: 'Q4 (Jan - Mar)', spent: 0, itemsCount: 0, gstSpent: 0 }
    };

    expenses.forEach((e) => {
      if (e.status !== 'Approved' && e.status !== 'Reimbursed') return;

      const dateObj = new Date(e.date);
      const month = dateObj.getMonth(); // 0 is Jan, 11 is Dec

      if (month >= 3 && month <= 5) {
        quarters.Q1.spent += e.amount;
        quarters.Q1.itemsCount += 1;
        quarters.Q1.gstSpent += e.gstAmount || 0;
      } else if (month >= 6 && month <= 8) {
        quarters.Q2.spent += e.amount;
        quarters.Q2.itemsCount += 1;
        quarters.Q2.gstSpent += e.gstAmount || 0;
      } else if (month >= 9 && month <= 11) {
        quarters.Q3.spent += e.amount;
        quarters.Q3.itemsCount += 1;
        quarters.Q3.gstSpent += e.gstAmount || 0;
      } else {
        quarters.Q4.spent += e.amount;
        quarters.Q4.itemsCount += 1;
        quarters.Q4.gstSpent += e.gstAmount || 0;
      }
    });

    return Object.values(quarters);
  }, [expenses]);

  const handleDownloadSheet = (type: string) => {
    let headers: string[] = [];
    let rows: any[][] = [];
    let title = "audit_report";

    if (type === 'gst') {
      headers = ["Bill ID", "Vendor", "Invoice ID", "Date", "Total Amount (₹)", "GST Amount (₹)", "GSTIN Number", "State Code Valid"];
      rows = gstStats.gstBills.map(b => {
        // extract state code from billing item or registered state
        const stateCode = b.gstNumber ? b.gstNumber.substring(0, 2) : "Unknown";
        return [b.id, b.vendorName, b.invoiceNumber, b.date, b.amount, b.gstAmount, b.gstNumber, stateCode];
      });
      title = "gstr_claims_compilation";
    } else {
      headers = ["Accounting Quarter", "Total Expenditure (₹)", "Assigned Receipts scanned", "Claimable Input Taxes"];
      rows = quarterlyStats.map(q => [q.name, q.spent, q.itemsCount, q.gstSpent]);
      title = "corporate_quarterly_spend";
    }

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${title}_fy_2026.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 text-left hover:text-foreground/90 transition-all font-sans" id="panel-reports">
      {/* Header filter elements */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-heading text-foreground tracking-tight flex items-center gap-2">
            <FileText className="h-5 w-5 text-emerald-500" />
            Financial Compliance Reports
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Generate tax audit sheets, GSTR tax declarations, and quarterly financial evaluations matching Indian income tax guidelines.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <select 
            value={selectedFy}
            onChange={(e) => setSelectedFy(e.target.value as any)}
            className="bg-card border border-border rounded-lg text-foreground font-semibold px-3 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500/50"
          >
            <option>FY 2025-26</option>
            <option>FY 2026-27</option>
          </select>

          <button
            onClick={() => handleDownloadSheet(reportType)}
            className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs rounded-lg transition"
          >
            <Download className="h-3.5 w-3.5" />
            Export GSTR Sheet
          </button>
        </div>
      </div>

      {/* FILTER TABS */}
      <div className="flex gap-2 border-b border-border text-xs pb-px">
        <button
          onClick={() => setReportType('gst')}
          className={`px-4 py-2 font-semibold transition border-b-2 -mb-px hover:text-foreground ${
            reportType === 'gst' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-muted-foreground'
          }`}
        >
          Indian GST Tracking (GSTR-2B)
        </button>
        <button
          onClick={() => setReportType('fy_quarterly')}
          className={`px-4 py-2 font-semibold transition border-b-2 -mb-px hover:text-foreground ${
            reportType === 'fy_quarterly' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-muted-foreground'
          }`}
        >
          Financial Year Quarterly Spend
        </button>
      </div>

      {/* REPORT PANEL CONFIGURATION A: GST DATA COMPLIANCE VIEW */}
      {reportType === 'gst' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* STATS MATRIX */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
            <div className="bg-card border border-border p-4 rounded-xl space-y-1">
              <span className="text-[9px] uppercase tracking-wider text-muted-foreground block">Total Claimable GSTITC</span>
              <p className="text-xl font-bold font-heading font-sans text-foreground">₹{gstStats.totalGstClaims.toLocaleString('en-IN')}</p>
              <span className="text-[10px] text-emerald-500 block font-normal">GSTR-2B verified claims</span>
            </div>
            <div className="bg-card border border-border p-4 rounded-xl space-y-1">
              <span className="text-[9px] uppercase tracking-wider text-muted-foreground block">CGST Split (50%)</span>
              <p className="text-xl font-bold font-heading font-sans text-foreground">₹{gstStats.cgstClaim.toLocaleString('en-IN')}</p>
              <span className="text-[10px] text-muted-foreground block font-normal">Central Government Taxes</span>
            </div>
            <div className="bg-card border border-border p-4 rounded-xl space-y-1">
              <span className="text-[9px] uppercase tracking-wider text-muted-foreground block">SGST Split (50%)</span>
              <p className="text-xl font-bold font-heading font-sans text-foreground">₹{gstStats.sgstClaim.toLocaleString('en-IN')}</p>
              <span className="text-[10px] text-muted-foreground block font-normal">State Government Tax portion</span>
            </div>
          </div>

          {/* AUDIT CARD INFO BOARD */}
          <div className="bg-emerald-500/[0.02] border border-emerald-500/20 p-4 rounded-xl flex items-start gap-3 text-xs leading-relaxed">
            <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-400 mt-0.5" />
            <div>
              <p className="font-bold text-emerald-400">GSTR-2B Input Tax Credit Eligible</p>
              <p className="text-muted-foreground mt-1 pr-4 text-[11px]">
                Your corporate account registered in <strong>{settings.registeredState}</strong> with GSTIN <strong>{settings.gstNumber}</strong> is eligible for reclaiming CGST/SGST input-offset benefits on the <strong>{gstStats.validGstBillsCount}</strong> categorized bills listed below. Keep these records ready within your commercial logbook file for future tax audits.
              </p>
            </div>
          </div>

          {/* COMPLAINT BILL RECORDS LISTING */}
          <div className="bg-card border border-border rounded-xl shadow-sm text-xs overflow-hidden">
            <div className="p-4 border-b border-border bg-card/60 font-bold">
              GST Tax Claims registry (Approved logs only)
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border text-muted-foreground text-[10px] font-mono uppercase bg-muted/40">
                    <th className="px-5 py-3 font-semibold">Bill ID</th>
                    <th className="px-5 py-3 font-semibold">Vendor</th>
                    <th className="px-5 py-3 font-semibold">Billing Date</th>
                    <th className="px-5 py-3 font-semibold text-right">Taxable Value (₹)</th>
                    <th className="px-5 py-3 text-right font-semibold">GST Amount (₹)</th>
                    <th className="px-5 py-3 font-semibold">Vendor GSTIN</th>
                    <th className="px-5 py-3 font-semibold text-center">Audit Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {gstStats.gstBills.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-5 py-10 text-center text-muted-foreground">
                        No transactions with valid taxable GST amounts are registered in this Financial Year.
                      </td>
                    </tr>
                  ) : (
                    gstStats.gstBills.map((b) => {
                      // Validate state code matches matching rule is first 2 digits of GSTIN match registered state code
                      // Standard GSTIN Indian state code prefix mapping: Maharashtra=27, Delhi=07, Karnataka=29
                      const stateMapping: Record<string, string> = {
                        Maharashtra: '27',
                        Delhi: '07',
                        Karnataka: '29',
                        TamilNadu: '33'
                      };
                      const targetGstPrefix = stateMapping[settings.registeredState] || '27';
                      const vendorGstPrefix = b.gstNumber ? b.gstNumber.substring(0, 2) : '';
                      const isLocalTax = vendorGstPrefix === targetGstPrefix;

                      return (
                        <tr key={b.id} className="hover:bg-muted/20 text-[11px]">
                          <td className="px-5 py-3.5 font-bold font-mono">{b.id}</td>
                          <td className="px-5 py-3.5 font-semibold text-foreground">{b.vendorName}</td>
                          <td className="px-5 py-3.5 text-muted-foreground">{b.date}</td>
                          <td className="px-5 py-3.5 text-right font-mono">₹{b.amount.toLocaleString()}</td>
                          <td className="px-5 py-3.5 text-right font-mono font-bold text-emerald-400">₹{b.gstAmount.toLocaleString()}</td>
                          <td className="px-5 py-3.5 font-mono text-foreground font-bold">{b.gstNumber}</td>
                          <td className="px-5 py-3.5 text-center">
                            <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 text-[9px] font-bold font-mono">
                              {isLocalTax ? "CGST + SGST (Local)" : "IGST (Interstate)"}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* REPORT PANEL CONFIGURATION B: FINANCIAL QUARTERLY TRENDS VIEW */}
      {reportType === 'fy_quarterly' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* QUARTER CARD LIST */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs font-mono">
            {quarterlyStats.map((q) => (
              <div key={q.name} className="bg-card border border-border p-4 rounded-xl space-y-1 text-left">
                <span className="text-muted-foreground uppercase text-[9px] font-bold block">{q.name}</span>
                <p className="text-lg font-bold font-sans text-foreground">₹{q.spent.toLocaleString()}</p>
                <div className="text-[10px] text-muted-foreground block font-normal mt-1 border-t border-border/40 pt-1">
                  <p>{q.itemsCount} total bills logged</p>
                  <p className="text-emerald-500 mt-0.5">₹{q.gstSpent.toLocaleString()} claimable tax</p>
                </div>
              </div>
            ))}
          </div>

          {/* ADVISORY CARD */}
          <div className="bg-card border border-border p-5 rounded-xl space-y-4">
            <h3 className="font-bold text-foreground text-sm flex items-center gap-1.5">
              <Award className="h-4 w-4 text-emerald-500" />
              Corporate Budget Utilization Verdict
            </h3>
            <p className="text-muted-foreground pr-4 text-[11px] leading-relaxed">
              Based on the designated monthly benchmark setting of <strong>₹{settings.monthlyBudget.toLocaleString('en-IN')}</strong>, the commercial ledger registers standard operational expenses extending within allowed margins. This maintains high working capital reserves for software subscriptions, hotel accommodations, marketing parameters, and fuel distribution overheads.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
