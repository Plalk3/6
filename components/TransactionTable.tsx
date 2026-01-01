import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Transaction, BalanceStatus, Expenses } from '../types';
import { formatCurrency, formatDate, calculateTransaction, toArabicNumerals, getArabicDayName, evaluateMathExpression, getColumnValue, parseShortDate } from '../utils';
import { Trash2, Edit, Check, ChevronUp, Filter, X, Search } from 'lucide-react';
import { DRIVER_NAMES } from '../drivers';

interface TransactionTableProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  onEdit: (transaction: Transaction) => void;
  onCashUpdate: (id: string, value: number) => void;
  onCustodyUpdate: (id: string, value: number) => void;
  onExpenseUpdate: (id: string, field: keyof Expenses, value: number) => void;
  onQuickAdd: (transaction: Transaction) => void;
  onSettlementDateUpdate: (id: string, date: string) => void;
  isExternalFilter: boolean;
  activeFilters: Record<string, string[]>;
  onFilterChange: (filters: Record<string, string[]>) => void;
  dailyStats: Record<string, { manual?: string, supervisorName?: string, supervisorCash?: string }>;
  onDailyStatsUpdate: (dateKey: string, field: 'manual' | 'supervisorName' | 'supervisorCash', value: string) => void;
  uniqueRoutes?: string[];
  uniqueSupervisors?: string[];
}

// Increased font size to text-xs (12px) and height to h-8 (32px)
const inputStyle = "w-full text-xs px-1 py-1 border border-transparent hover:border-slate-300 focus:border-blue-500 rounded bg-transparent focus:bg-white text-slate-900 outline-none transition-all placeholder:text-slate-300 text-center font-bold h-7";

const InlineInput = ({ value, onChange, className }: { value: number | string, onChange: (val: string) => void, className?: string }) => {
  const [localValue, setLocalValue] = useState<string>(value === 0 ? '' : String(value));

  useEffect(() => {
    setLocalValue(value === 0 ? '' : String(value));
  }, [value]);

  const handleBlur = () => {
    const calculated = evaluateMathExpression(localValue);
    setLocalValue(calculated === 0 ? '' : String(calculated));
    onChange(String(calculated));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur();
    }
  };

  return (
    <input 
      type="text" 
      dir="ltr"
      value={localValue} 
      onChange={(e) => setLocalValue(e.target.value)} 
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className={`w-full h-7 px-0 py-0 text-xs text-center font-bold bg-transparent border border-transparent hover:border-slate-300 focus:bg-white focus:border-blue-500 rounded focus:ring-1 focus:ring-blue-500 outline-none transition-all ${className || 'text-slate-800'}`} 
    />
  );
};

