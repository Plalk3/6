import React, { useState, useEffect } from 'react';
import LedgerApp from './LedgerApp';
import AttendanceApp from './AttendanceApp';
import Launcher from './components/Launcher';

type AppMode = 'launcher' | 'ledger' | 'attendance';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(() => {
    return (localStorage.getItem('app_mode') as AppMode) || 'launcher';
  });

  useEffect(() => {
    localStorage.setItem('app_mode', mode);
  }, [mode]);

  const renderContent = () => {
    switch (mode) {
      case 'ledger':
        return <LedgerApp onBack={() => setMode('launcher')} />;
      case 'attendance':
        return <AttendanceApp onBack={() => setMode('launcher')} />;
      default:
        return <Launcher onSelectLedger={() => setMode('ledger')} onSelectAttendance={() => setMode('attendance')} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans" dir="rtl">
      {renderContent()}
    </div>
  );
};

export default App;