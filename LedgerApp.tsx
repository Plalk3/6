import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Plus, 
  FileSpreadsheet, 
  Download, 
  Wallet, 
  Truck,
  Code,
  Save,
  UploadCloud,
  Search,
  Filter,
  Calendar,
  ArrowDownCircle,
  ArrowUpCircle,
  ArrowRight,
  FileJson,
  Printer,
  PieChart,
  X,
  BarChart3,
  Undo2,
  Redo2
} from 'lucide-react';
import * as XLSX from 'xlsx';
import TransactionTable from './components/TransactionTable';
import TransactionForm from './components/TransactionForm';
import StatCard from './components/StatCard';
import { SourceCodeViewer } from './components/SourceCodeViewer';
import Toaster, { ToastMessage } from './components/Toaster';
import { Transaction, EXCEL_HEADERS, Expenses } from './types';
import { calculateTransaction, calculateCumulativeBalances, formatCurrency, getArabicDayName, getColumnValue } from './utils';

const INITIAL_DATA_RAW: any[] = [];
const INITIAL_DATA = INITIAL_DATA_RAW.map((d, i) => calculateTransaction({
  ...d,
  id: `init-${i}`,
  date: new Date().toISOString(),
  notes: ''
}));

interface LedgerAppProps {
  onBack: () => void;
}

