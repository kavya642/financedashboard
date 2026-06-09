import React from 'react';
import { 
  ArrowUpRight, 
  ArrowDownRight,
  Wallet,
  Coins,
  Receipt,
  PiggyBank,
  CheckCircle2
} from 'lucide-react';

interface KpiCardsProps {
  revenue: number;
  expenses: number;
  netProfit: number;
  savingsRate: number;
  pendingClaims: number;
  gstCredits: number;
  monthlyBudget: number;
  yearlyRevenue?: number;
}

export default function KpiCards({
  revenue,
  expenses,
  netProfit,
  savingsRate,
  pendingClaims,
  gstCredits,
  monthlyBudget,
  yearlyRevenue,
}: KpiCardsProps) {
  
  // Clean Indian numbering format function
  const formatINR = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const kpis = [
    {
      id: 'kpi-income',
      title: 'Current Monthly Inflow',
      formatted: formatINR(revenue),
      change: '+14.2%',
      isPositive: true,
      icon: Coins,
      color: 'text-blue-500 bg-blue-500/10 border-blue-500/15',
      trend: 'up',
      detailText: `Target Annual: ${formatINR(yearlyRevenue || 9000000)}`,
      extra: (
        <div className="mt-4 flex items-center gap-1.5">
          <span className="flex h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
          <span className="text-[10px] text-muted-foreground font-mono">Real-time payments sync</span>
        </div>
      )
    },
    {
      id: 'kpi-expenses',
      title: 'Corporate Outflows',
      formatted: formatINR(expenses),
      change: expenses > monthlyBudget ? '+22.5%' : '-4.1%',
      isPositive: expenses <= monthlyBudget,
      icon: Receipt,
      color: 'text-rose-500 bg-rose-500/10 border-rose-500/15',
      trend: expenses > monthlyBudget ? 'up' : 'down',
      detailText: `Threshold budget: ${formatINR(monthlyBudget)}`,
      extra: (
        <div className="mt-4">
          <div className="flex justify-between text-[10px] text-muted-foreground font-mono mb-1">
            <span>Corporate standard limit used</span>
            <span>{Math.min(100, Math.round((expenses / monthlyBudget) * 100))}%</span>
          </div>
          <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${
                expenses > monthlyBudget ? 'bg-rose-500' : 'bg-blue-600'
              }`} 
              style={{ width: `${Math.min(100, (expenses / monthlyBudget) * 100)}%` }}
            />
          </div>
        </div>
      )
    },
    {
      id: 'kpi-savings',
      title: 'Net Operational Margin',
      formatted: formatINR(netProfit),
      change: `${Math.round(savingsRate)}% Ratio`,
      isPositive: savingsRate >= 40,
      icon: PiggyBank,
      color: 'text-violet-500 bg-violet-500/10 border-violet-500/15',
      trend: savingsRate >= 40 ? 'up' : 'down',
      detailText: 'Target ratio margin: >40%',
      extra: (
        <div className="mt-4 text-[10px] font-sans flex items-center justify-between text-muted-foreground">
          <span>Runway: Normal</span>
          <span className="text-violet-400 font-bold font-mono">Capital safe</span>
        </div>
      )
    },
    {
      id: 'kpi-gst',
      title: 'Claimable GSTITC Credit',
      formatted: formatINR(gstCredits),
      change: `${pendingClaims > 0 ? '₹' + Math.round(pendingClaims/1000) + 'k pending' : 'All fully audited'}`,
      isPositive: true,
      icon: Wallet,
      color: 'text-blue-500 bg-blue-500/10 border-blue-500/15',
      trend: 'up',
      detailText: 'Claim offset ledger (GSTR-2B)',
      extra: (
        <div className="mt-4 text-[10px] font-mono flex items-center gap-1.5 text-blue-500 font-semibold">
          <CheckCircle2 className="h-3.5 w-3.5 text-blue-500 shrink-0" />
          <span>Filing ready status</span>
        </div>
      )
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs text-left" id="kpis-board">
      {kpis.map((kpi) => {
        const IconComponent = kpi.icon;
        return (
          <div 
            key={kpi.id} 
            id={kpi.id}
            className="bg-card border border-border rounded-xl p-5 shadow-sm flex flex-col justify-between hover:shadow-md hover:border-muted-foreground/20 transition-all duration-200 relative overflow-hidden group"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-bold text-muted-foreground font-mono tracking-wide uppercase">
                  {kpi.title}
                </span>
                <div className={`p-2 rounded-lg border flex items-center justify-center shrink-0 ${kpi.color}`}>
                  <IconComponent className="h-4 w-4" />
                </div>
              </div>

              <div className="flex items-baseline gap-2">
                <h3 className="text-xl sm:text-2xl font-bold text-foreground font-heading tracking-tight">
                  {kpi.formatted}
                </h3>
                <span className={`flex items-center gap-0.5 text-[10px] font-bold font-mono ${
                  kpi.isPositive ? 'text-emerald-500' : 'text-rose-500'
                }`}>
                  {kpi.trend === 'up' ? (
                    <ArrowUpRight className="h-3 w-3 shrink-0" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3 shrink-0" />
                  )}
                  {kpi.change}
                </span>
              </div>
              <p className="text-[10px] text-muted-foreground mt-1">
                {kpi.detailText}
              </p>
            </div>

            {kpi.extra}
          </div>
        );
      })}
    </div>
  );
}
