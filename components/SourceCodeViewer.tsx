
import React, { useState } from 'react';
import { X, Copy, Check } from 'lucide-react';

const FILE_CONTENTS = {
  'types.ts': `export interface Expenses {
  maintenance: number; 
  trafficFines: number; 
  tips: number; 
  fuel: number; 
  scale: number; 
  roadTolls: number; 
}

export interface Transaction {
  id: string;
  date: string;
  driverName: string;
  vehicleNumber: string;
  supervisor: string; 
  branchesCount: number; 
  route: string; 
  custodyAmount: number; 
  cashRepayment: number; 
  settlementDate?: string; 
  expenses: Expenses;
  totalExpenses: number; 
  netBalance: number; 
  cumulativeBalance?: number; 
  status: 'CREDIT' | 'DEBIT' | 'BALANCED'; 
  notes?: string;
}`,
  'utils.ts': `import { Transaction, BalanceStatus } from './types';

export const calculateTransaction = (base: any): Transaction => {
  const { custodyAmount, expenses, cashRepayment } = base;
  const totalExpenses = Object.values(expenses || {}).reduce((a: any, b: any) => (Number(a) || 0) + (Number(b) || 0), 0);
  const netBalance = (totalExpenses + (Number(cashRepayment) || 0)) - custodyAmount; 
  let status: any = 'BALANCED';
  if (netBalance > 0) status = 'CREDIT';
  if (netBalance < 0) status = 'DEBIT';
  return { ...base, totalExpenses, netBalance, status };
};

export const calculateCumulativeBalances = (transactions: Transaction[]): Transaction[] => {
  const sorted = [...transactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const driverBalances: Record<string, number> = {};
  return sorted.map(t => {
    const driverKey = t.driverName.trim();
    const currentRunning = (driverBalances[driverKey] || 0) + t.netBalance;
    driverBalances[driverKey] = currentRunning;
    return { ...t, cumulativeBalance: currentRunning };
  });
};

export const toArabicNumerals = (num: any): string => String(num).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[parseInt(d)]);
export const formatCurrency = (amount: number) => toArabicNumerals(new Intl.NumberFormat('en-US').format(Math.abs(amount)));
export const getArabicDayName = (dateStr: string) => ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'][new Date(dateStr).getDay()];`,
  'AttendanceApp.tsx': `import React, { useState, useMemo, useEffect } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Download, Search, Plus, Trash2, Edit, X, Camera, LayoutGrid, Tally5, Code, Clock, ArrowUp, ArrowDown, Calendar } from 'lucide-react';
import * as XLSX from 'xlsx';
import { ATTENDANCE_EMPLOYEES, STATUS_OPTIONS } from './attendanceData';

const AttendanceApp = ({ onBack }) => {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 0, 1));
  const [attendanceData, setAttendanceData] = useState({});
  const [employees, setEmployees] = useState(ATTENDANCE_EMPLOYEES);

  const daysInMonth = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const lastDay = new Date(year, month + 1, 0).getDate();
    return Array.from({ length: lastDay }, (_, i) => {
      const date = new Date(year, month, i + 1);
      return {
        dayNumber: i + 1,
        dayName: new Intl.DateTimeFormat('ar-EG', { weekday: 'short' }).format(date),
        dateKey: \`\${year}-\${(month + 1).toString().padStart(2, '0')}-\${(i + 1).toString().padStart(2, '0')}\`,
        isFriday: date.getDay() === 5
      };
    });
  }, [currentDate]);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-50 font-sans" dir="rtl">
       <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm z-30">
          <div className="flex items-center gap-6">
             <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full"><ArrowRight /></button>
             <h1 className="text-2xl font-black">برنامج تمام</h1>
          </div>
       </header>
       <main className="flex-1 overflow-auto">
          <table className="min-w-full border-separate border-spacing-0">
             <thead className="sticky top-0 z-40 bg-gray-300 text-black shadow-md">
                <tr className="text-xl font-black h-16">
                   <th className="sticky right-0 bg-gray-300 p-2 border-b border-gray-400 w-12">#</th>
                   <th className="sticky right-12 bg-gray-300 p-2 border-b border-gray-400 min-w-[280px]">الاسم الكامل</th>
                   {daysInMonth.map(d => (
                     <th key={d.dateKey} className={\`min-w-[80px] border-b border-gray-400 text-center \${d.isFriday ? 'bg-red-300' : ''}\`}>
                       <div className="text-xs opacity-70"> \${d.dayName} </div>
                       <div className="text-xl"> \${d.dayNumber} </div>
                     </th>
                   ))}
                </tr>
             </thead>
             <tbody>
                {employees.map((emp, i) => (
                   <tr key={emp.id} className="hover:bg-blue-50">
                      <td className="sticky right-0 bg-white p-3 border-b text-center font-mono"> \${i+1} </td>
                      <td className="sticky right-12 bg-white p-3 border-b font-bold"> \${emp.name} </td>
                      {daysInMonth.map(d => <td key={d.dateKey} className="border-b border-l text-center">-</td>)}
                   </tr>
                ))}
             </tbody>
          </table>
       </main>
    </div>
  );
};

export default AttendanceApp;`,
  'LedgerApp.tsx': `import React, { useState, useEffect, useMemo } from 'react';
import { Truck, Search, Plus, Download, Code, ArrowRight } from 'lucide-react';
import TransactionTable from './components/TransactionTable';
import { calculateTransaction, calculateCumulativeBalances } from './utils';

const LedgerApp = ({ onBack }) => {
  const [transactions, setTransactions] = useState([]);
  
  useEffect(() => {
    const saved = localStorage.getItem('abu_omar_transactions');
    if (saved) setTransactions(JSON.parse(saved));
  }, []);

  const processed = useMemo(() => calculateCumulativeBalances(transactions), [transactions]);

  return (
    <div className="flex flex-col h-screen bg-slate-50">
       <header className="bg-white border-b px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <button onClick={onBack}><ArrowRight /></button>
             <h1 className="text-2xl font-black">عُهدة</h1>
          </div>
       </header>
       <main className="flex-1 p-4 overflow-hidden">
          <TransactionTable transactions={processed} />
       </main>
    </div>
  );
};
export default LedgerApp;`
};