const LedgerApp: React.FC<LedgerAppProps> = ({ onBack }) => {
  // Lazy initialization to prevent overwriting localStorage with empty state on mount
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
      const saved = localStorage.getItem('abu_omar_transactions');
      return saved ? JSON.parse(saved) : INITIAL_DATA;
  });

  const [dailyStats, setDailyStats] = useState<Record<string, { manual?: string, supervisorName?: string, supervisorCash?: string }>>(() => {
      const saved = localStorage.getItem('abu_omar_daily_stats');
      return saved ? JSON.parse(saved) : {};
  });

  const [manualCustody, setManualCustody] = useState<number | null>(() => {
      const saved = localStorage.getItem('abu_omar_manual_custody');
      return saved ? JSON.parse(saved) : null;
  });
  
  // History State for Undo/Redo
  const [history, setHistory] = useState<string[]>([]);
  const [future, setFuture] = useState<string[]>([]);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [isCodeViewOpen, setIsCodeViewOpen] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'RED' | 'YELLOW' | 'GREEN'>('ALL');
  const [settlementDateFilter, setSettlementDateFilter] = useState('');
  const [activeColumnFilters, setActiveColumnFilters] = useState<Record<string, string[]>>({});
  
  
  // Toast State
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const restoreInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem('abu_omar_transactions', JSON.stringify(transactions));
    localStorage.setItem('abu_omar_manual_custody', JSON.stringify(manualCustody));
    localStorage.setItem('abu_omar_daily_stats', JSON.stringify(dailyStats));
  }, [transactions, manualCustody, dailyStats]);

  // Extract Unique Lists for Autocomplete
  const { uniqueRoutes, uniqueSupervisors } = useMemo(() => {
    const routes = new Set<string>();
    const supervisors = new Set<string>();
    
    transactions.forEach(t => {
        if (t.route) routes.add(t.route);
        if (t.supervisor) supervisors.add(t.supervisor);
    });

    return {
        uniqueRoutes: Array.from(routes).sort(),
        uniqueSupervisors: Array.from(supervisors).sort()
    };
  }, [transactions]);


  // Toast Helpers
  const showToast = (type: 'success' | 'error' | 'info', message: string) => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, type, message }]);
  };
  const dismissToast = (id: string) => setToasts(prev => prev.filter(t => t.id !== id));

  // --- UNDO / REDO FUNCTIONALITY ---
  const saveHistory = () => {
    const snapshot = JSON.stringify({
        transactions,
        manualCustody,
        dailyStats
    });
    setHistory(prev => [...prev.slice(-19), snapshot]); // Keep last 20 states
    setFuture([]); // Clear future on new action
  };

  const handleUndo = () => {
      if (history.length === 0) return;
      const currentSnapshot = JSON.stringify({ transactions, manualCustody, dailyStats });
      const lastState = history[history.length - 1];
      const parsed = JSON.parse(lastState);
      
      setFuture(prev => [currentSnapshot, ...prev]); // Save current to future before undoing
      
      setTransactions(parsed.transactions);
      setManualCustody(parsed.manualCustody);
      setDailyStats(parsed.dailyStats);
      
      setHistory(prev => prev.slice(0, -1));
      showToast('info', 'تم التراجع عن آخر خطوة');
  };

  const handleRedo = () => {
      if (future.length === 0) return;
      const currentSnapshot = JSON.stringify({ transactions, manualCustody, dailyStats });
      const nextState = future[0];
      const parsed = JSON.parse(nextState);

      setHistory(prev => [...prev, currentSnapshot]); // Save current to history before redoing

      setTransactions(parsed.transactions);
      setManualCustody(parsed.manualCustody);
      setDailyStats(parsed.dailyStats);

      setFuture(prev => prev.slice(1));
      showToast('info', 'تم إعادة الخطوة');
  };

  const handleSaveTransaction = (transaction: Transaction) => {
    saveHistory();
    setTransactions(prev => {
      let updated;
      if (editingTransaction) {
        updated = prev.map(t => t.id === transaction.id ? transaction : t);
        showToast('success', 'تم تعديل الحركة بنجاح');
      } else {
        updated = [...prev, transaction];
        showToast('success', 'تم إضافة حركة جديدة');
      }
      setEditingTransaction(null);
      return updated;
    });
  };

  const handleDeleteTransaction = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذه الحركة؟')) {
      saveHistory();
      setTransactions(prev => prev.filter(t => t.id !== id));
      showToast('info', 'تم حذف الحركة');
    }
  };

  const handleEditTransaction = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setIsFormOpen(true);
  };

  const handleInlineCashUpdate = (id: string, val: number) => {
    saveHistory();
    setTransactions(prev => prev.map(t => {
      if (t.id === id) {
        return calculateTransaction({ ...t, cashRepayment: val });
      }
      return t;
    }));
  };

  const handleInlineCustodyUpdate = (id: string, val: number) => {
    saveHistory();
    setTransactions(prev => prev.map(t => {
      if (t.id === id) {
        return calculateTransaction({ ...t, custodyAmount: val });
      }
      return t;
    }));
  };

  const handleInlineExpenseUpdate = (id: string, field: keyof Expenses, val: number) => {
    saveHistory();
    setTransactions(prev => prev.map(t => {
      if (t.id === id) {
        return calculateTransaction({ 
          ...t, 
          expenses: { ...t.expenses, [field]: val }
        });
      }
      return t;
    }));
  };

  const handleInlineSettlementDateUpdate = (id: string, date: string) => {
    saveHistory();
    setTransactions(prev => prev.map(t => {
      if (t.id === id) {
        return { ...t, settlementDate: date };
      }
      return t;
    }));
  };

  const handleDailyStatsUpdate = (dateKey: string, field: 'manual' | 'supervisorName' | 'supervisorCash', value: string) => {
      // Debouncing history for stats is hard, so we save every change. 
      // User can click undo multiple times if needed.
      saveHistory();
      setDailyStats(prev => ({
          ...prev,
          [dateKey]: {
              ...(prev[dateKey] || {}),
              [field]: value
          }
      }));
  };

  const handleUpdateCustody = (val: string) => {
      saveHistory();
      setManualCustody(val === '' ? null : Number(val));
  }

  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    saveHistory();
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary', cellDates: true });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws, { header: 1 }) as any[][];
        const headerRow = data[0] as string[];
        const offset = headerRow && (headerRow[0] === 'اليوم' || headerRow[0] === 'Day') ? 1 : 0;
        const newTransactions: Transaction[] = (data.slice(1) as any[]).map((row: any) => {
          const expenses = {
            roadTolls: Number(row[7 + offset]) || 0,
            scale: Number(row[8 + offset]) || 0,
            fuel: Number(row[9 + offset]) || 0,
            tips: Number(row[10 + offset]) || 0,
            trafficFines: Number(row[11 + offset]) || 0,
            maintenance: Number(row[12 + offset]) || 0,
          };
          const dateVal = row[0 + offset];
          const dateStr = dateVal ? new Date(dateVal).toISOString() : new Date().toISOString();
          const settlementVal = row[15 + offset];
          return calculateTransaction({
            date: dateStr,
            driverName: row[1 + offset] || '',
            vehicleNumber: row[2 + offset] || '',
            supervisor: row[3 + offset] || '',
            branchesCount: Number(row[4 + offset]) || 0,
            route: row[5 + offset] || '',
            custodyAmount: Number(row[6 + offset]) || 0,
            expenses,
            cashRepayment: Number(row[14 + offset]) || 0,
            settlementDate: settlementVal ? new Date(settlementVal).toISOString() : undefined,
            notes: row[18 + offset] || ''
          });
        });
        setTransactions(prev => [...prev, ...newTransactions]);
        showToast('success', `تم استيراد ${newTransactions.length} حركة بنجاح`);
      } catch (err) {
        showToast('error', 'فشل استيراد الملف، تأكد من الصيغة');
      }
    };
    reader.readAsBinaryString(file);
  };

  const processedTransactions = useMemo(() => {
    let filtered = transactions;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(t => 
        (t.driverName || '').toLowerCase().includes(q) ||
        String(t.vehicleNumber || '').includes(q) ||
        (t.route || '').includes(q) ||
        (t.supervisor || '').includes(q)
      );
    }
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter(t => {
        if (statusFilter === 'YELLOW') return t.netBalance > 0;
        if (statusFilter === 'RED') return t.netBalance < 0;
        if (statusFilter === 'GREEN') return t.netBalance === 0;
        return true;
      });
    }
    if (settlementDateFilter) {
      filtered = filtered.filter(t => t.settlementDate && t.settlementDate.startsWith(settlementDateFilter));
    }
    return calculateCumulativeBalances(filtered);
  }, [transactions, searchQuery, statusFilter, settlementDateFilter]);

  const handleExportExcel = () => {
    const finalFilteredData = processedTransactions.filter(t => {
      return Object.entries(activeColumnFilters).every(([key, selectedValues]) => {
        const values = selectedValues as string[];
        if (!values || values.length === 0) return true; 
        const val = getColumnValue(t, key);
        return values.includes(val);
      });
    });
    const processedData = finalFilteredData.map(t => [
      getArabicDayName(t.date), t.date.split('T')[0], t.driverName, t.vehicleNumber, t.supervisor, t.branchesCount, t.route, t.custodyAmount, t.expenses.roadTolls, t.expenses.scale, t.expenses.fuel, t.expenses.tips, t.expenses.trafficFines, t.expenses.maintenance, t.totalExpenses, t.cashRepayment, t.settlementDate ? t.settlementDate.split('T')[0] : '', t.netBalance, t.cumulativeBalance, t.notes
    ]);
    const ws = XLSX.utils.aoa_to_sheet([EXCEL_HEADERS, ...processedData]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "العمليات");
    XLSX.writeFile(wb, "تقرير_حركات_السائقين.xlsx", { cellDates: true });
    showToast('success', 'تم تصدير ملف الإكسل');
  };

  const stats = useMemo(() => {
    const totalCustody = transactions.reduce((acc, t) => acc + t.custodyAmount, 0);
    const totalDebt = transactions.reduce((acc, t) => t.netBalance < 0 ? acc + Math.abs(t.netBalance) : acc, 0);
    const totalCredit = transactions.reduce((acc, t) => t.netBalance > 0 ? acc + t.netBalance : acc, 0);
    const effectiveCustody = manualCustody !== null ? manualCustody : totalCustody;
    const calculatedCash = effectiveCustody - totalDebt + totalCredit;
    return { totalCustody: effectiveCustody, totalDebt, totalCredit, calculatedCash, originalTotalCustody: totalCustody };
  }, [transactions, manualCustody]);

  // Analytics Calculation
  const analyticsData = useMemo(() => {
      const breakdown = {
          fuel: 0,
          roadTolls: 0,
          scale: 0,
          maintenance: 0,
          tips: 0,
          trafficFines: 0
      };
      
      let totalExp = 0;

      processedTransactions.forEach(t => {
          breakdown.fuel += (t.expenses.fuel || 0);
          breakdown.roadTolls += (t.expenses.roadTolls || 0);
          breakdown.scale += (t.expenses.scale || 0);
          breakdown.maintenance += (t.expenses.maintenance || 0);
          breakdown.tips += (t.expenses.tips || 0);
          breakdown.trafficFines += (t.expenses.trafficFines || 0);
          totalExp += t.totalExpenses;
      });

      const data = [
          { label: 'سولار', value: breakdown.fuel, color: 'bg-orange-500', percent: totalExp ? (breakdown.fuel/totalExp)*100 : 0 },
          { label: 'كارتة', value: breakdown.roadTolls, color: 'bg-blue-500', percent: totalExp ? (breakdown.roadTolls/totalExp)*100 : 0 },
          { label: 'صيانة', value: breakdown.maintenance, color: 'bg-red-500', percent: totalExp ? (breakdown.maintenance/totalExp)*100 : 0 },
          { label: 'ميزان', value: breakdown.scale, color: 'bg-emerald-500', percent: totalExp ? (breakdown.scale/totalExp)*100 : 0 },
          { label: 'إكرامية', value: breakdown.tips, color: 'bg-purple-500', percent: totalExp ? (breakdown.tips/totalExp)*100 : 0 },
          { label: 'مخالفات', value: breakdown.trafficFines, color: 'bg-slate-700', percent: totalExp ? (breakdown.trafficFines/totalExp)*100 : 0 },
      ].sort((a, b) => b.value - a.value);

      return { totalExp, data };
  }, [processedTransactions]);

  const isFiltered = !!searchQuery || statusFilter !== 'ALL' || !!settlementDateFilter || Object.keys(activeColumnFilters).length > 0;

  const handlePrint = () => {
      window.print();
  };

  return (
    <div className="flex flex-col h-screen">
      <Toaster toasts={toasts} onDismiss={dismissToast} />
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm no-print">
        <div className="max-w-[1920px] mx-auto px-4 py-2 flex flex-col xl:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 w-full xl:w-auto justify-between xl:justify-start">
            <div className="flex items-center gap-3">
              <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                <ArrowRight className="w-6 h-6 text-slate-600" />
              </button>
              <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-200">
                <Truck className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-black text-slate-800 tracking-tight">عُهدة</h1>
            </div>

            <div className="flex gap-2 mr-4">
               <button 
                  onClick={handleRedo} 
                  disabled={future.length === 0}
                  className="p-2 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-lg transition-all shadow-sm disabled:opacity-30 disabled:cursor-not-allowed" 
                  title="إعادة (Redo)"
               >
                  <Redo2 className="w-5 h-5" />
               </button>
               <button 
                  onClick={handleUndo} 
                  disabled={history.length === 0}
                  className="p-2 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-lg transition-all shadow-sm disabled:opacity-30 disabled:cursor-not-allowed" 
                  title="تراجع (Undo)"
               >
                  <Undo2 className="w-5 h-5" />
               </button>
            </div>
          </div>

          <div className="flex-1 flex flex-col md:flex-row items-center gap-3 w-full">
             <div className="relative group w-full md:w-1/3">
                <input type="text" placeholder="بحث..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-slate-100 border-2 border-transparent focus:bg-white focus:border-blue-500 rounded-lg px-10 py-2 text-base transition-all outline-none text-slate-800" />
                <Search className="w-5 h-5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
             </div>
             <div className="relative w-full md:w-1/4">
               <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as any)} className="w-full appearance-none bg-slate-100 border-2 border-transparent focus:bg-white focus:border-blue-500 rounded-lg pr-10 pl-4 py-2 text-base text-slate-700 font-medium cursor-pointer">
                 <option value="ALL">كل الحالات</option>
                 <option value="YELLOW">له</option>
                 <option value="RED">عليه</option>
                 <option value="GREEN">خالص</option>
               </select>
               <Filter className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
             </div>
             <div className="relative w-full md:w-1/4">
               <input type="date" value={settlementDateFilter} onChange={(e) => setSettlementDateFilter(e.target.value)} className="w-full bg-slate-100 border-2 border-transparent focus:bg-white focus:border-blue-500 rounded-lg pr-10 pl-4 py-2 text-base text-slate-700 font-medium" />
               <Calendar className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
             </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto xl:overflow-visible pb-2 xl:pb-0">
            <button onClick={() => setIsAnalyticsOpen(true)} className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-all" title="تحليل المصاريف">
                <PieChart className="w-5 h-5" />
            </button>
            <button onClick={() => setIsCodeViewOpen(true)} className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-all" title="كود المصدر"><Code className="w-5 h-5" /></button>
            <button onClick={handlePrint} className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-all" title="طباعة التقرير"><Printer className="w-5 h-5" /></button>
            
            <label className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 cursor-pointer transition-all shadow-sm text-sm font-bold whitespace-nowrap">
              <UploadCloud className="w-4 h-4 text-emerald-600" />
              <span>استيراد Excel</span>
              <input type="file" accept=".xlsx, .xls" onChange={handleImportExcel} className="hidden" />
            </label>

            <button onClick={handleExportExcel} className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-all shadow-sm text-sm font-bold whitespace-nowrap">
              <Download className="w-4 h-4 text-blue-600" />
              <span>تصدير Excel</span>
            </button>
            
            <button onClick={() => { setEditingTransaction(null); setIsFormOpen(true); }} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all text-sm font-bold whitespace-nowrap">
              <Plus className="w-5 h-5" />
              <span>حركة جديدة</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-auto max-w-[1920px] mx-auto px-4 py-4 space-y-4 w-full">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 no-print">
          <StatCard title="عهدة" value={manualCustody !== null ? manualCustody.toString() : stats.originalTotalCustody.toString()} icon={Wallet} colorClass="bg-blue-500" isEditable={true} onChange={handleUpdateCustody} />
          <StatCard title="إجمالي عليهم" value={formatCurrency(stats.totalDebt)} icon={ArrowDownCircle} colorClass="bg-red-500" />
          <StatCard title="إجمالي لهم" value={formatCurrency(stats.totalCredit)} icon={ArrowUpCircle} colorClass="bg-yellow-500" />
          <StatCard title="الفرق (نقدية متوقعة)" value={formatCurrency(stats.calculatedCash)} icon={Wallet} colorClass="bg-green-500" />
        </div>
        <TransactionTable 
          transactions={processedTransactions}
          onDelete={handleDeleteTransaction}
          onEdit={handleEditTransaction}
          onCashUpdate={handleInlineCashUpdate}
          onCustodyUpdate={handleInlineCustodyUpdate}
          onExpenseUpdate={handleInlineExpenseUpdate}
          onQuickAdd={handleSaveTransaction}
          onSettlementDateUpdate={handleInlineSettlementDateUpdate}
          isExternalFilter={isFiltered}
          activeFilters={activeColumnFilters}
          onFilterChange={setActiveColumnFilters}
          dailyStats={dailyStats}
          onDailyStatsUpdate={handleDailyStatsUpdate}
          uniqueRoutes={uniqueRoutes}
          uniqueSupervisors={uniqueSupervisors}
        />
      </main>

      {/* Analytics Modal */}
      {isAnalyticsOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-scale-in">
                <div className="flex justify-between items-center p-6 border-b bg-slate-50">
                    <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
                        <BarChart3 className="w-6 h-6 text-blue-600" />
                        تحليل المصروفات
                    </h3>
                    <button onClick={() => setIsAnalyticsOpen(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors"><X className="w-5 h-5 text-slate-500" /></button>
                </div>
                <div className="p-6">
                    <div className="flex justify-between items-end mb-6">
                        <div>
                            <p className="text-sm text-slate-500 font-bold mb-1">إجمالي المصاريف</p>
                            <p className="text-4xl font-black text-slate-900">{formatCurrency(analyticsData.totalExp)}</p>
                        </div>
                        <div className="text-left">
                            <p className="text-xs text-slate-400 font-bold">بناءً على {processedTransactions.length} حركة</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {analyticsData.data.map((item) => (
                            <div key={item.label}>
                                <div className="flex justify-between text-sm font-bold mb-1">
                                    <span className="text-slate-700">{item.label}</span>
                                    <span className="text-slate-900">{formatCurrency(item.value)} <span className="text-slate-400 text-xs font-normal">({item.percent.toFixed(1)}%)</span></span>
                                </div>
                                <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                                    <div className={`h-full ${item.color}`} style={{ width: `${item.percent}%` }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="p-4 bg-slate-50 border-t text-center">
                    <button onClick={() => setIsAnalyticsOpen(false)} className="px-6 py-2 bg-slate-800 text-white rounded-xl font-bold hover:bg-slate-700 transition-colors">إغلاق</button>
                </div>
            </div>
        </div>
      )}

      {isFormOpen && <TransactionForm initialData={editingTransaction} onSave={handleSaveTransaction} onClose={() => { setIsFormOpen(false); setEditingTransaction(null); }} uniqueRoutes={uniqueRoutes} uniqueSupervisors={uniqueSupervisors} />}
      {isCodeViewOpen && <SourceCodeViewer onClose={() => setIsCodeViewOpen(false)} />}
    </div>
  );
};

export default LedgerApp;