const ShortDateInput = ({ dateValue, onChange, className }: { dateValue: string, onChange: (isoDate: string) => void, className?: string }) => {
    const [displayValue, setDisplayValue] = useState('');

    useEffect(() => {
        if (dateValue) {
            setDisplayValue(formatDate(dateValue));
        } else {
            setDisplayValue('');
        }
    }, [dateValue]);

    const handleBlur = () => {
        const parsedISO = parseShortDate(displayValue);
        if (parsedISO) {
            onChange(parsedISO);
            setDisplayValue(formatDate(parsedISO));
        } else {
             if (displayValue.trim() === '') onChange(''); 
             else if (dateValue) setDisplayValue(formatDate(dateValue));
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
    };

    return (
        <input 
            type="text" 
            dir="ltr"
            placeholder="يوم/شهر"
            value={displayValue} 
            onChange={(e) => setDisplayValue(e.target.value)} 
            onBlur={handleBlur}
            onKeyDown={handleKeyDown} 
            className={className} 
        />
    );
};

const NewRowInput = ({ value, onChange, placeholder, onEnter, className }: any) => (
  <input 
    type="text" 
    dir="ltr"
    placeholder={placeholder} 
    value={value} 
    onChange={e => onChange(e.target.value)} 
    onBlur={(e) => {
      const val = evaluateMathExpression(e.target.value);
      onChange(val === 0 ? '' : val);
    }}
    onKeyDown={(e) => {
      if (e.key === 'Enter' && onEnter) onEnter();
    }} 
    className={className || inputStyle} 
  />
);

const TransactionTable: React.FC<TransactionTableProps> = ({ 
  transactions, 
  onDelete, 
  onEdit, 
  onCashUpdate, 
  onCustodyUpdate,
  onExpenseUpdate, 
  onQuickAdd, 
  onSettlementDateUpdate, 
  isExternalFilter, 
  activeFilters,
  onFilterChange,
  dailyStats,
  onDailyStatsUpdate,
  uniqueRoutes = [],
  uniqueSupervisors = []
}) => {
  const defaultNewRow = {
    date: new Date().toISOString().split('T')[0],
    driverName: '',
    vehicleNumber: '',
    supervisor: '',
    branchesCount: '',
    route: '',
    custodyAmount: '',
    cashRepayment: '',
    expenses: { fuel: '', roadTolls: '', scale: '', maintenance: '', tips: '', trafficFines: '' },
    settlementDate: '',
    notes: ''
  };

  const [newRow, setNewRow] = useState(defaultNewRow);
  const [visibleCount, setVisibleCount] = useState(50);
  
  const [openFilterColumn, setOpenFilterColumn] = useState<string | null>(null);
  const [filterSearchQuery, setFilterSearchQuery] = useState('');

  const handleLoadMore = () => {
    setVisibleCount(prev => prev + 50);
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest('.filter-container')) return;
      setOpenFilterColumn(null);
      setFilterSearchQuery('');
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getUniqueValues = (key: string) => {
    const values = new Set<string>();
    transactions.forEach(t => {
      const val = getColumnValue(t, key);
      if (val !== undefined && val !== null) values.add(val);
    });
    return Array.from(values).sort();
  };

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      return Object.entries(activeFilters).every(([key, selectedValues]) => {
        const values = selectedValues as string[];
        if (!values || values.length === 0) return true; 
        const val = getColumnValue(t, key);
        return values.includes(val);
      });
    });
  }, [transactions, activeFilters]);

  const isFiltering = isExternalFilter || Object.values(activeFilters).some((v: any) => v && v.length > 0);

  const visibleTransactions = useMemo(() => {
    if (filteredTransactions.length <= visibleCount) return filteredTransactions;
    return filteredTransactions.slice(filteredTransactions.length - visibleCount);
  }, [filteredTransactions, visibleCount]);

  const calculateNewRowValue = (val: string) => evaluateMathExpression(val);

  const liveCalculations = useMemo(() => {
    const expenses = {
      fuel: evaluateMathExpression(newRow.expenses.fuel),
      roadTolls: evaluateMathExpression(newRow.expenses.roadTolls),
      scale: evaluateMathExpression(newRow.expenses.scale),
      maintenance: evaluateMathExpression(newRow.expenses.maintenance),
      tips: evaluateMathExpression(newRow.expenses.tips),
      trafficFines: evaluateMathExpression(newRow.expenses.trafficFines),
    };
    
    const totalExpenses = Object.values(expenses).reduce((a, b) => a + b, 0);
    const custody = evaluateMathExpression(newRow.custodyAmount);
    const cash = evaluateMathExpression(newRow.cashRepayment);
    const netBalance = (totalExpenses + cash) - custody;

    return { totalExpenses, netBalance };
  }, [newRow]);

  const dailyTotals = useMemo(() => {
    if (isFiltering) return {};
    
    const totals: Record<string, any> = {};
    filteredTransactions.forEach(t => {
      const dateKey = t.date.split('T')[0];
      if (!totals[dateKey]) {
        totals[dateKey] = {
          custody: 0, ahmedCustody: 0, fuel: 0, roadTolls: 0, scale: 0, 
          maintenance: 0, tips: 0, trafficFines: 0, totalExpenses: 0, 
          cashRepayment: 0, netBalance: 0
        };
      }
      totals[dateKey].custody += t.custodyAmount;
      if (t.supervisor && t.supervisor.includes('احمد')) {
        totals[dateKey].ahmedCustody += t.custodyAmount;
      }
      totals[dateKey].fuel += (t.expenses.fuel || 0);
      totals[dateKey].roadTolls += (t.expenses.roadTolls || 0);
      totals[dateKey].scale += (t.expenses.scale || 0);
      totals[dateKey].maintenance += (t.expenses.maintenance || 0);
      totals[dateKey].tips += (t.expenses.tips || 0);
      totals[dateKey].trafficFines += (t.expenses.trafficFines || 0);
      totals[dateKey].totalExpenses += t.totalExpenses;
      totals[dateKey].cashRepayment += (t.cashRepayment || 0);
      totals[dateKey].netBalance += t.netBalance;
    });
    return totals;
  }, [filteredTransactions, isFiltering]);

  const grandTotal = useMemo(() => {
      if (!isFiltering) return null;
      return filteredTransactions.reduce((acc, t) => ({
          custody: acc.custody + t.custodyAmount,
          roadTolls: acc.roadTolls + (t.expenses.roadTolls || 0),
          scale: acc.scale + (t.expenses.scale || 0),
          fuel: acc.fuel + (t.expenses.fuel || 0),
          tips: acc.tips + (t.expenses.tips || 0),
          trafficFines: acc.trafficFines + (t.expenses.trafficFines || 0),
          maintenance: acc.maintenance + (t.expenses.maintenance || 0),
          totalExpenses: acc.totalExpenses + t.totalExpenses,
          cashRepayment: acc.cashRepayment + (t.cashRepayment || 0),
          netBalance: acc.netBalance + t.netBalance
      }), { custody: 0, roadTolls: 0, scale: 0, fuel: 0, tips: 0, trafficFines: 0, maintenance: 0, totalExpenses: 0, cashRepayment: 0, netBalance: 0 });
  }, [filteredTransactions, isFiltering]);

  const handleQuickSave = () => {
    if (!newRow.driverName) return;

    let finalSettlementDate = undefined;
    if (newRow.settlementDate) {
        finalSettlementDate = newRow.settlementDate;
    } else if (liveCalculations.netBalance === 0) {
        finalSettlementDate = newRow.date;
    }

    const transaction = calculateTransaction({
      date: newRow.date,
      driverName: newRow.driverName,
      vehicleNumber: newRow.vehicleNumber,
      supervisor: newRow.supervisor,
      branchesCount: Number(newRow.branchesCount) || 0,
      route: newRow.route,
      custodyAmount: calculateNewRowValue(String(newRow.custodyAmount)),
      cashRepayment: calculateNewRowValue(String(newRow.cashRepayment)),
      settlementDate: finalSettlementDate,
      expenses: {
        fuel: calculateNewRowValue(String(newRow.expenses.fuel)),
        roadTolls: calculateNewRowValue(String(newRow.expenses.roadTolls)),
        scale: calculateNewRowValue(String(newRow.expenses.scale)),
        maintenance: calculateNewRowValue(String(newRow.expenses.maintenance)),
        tips: calculateNewRowValue(String(newRow.expenses.tips)),
        trafficFines: calculateNewRowValue(String(newRow.expenses.trafficFines)),
      },
      notes: newRow.notes
    });
    onQuickAdd(transaction);
    setNewRow(defaultNewRow);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleQuickSave();
  };

  const updateNewRow = (field: string, value: any) => setNewRow(prev => ({ ...prev, [field]: value }));
  const updateNewExpense = (field: keyof Expenses, value: any) => setNewRow(prev => ({ ...prev, expenses: { ...prev.expenses, [field]: value } }));

  const toggleFilter = (key: string, value: string) => {
    const current = activeFilters[key];
    const allValues = getUniqueValues(key);
    const currentSelection = current === undefined ? allValues : current;
    
    let newSelection;
    if (currentSelection.includes(value)) {
       newSelection = currentSelection.filter(v => v !== value);
    } else {
       newSelection = [...currentSelection, value];
    }

    const newFilters = { ...activeFilters };
    if (newSelection.length === allValues.length) {
        delete newFilters[key];
    } else {
        newFilters[key] = newSelection;
    }
    onFilterChange(newFilters);
  };

  const FilterHeader = ({ label, columnKey, width, className }: { label: string, columnKey: string, width: string, className?: string }) => {
    const uniqueValues = useMemo(() => getUniqueValues(columnKey), [transactions, columnKey]);
    const filteredUniqueValues = useMemo(() => 
      uniqueValues.filter(v => String(v).toLowerCase().includes(filterSearchQuery.toLowerCase())),
      [uniqueValues, filterSearchQuery]
    );
    
    const isActive = activeFilters[columnKey] !== undefined;
    const isOpen = openFilterColumn === columnKey;
    const isAllSelected = activeFilters[columnKey] === undefined || activeFilters[columnKey].length === uniqueValues.length;

    const handleSelectAll = () => {
        if (isAllSelected) {
            onFilterChange({ ...activeFilters, [columnKey]: [] });
        } else {
            const { [columnKey]: _, ...rest } = activeFilters;
            onFilterChange(rest);
        }
    };

    const hasBg = className?.includes('bg-');
    // Changed bg-slate-50 to bg-slate-200 for opaque solid look
    const stickyClass = `sticky top-0 z-20 ${hasBg ? '' : 'bg-slate-200 text-slate-800'}`;

    return (
      <th className={`${width} px-0.5 py-2 text-center ${stickyClass} group ${className || ''} border-b border-slate-300`}>
        <div className="flex items-center justify-center gap-0.5 overflow-hidden">
           <span className="truncate text-xs font-bold">{label}</span>
           <button 
             onClick={(e) => { e.stopPropagation(); setOpenFilterColumn(isOpen ? null : columnKey); setFilterSearchQuery(''); }}
             className={`p-0.5 rounded hover:bg-slate-300 shrink-0 ${isActive ? 'text-blue-700 bg-blue-100' : 'text-slate-500 opacity-50 group-hover:opacity-100'} no-print`}
           >
             <Filter className="w-2.5 h-2.5" strokeWidth={3} />
           </button>
        </div>
        
        {isOpen && (
           <div className="filter-container absolute top-full right-0 mt-1 w-48 bg-white rounded-lg shadow-xl border border-slate-200 z-50 text-right overflow-hidden flex flex-col max-h-80">
             <div className="p-2 border-b border-slate-700 bg-slate-900 flex flex-col gap-2 rounded-t-lg">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-300">تصفية {label}</span>
                  <button onClick={() => setOpenFilterColumn(null)}><X className="w-4 h-4 text-slate-400 hover:text-white" /></button>
                </div>
                <div className="relative">
                  <input 
                    autoFocus
                    type="text" 
                    placeholder="اكتب للبحث..."
                    value={filterSearchQuery}
                    onChange={(e) => setFilterSearchQuery(e.target.value)}
                    className="w-full text-xs p-2 pr-8 bg-slate-800 border border-slate-700 rounded outline-none focus:border-blue-500 text-white placeholder:text-slate-500 shadow-inner"
                  />
                  <Search className="w-3 h-3 text-slate-500 absolute right-2 top-1/2 -translate-y-1/2" />
                </div>
             </div>
             <div className="overflow-y-auto flex-1 p-2 space-y-1 bg-white">
                {!filterSearchQuery && (
                  <label className="flex items-center gap-2 cursor-pointer hover:bg-slate-50 p-1.5 rounded border-b border-slate-100 mb-1">
                      <input 
                          type="checkbox"
                          checked={isAllSelected}
                          onChange={handleSelectAll}
                          className="rounded text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                      />
                      <span className="text-xs font-bold text-slate-800">اختيار الكل</span>
                  </label>
                )}

                {filteredUniqueValues.map(val => {
                   const isChecked = activeFilters[columnKey] === undefined || activeFilters[columnKey].includes(val);
                   return (
                     <label key={val} className="flex items-center gap-2 cursor-pointer hover:bg-slate-50 p-1.5 rounded">
                       <input 
                         type="checkbox" 
                         checked={isChecked}
                         onChange={() => toggleFilter(columnKey, val)}
                         className="rounded text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                       />
                       <span className="text-xs text-slate-700 truncate">{val === 'CREDIT' ? 'له' : val === 'DEBIT' ? 'عليه' : val === 'BALANCED' ? 'خالص' : val}</span>
                     </label>
                   )
                })}
             </div>
           </div>
        )}
      </th>
    );
  };

  const renderBalanceCell = (amount: number, status: string | BalanceStatus) => {
      let colorClass = "bg-green-100 text-green-900 border-green-300";
      let label = "خالص";
      if (amount > 0) {
        colorClass = "bg-yellow-100 text-yellow-900 border-yellow-300";
        label = "له";
      } else if (amount < 0) {
        colorClass = "bg-red-100 text-red-900 border-red-300";
        label = "عليه";
      }
      return (
        <div className={`px-0.5 py-0.5 rounded border text-center flex flex-col items-center justify-center w-full h-full min-h-[28px] ${colorClass}`}>
          <span className="text-sm font-black leading-none">{formatCurrency(Math.abs(amount))}</span>
          {amount !== 0 && <span className="text-[10px] opacity-80 leading-none mt-0.5">{label}</span>}
        </div>
      );
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-[calc(100vh-14rem)]">
      <datalist id="quick-driver-list">
        {DRIVER_NAMES.map(name => <option key={name} value={name} />)}
      </datalist>
      <datalist id="quick-routes-list">
        {uniqueRoutes.map(r => <option key={r} value={r} />)}
      </datalist>
      <datalist id="quick-supervisors-list">
        {uniqueSupervisors.map(s => <option key={s} value={s} />)}
      </datalist>
      <div 
        className={`overflow-auto flex-1 [&::-webkit-scrollbar]:w-3 [&::-webkit-scrollbar]:h-3 [&::-webkit-scrollbar-track]:bg-slate-100 [&::-webkit-scrollbar-thumb]:bg-slate-600 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-slate-700`}
      >
        <table dir="rtl" className="w-full text-xs text-right border-collapse relative table-fixed">
          <thead className="text-slate-700 border-b border-slate-300 font-bold shadow-sm select-none">
            <tr>
              <FilterHeader label="اليوم" columnKey="day" width="w-[6%]" />
              <FilterHeader label="التاريخ" columnKey="date" width="w-[5%]" />
              <FilterHeader label="سيارة" columnKey="vehicleNumber" width="w-[5%]" />
              <FilterHeader label="السائق" columnKey="driverName" width="w-[12%]" />
              
              <FilterHeader label="المشرف" columnKey="supervisor" width="w-[7%]" />
              <FilterHeader label="#" columnKey="branchesCount" width="w-[3%]" />
              <FilterHeader label="خط" columnKey="route" width="w-[6%]" />
              
              <FilterHeader label="العهدة" columnKey="custodyAmount" width="w-[7%]" />
              
              <FilterHeader label="ك" columnKey="roadTolls" width="w-[3.5%]" />
              <FilterHeader label="م" columnKey="scale" width="w-[3.5%]" />
              <FilterHeader label="س" columnKey="fuel" width="w-[3.5%]" />
              <FilterHeader label="إ" columnKey="tips" width="w-[3.5%]" />
              <FilterHeader label="م" columnKey="trafficFines" width="w-[3.5%]" />
              <FilterHeader label="ص" columnKey="maintenance" width="w-[3.5%]" />
              <FilterHeader label="م.مص" columnKey="totalExpenses" width="w-[6%]" />
              
              {/* Removed /50 opacity for solid headers */}
              <FilterHeader label="نقدي" columnKey="cashRepayment" width="w-[6%]" className="text-green-900 bg-green-100" />
              <FilterHeader label="ت.ت" columnKey="settlementDate" width="w-[5%]" className="text-slate-800 bg-slate-200 text-xs" />

              <FilterHeader label="صافي" columnKey="status" width="w-[6%]" />
              <th className="px-0.5 py-2 w-[6%] text-center font-bold text-indigo-900 bg-indigo-100 sticky top-0 z-20 text-xs border-b border-slate-300">تراكمي</th>
              <th className="px-0.5 py-2 w-auto text-center bg-slate-200 sticky top-0 z-20 text-xs border-b border-slate-300">ملاحظات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
             {visibleTransactions.length === 0 && (
                <tr><td colSpan={20} className="text-center py-8 text-slate-400">لا توجد بيانات تطابق التصفية الحالية</td></tr>
             )}
             {filteredTransactions.length > visibleCount && (
              <tr className="no-print">
                <td colSpan={20} className="p-2 text-center bg-slate-50">
                  <button 
                    onClick={handleLoadMore}
                    className="flex items-center justify-center gap-2 mx-auto px-4 py-1 text-blue-600 font-bold hover:bg-blue-50 rounded-lg transition-colors text-xs"
                  >
                    <ChevronUp className="w-3 h-3" />
                    عرض المعاملات السابقة
                  </button>
                </td>
              </tr>
            )}
            {visibleTransactions.map((t, index) => {
              const cumBal = t.cumulativeBalance || 0;
              const dateKey = t.date.split('T')[0];
              const isNewDay = index > 0 && dateKey !== visibleTransactions[index - 1].date.split('T')[0];
              const isLastOfDay = index === visibleTransactions.length - 1 || dateKey !== visibleTransactions[index + 1].date.split('T')[0];
              
              const isAhmed = t.supervisor && t.supervisor.includes('احمد');

              let rowClass = "hover:bg-slate-50 transition-colors group";
              if (isAhmed) rowClass = "bg-amber-100 hover:bg-amber-200 transition-colors group";

              let driverColorClass = "text-slate-900";
              if (t.netBalance > 0) driverColorClass = "text-yellow-700";
              else if (t.netBalance < 0) driverColorClass = "text-red-700";
              else driverColorClass = "text-green-700";

              return (
                <React.Fragment key={t.id}>
                  <tr className={`${rowClass} ${isNewDay ? '!border-t-2 !border-slate-900' : ''}`}>
                    <td className="px-0.5 py-1 text-center text-slate-500 text-xs bg-slate-50/50">{getArabicDayName(t.date)}</td>
                    <td className="px-0.5 py-1 text-center text-xs">{formatDate(t.date)}</td>
                    <td className={`px-0.5 py-1 text-center font-bold text-slate-700 text-xs`}>{toArabicNumerals(t.vehicleNumber)}</td>
                    <td className={`px-0.5 py-1 text-center font-bold text-xs ${driverColorClass} break-words leading-tight truncate`} title={t.driverName}>{t.driverName}</td>
                    
                    <td className="px-0.5 py-1 text-center text-xs text-slate-700 truncate" title={t.supervisor}>{t.supervisor}</td>
                    <td className="px-0.5 py-1 text-center font-bold text-slate-900 text-xs">{toArabicNumerals(t.branchesCount) || '-'}</td>
                    <td className="px-0.5 py-1 text-center text-xs truncate" title={t.route}>{t.route}</td>
                    
                    <td className="px-0.5 py-1 bg-blue-50/30">
                        <InlineInput value={t.custodyAmount} onChange={(v) => onCustodyUpdate(t.id, Number(v))} className="text-blue-700" />
                    </td>
                    
                    <td className="px-0 py-1"><InlineInput value={t.expenses.roadTolls} onChange={(v) => onExpenseUpdate(t.id, 'roadTolls', Number(v))} /></td>
                    <td className="px-0 py-1"><InlineInput value={t.expenses.scale} onChange={(v) => onExpenseUpdate(t.id, 'scale', Number(v))} /></td>
                    <td className="px-0 py-1"><InlineInput value={t.expenses.fuel} onChange={(v) => onExpenseUpdate(t.id, 'fuel', Number(v))} /></td>
                    <td className="px-0 py-1"><InlineInput value={t.expenses.tips} onChange={(v) => onExpenseUpdate(t.id, 'tips', Number(v))} /></td>
                    <td className="px-0 py-1"><InlineInput value={t.expenses.trafficFines} onChange={(v) => onExpenseUpdate(t.id, 'trafficFines', Number(v))} /></td>
                    <td className="px-0 py-1"><InlineInput value={t.expenses.maintenance} onChange={(v) => onExpenseUpdate(t.id, 'maintenance', Number(v))} /></td>

                    <td className="px-0.5 py-1 text-center font-bold text-sm text-slate-900">{formatCurrency(t.totalExpenses)}</td>
                    
                    <td className="px-0.5 py-1 bg-green-50/30">
                       <InlineInput value={t.cashRepayment} onChange={(v) => onCashUpdate(t.id, Number(v))} className="text-green-700 font-bold border-green-300 bg-white/50" />
                    </td>
                    <td className="px-0.5 py-1 text-center relative group w-full h-full min-h-[1.5rem]">
                        <ShortDateInput dateValue={t.settlementDate || ''} onChange={(val) => onSettlementDateUpdate(t.id, val)} className="w-full text-center bg-transparent border-none outline-none text-slate-600 text-xs p-0 font-medium" />
                    </td>
                    <td className="px-0.5 py-0.5">{renderBalanceCell(t.netBalance, t.status)}</td>
                    <td className="px-0.5 py-0.5 bg-indigo-50/20">{renderBalanceCell(cumBal, 'BALANCED')}</td>
                    
                    <td className="px-0.5 py-1 relative">
                      <div className="flex items-center justify-between gap-1 overflow-hidden">
                        <span className="text-xs text-slate-500 truncate w-full" title={t.notes}>{t.notes || '-'}</span>
                        <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity absolute left-0 bg-white shadow-sm border rounded no-print">
                          <button onClick={() => onEdit(t)} className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50"><Edit className="w-3 h-3" /></button>
                          <button onClick={() => onDelete(t.id)} className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50"><Trash2 className="w-3 h-3" /></button>
                        </div>
                      </div>
                    </td>
                  </tr>
                  {!isFiltering && isLastOfDay && dailyTotals[dateKey] && (() => {
                     const total = dailyTotals[dateKey];
                     const adjustedCustody = total.custody - total.ahmedCustody;
                     // Use data from props instead of local state
                     const dailyData = dailyStats[dateKey] || {};
                     const manualAmount = Number(dailyData.manual) || 0;
                     const supervisorCash = Number(dailyData.supervisorCash) || 0;
                     const remaining = manualAmount - adjustedCustody;
                     const finalDifference = remaining - supervisorCash;

                     return (
                      <tr className="bg-slate-800 text-white font-bold border-t-2 border-slate-900 text-xs">
                         <td className="px-1 py-1 text-center" colSpan={7}>
                            <div className="flex items-center gap-2 justify-start px-1 overflow-hidden">
                               <span className="whitespace-nowrap text-xs">{formatDate(t.date)}</span>
                               <span className="text-xs font-normal text-slate-300 opacity-75 truncate">بدون أحمد: {formatCurrency(adjustedCustody)}</span>
                               
                               <div className="flex items-center gap-1">
                                  <span className="text-[10px] text-slate-400 hidden lg:inline">مشرف:</span>
                                  <input 
                                     type="text" 
                                     value={dailyData.supervisorName || ''} 
                                     onChange={(e) => onDailyStatsUpdate(dateKey, 'supervisorName', e.target.value)} 
                                     className="w-16 px-1 py-0 text-center text-slate-900 rounded font-normal bg-white text-[10px] border-none h-6" 
                                     placeholder="مناول" 
                                  />
                               </div>
                            </div>
                         </td>
                         <td className="px-0.5 py-1 text-center text-sm text-blue-200">{formatCurrency(total.custody)}</td>
                         <td className="px-0 py-1 text-center text-xs opacity-75">{toArabicNumerals(total.roadTolls)}</td>
                         <td className="px-0 py-1 text-center text-xs opacity-75">{toArabicNumerals(total.scale)}</td>
                         <td className="px-0 py-1 text-center text-xs opacity-75">{toArabicNumerals(total.fuel)}</td>
                         <td className="px-0 py-1 text-center text-xs opacity-75">{toArabicNumerals(total.tips)}</td>
                         <td className="px-0 py-1 text-center text-xs opacity-75">{toArabicNumerals(total.trafficFines)}</td>
                         <td className="px-0 py-1 text-center text-xs opacity-75">{toArabicNumerals(total.maintenance)}</td>
                         <td className="px-0.5 py-1 text-center text-sm text-orange-200">{formatCurrency(total.totalExpenses)}</td>
                         <td className="px-0.5 py-1 text-center text-sm text-green-200">{formatCurrency(total.cashRepayment)}</td>
                         <td colSpan={1}></td>
                         <td className="px-0.5 py-1 text-center" colSpan={3}>
                            <div className="flex items-center gap-1 justify-end px-1 text-xs">
                               
                               <div className="flex flex-col items-center">
                                  <span className="text-[10px] text-slate-400">يدوي</span>
                                  <input 
                                    type="number" 
                                    value={dailyData.manual || ''} 
                                    onChange={(e) => onDailyStatsUpdate(dateKey, 'manual', e.target.value)} 
                                    className="w-16 px-0.5 py-0 text-center text-slate-900 rounded font-bold bg-white text-xs border-white text-black h-6" 
                                    placeholder="0" 
                                  />
                               </div>
                               
                               <span className="text-slate-500">-</span>
                               
                               <div className="flex flex-col items-center"><span className="text-[10px] text-slate-400">عهدة</span><span className="text-blue-200">{formatCurrency(adjustedCustody)}</span></div>
                               
                               <span className="text-slate-500">=</span>

                               <div className="flex flex-col items-center"><span className="text-[10px] text-slate-400">متبقي</span><span className={`text-sm font-bold ${remaining < 0 ? 'text-green-400' : 'text-red-400'}`}>{formatCurrency(remaining)}</span></div>
                               
                               <span className="text-slate-500">-</span>

                               <div className="flex flex-col items-center">
                                  <span className="text-[10px] text-slate-400">ن.مشرف</span>
                                  <input 
                                    type="number" 
                                    value={dailyData.supervisorCash || ''} 
                                    onChange={(e) => onDailyStatsUpdate(dateKey, 'supervisorCash', e.target.value)} 
                                    className="w-16 px-0.5 py-0 text-center text-slate-900 rounded font-bold bg-white text-xs border-white text-black h-6" 
                                    placeholder="0" 
                                  />
                               </div>
                               
                               <span className="text-slate-500">=</span>
                               
                               <div className="flex flex-col items-center"><span className="text-[10px] text-slate-400">الفرق</span><span className={`text-sm font-bold ${finalDifference > 0 ? 'text-red-400' : 'text-green-400'}`}>{formatCurrency(finalDifference)}</span></div>
                            </div>
                         </td>
                      </tr>
                     );
                  })()}
                </React.Fragment>
              );
            })}
            
            {isFiltering && grandTotal && (
               <tr className="bg-slate-900 text-white font-bold text-xs border-t-4 border-slate-700">
                  <td colSpan={7} className="px-2 py-2 text-center text-sm">الإجمالي</td>
                  <td className="px-0.5 py-2 text-center text-sm text-blue-300">{formatCurrency(grandTotal.custody)}</td>
                  <td className="px-0 py-2 text-center text-xs text-slate-300">{toArabicNumerals(grandTotal.roadTolls)}</td>
                  <td className="px-0 py-2 text-center text-xs text-slate-300">{toArabicNumerals(grandTotal.scale)}</td>
                  <td className="px-0 py-2 text-center text-xs text-slate-300">{toArabicNumerals(grandTotal.fuel)}</td>
                  <td className="px-0 py-2 text-center text-xs text-slate-300">{toArabicNumerals(grandTotal.tips)}</td>
                  <td className="px-0 py-2 text-center text-xs text-slate-300">{toArabicNumerals(grandTotal.trafficFines)}</td>
                  <td className="px-0 py-2 text-center text-xs text-slate-300">{toArabicNumerals(grandTotal.maintenance)}</td>
                  <td className="px-0.5 py-2 text-center text-sm text-orange-300">{formatCurrency(grandTotal.totalExpenses)}</td>
                  <td className="px-0.5 py-2 text-center text-sm text-green-300">{formatCurrency(grandTotal.cashRepayment)}</td>
                  <td colSpan={1}></td>
                  <td className="px-0.5 py-2 text-center text-sm">
                      <span className={grandTotal.netBalance > 0 ? 'text-yellow-300' : grandTotal.netBalance < 0 ? 'text-red-300' : 'text-green-300'}>
                         {formatCurrency(Math.abs(grandTotal.netBalance))}
                      </span>
                  </td>
                  <td colSpan={2}></td>
               </tr>
            )}

            <tr className="bg-white border-t border-slate-200 hover:bg-slate-50 transition-colors no-print">
               <td className="px-0.5 py-1 text-center text-slate-400 text-xs">{newRow.date ? getArabicDayName(newRow.date) : '-'}</td>
               <td className="px-0.5 py-1"><ShortDateInput dateValue={newRow.date} onChange={(val) => updateNewRow('date', val)} className={inputStyle} /></td>
               <td className="px-0.5 py-1"><input type="text" placeholder="السيارة" value={newRow.vehicleNumber} onChange={e => updateNewRow('vehicleNumber', e.target.value)} onKeyDown={handleKeyDown} className={inputStyle} /></td>
               <td className="px-0.5 py-1"><input type="text" placeholder="السائق" list="quick-driver-list" value={newRow.driverName} onChange={e => updateNewRow('driverName', e.target.value)} onKeyDown={handleKeyDown} className={inputStyle} /></td>
               
               <td className="px-0.5 py-1"><input type="text" placeholder="مشرف" list="quick-supervisors-list" value={newRow.supervisor} onChange={e => updateNewRow('supervisor', e.target.value)} onKeyDown={handleKeyDown} className={inputStyle} /></td>
               <td className="px-0.5 py-1"><input type="number" placeholder="#" value={newRow.branchesCount} onChange={e => updateNewRow('branchesCount', e.target.value)} onKeyDown={handleKeyDown} className={inputStyle} /></td>
               <td className="px-0.5 py-1"><input type="text" placeholder="خط" list="quick-routes-list" value={newRow.route} onChange={e => updateNewRow('route', e.target.value)} onKeyDown={handleKeyDown} className={inputStyle} /></td>
               <td className="px-0.5 py-1 bg-blue-50/30"><NewRowInput placeholder="عهدة" value={newRow.custodyAmount} onChange={(v: any) => updateNewRow('custodyAmount', v)} onEnter={handleQuickSave} className={`${inputStyle} text-blue-700 font-bold`} /></td>
               <td className="px-0 py-1"><NewRowInput placeholder="ك" value={newRow.expenses.roadTolls} onChange={(v: any) => updateNewExpense('roadTolls', v)} onEnter={handleQuickSave} className={inputStyle} /></td>
               <td className="px-0 py-1"><NewRowInput placeholder="م" value={newRow.expenses.scale} onChange={(v: any) => updateNewExpense('scale', v)} onEnter={handleQuickSave} className={inputStyle} /></td>
               <td className="px-0 py-1"><NewRowInput placeholder="س" value={newRow.expenses.fuel} onChange={(v: any) => updateNewExpense('fuel', v)} onEnter={handleQuickSave} className={inputStyle} /></td>
               <td className="px-0 py-1"><NewRowInput placeholder="إ" value={newRow.expenses.tips} onChange={(v: any) => updateNewExpense('tips', v)} onEnter={handleQuickSave} className={inputStyle} /></td>
               <td className="px-0 py-1"><NewRowInput placeholder="م" value={newRow.expenses.trafficFines} onChange={(v: any) => updateNewExpense('trafficFines', v)} onEnter={handleQuickSave} className={inputStyle} /></td>
               <td className="px-0 py-1"><NewRowInput placeholder="ص" value={newRow.expenses.maintenance} onChange={(v: any) => updateNewExpense('maintenance', v)} onEnter={handleQuickSave} className={inputStyle} /></td>
               <td className="px-0.5 py-1 font-bold text-slate-900 text-center text-sm">{liveCalculations.totalExpenses > 0 ? formatCurrency(liveCalculations.totalExpenses) : '-'}</td>
               <td className="px-0.5 py-1 bg-green-50/30"><NewRowInput placeholder="نقدي" value={newRow.cashRepayment} onChange={(v: any) => updateNewRow('cashRepayment', v)} onEnter={handleQuickSave} className={`${inputStyle} text-green-700 font-bold border-green-300`} /></td>
               <td className="px-0.5 py-1 text-center text-slate-300">
                  <ShortDateInput dateValue={newRow.settlementDate} onChange={(val) => updateNewRow('settlementDate', val)} className={`${inputStyle} text-xs px-0`} />
               </td>
               <td className="px-0.5 py-1">
                 <div className={`px-0.5 py-0.5 rounded border text-center flex flex-col items-center justify-center w-full h-full min-h-[28px] ${liveCalculations.netBalance > 0 ? 'bg-yellow-100 text-yellow-900 font-bold border-yellow-300' : liveCalculations.netBalance < 0 ? 'bg-red-100 text-red-900 font-bold border-red-300' : 'bg-green-100 text-green-900 font-bold border-green-300'}`}>
                    <span className="text-sm font-black leading-none">{liveCalculations.netBalance !== 0 ? formatCurrency(Math.abs(liveCalculations.netBalance)) : '-'}</span>
                    {liveCalculations.netBalance !== 0 && <span className="text-[10px] opacity-80 mt-0.5">{liveCalculations.netBalance > 0 ? 'له' : 'عليه'}</span>}
                 </div>
               </td>
               <td className="px-0.5 py-1 text-center text-slate-300">-</td>
               <td className="px-0.5 py-1 relative flex items-center gap-1">
                 <input type="text" placeholder="ملاحظات" value={newRow.notes} onChange={e => updateNewRow('notes', e.target.value)} onKeyDown={handleKeyDown} className={inputStyle} />
                 <button onClick={handleQuickSave} disabled={!newRow.driverName} className="p-1 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"><Check className="w-3 h-3" /></button>
               </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TransactionTable;