export const SourceCodeViewer: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [copied, setCopied] = useState(false);

  const fullCode = Object.entries(FILE_CONTENTS)
    .map(([filename, content]) => `/* ==========================================\n   FILE: ${filename}\n   ========================================== */\n\n${content}`)
    .join('\n\n\n');

  const handleCopy = () => {
    navigator.clipboard.writeText(fullCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/95 backdrop-blur-md z-50 flex items-center justify-center p-4 lg:p-8">
      <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-7xl h-full flex flex-col overflow-hidden border border-white/20">
        <div className="flex justify-between items-center p-8 border-b border-slate-100 bg-slate-50 shrink-0">
          <div>
            <h2 className="text-3xl font-black text-slate-800">كامل الكود المصدري للمنصة</h2>
            <p className="text-slate-500 text-lg font-bold">نظام أبو عمر المتكامل - نسخة التطوير الكاملة</p>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={handleCopy}
              className="flex items-center gap-3 px-8 py-4 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-all font-black text-xl shadow-xl shadow-blue-200 active:scale-95"
            >
              {copied ? <Check className="w-7 h-7" /> : <Copy className="w-7 h-7" />}
              {copied ? 'تم نسخ كل الملفات' : 'نسخ الكود بالكامل'}
            </button>
            <button onClick={onClose} className="p-3 hover:bg-slate-200 rounded-2xl transition-colors">
              <X className="w-10 h-10 text-slate-400" />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-auto bg-[#1e1e1e] p-8 font-mono text-base leading-relaxed" dir="ltr">
          <div className="bg-[#2d2d2d] border border-white/5 rounded-2xl p-8 shadow-inner">
            <pre className="whitespace-pre-wrap selection:bg-blue-500/30 text-emerald-400">
              {fullCode}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
