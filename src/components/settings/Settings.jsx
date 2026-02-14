import { useState } from 'react';
import { Moon, Sun, Bell, BellOff, Target, Banknote, TrendingUp, Lightbulb, Gamepad2, RefreshCw, Download, Upload, Trash2 } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import GoalsSection from '../goals/GoalsSection';
import IncomeSection from '../income/IncomeSection';
import BudgetSuggestions from './BudgetSuggestions';
import WhatIfScenarios from '../scenarios/WhatIfScenarios';
import GamificationSection from '../gamification/GamificationSection';
import RecurringExpenses from './RecurringExpenses';
import { exportAllData, importAllData } from '../../lib/storage';

export default function Settings({
  settings, updateSettings,
  goals, addGoal, removeGoal, updateGoal,
  income, addIncome, removeIncome,
  snapshots, template, updateTemplate,
  fixedExpenses,
  recurring, addRecurring, removeRecurring, updateRecurring,
  expenses, addExpense,
  badges, streak, awardBadge,
}) {
  const [activeSection, setActiveSection] = useState(null);
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const fileInputRef = useState(null);

  const toggleDarkMode = () => {
    const newVal = !settings.darkMode;
    updateSettings({ darkMode: newVal });
    document.documentElement.classList.toggle('dark', newVal);
  };

  const toggleNotifications = async () => {
    if (!settings.notifications) {
      if ('Notification' in window) {
        const perm = await Notification.requestPermission();
        if (perm === 'granted') {
          updateSettings({ notifications: true });
        }
      }
    } else {
      updateSettings({ notifications: false });
    }
  };

  const handleExport = () => {
    const data = exportAllData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `budgetbuddy-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        importAllData(data);
        window.location.reload();
      } catch {
        alert('Ugyldig backup-fil');
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    localStorage.clear();
    window.location.reload();
  };

  const sections = [
    { id: 'goals', label: 'Mål & Milepæle', icon: Target },
    { id: 'income', label: 'Indkomst', icon: Banknote },
    { id: 'recurring', label: 'Gentagne udgifter', icon: RefreshCw },
    { id: 'suggestions', label: 'Budget-forslag', icon: Lightbulb },
    { id: 'whatif', label: 'Hvad hvis-scenarier', icon: TrendingUp },
    { id: 'gamification', label: 'Badges & Achievements', icon: Gamepad2 },
  ];

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Quick toggles */}
      <Card>
        <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--color-text)' }}>Indstillinger</h3>

        <button onClick={toggleDarkMode} className="w-full flex items-center justify-between py-3 tap-target" style={{ borderBottom: '1px solid var(--color-border)' }}>
          <div className="flex items-center gap-3">
            {settings.darkMode ? <Moon size={20} style={{ color: 'var(--color-primary)' }} /> : <Sun size={20} style={{ color: 'var(--color-warning)' }} />}
            <span className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>Mørk tilstand</span>
          </div>
          <div className={`w-12 h-7 rounded-full flex items-center px-1 transition-all ${settings.darkMode ? 'justify-end' : 'justify-start'}`}
            style={{ backgroundColor: settings.darkMode ? 'var(--color-primary)' : 'var(--color-border)' }}>
            <div className="w-5 h-5 rounded-full bg-white shadow-sm" />
          </div>
        </button>

        <button onClick={toggleNotifications} className="w-full flex items-center justify-between py-3 tap-target">
          <div className="flex items-center gap-3">
            {settings.notifications ? <Bell size={20} style={{ color: 'var(--color-primary)' }} /> : <BellOff size={20} style={{ color: 'var(--color-text-secondary)' }} />}
            <span className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>Notifikationer</span>
          </div>
          <div className={`w-12 h-7 rounded-full flex items-center px-1 transition-all ${settings.notifications ? 'justify-end' : 'justify-start'}`}
            style={{ backgroundColor: settings.notifications ? 'var(--color-primary)' : 'var(--color-border)' }}>
            <div className="w-5 h-5 rounded-full bg-white shadow-sm" />
          </div>
        </button>
      </Card>

      {/* Section navigation */}
      <Card>
        <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--color-text)' }}>Funktioner</h3>
        <div className="space-y-1">
          {sections.map(s => (
            <button
              key={s.id}
              onClick={() => setActiveSection(activeSection === s.id ? null : s.id)}
              className="w-full flex items-center gap-3 py-3 px-2 rounded-xl tap-target transition-all"
              style={{
                backgroundColor: activeSection === s.id ? 'var(--color-bg)' : 'transparent',
              }}
            >
              <s.icon size={20} style={{ color: 'var(--color-primary)' }} />
              <span className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>{s.label}</span>
            </button>
          ))}
        </div>
      </Card>

      {/* Active section content */}
      {activeSection === 'goals' && (
        <GoalsSection goals={goals} addGoal={addGoal} removeGoal={removeGoal} updateGoal={updateGoal} />
      )}
      {activeSection === 'income' && (
        <IncomeSection income={income} addIncome={addIncome} removeIncome={removeIncome} expenses={expenses} />
      )}
      {activeSection === 'recurring' && (
        <RecurringExpenses
          recurring={recurring} addRecurring={addRecurring} removeRecurring={removeRecurring} updateRecurring={updateRecurring}
          addExpense={addExpense}
        />
      )}
      {activeSection === 'suggestions' && (
        <BudgetSuggestions snapshots={snapshots} template={template} updateTemplate={updateTemplate} />
      )}
      {activeSection === 'whatif' && (
        <WhatIfScenarios template={template} fixedExpenses={fixedExpenses} income={income} expenses={expenses} />
      )}
      {activeSection === 'gamification' && (
        <GamificationSection badges={badges} streak={streak} />
      )}

      {/* Data management */}
      <Card>
        <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--color-text)' }}>Data</h3>
        <div className="space-y-2">
          <Button variant="secondary" className="w-full" onClick={handleExport}>
            <Download size={16} className="mr-2" /> Eksporter backup
          </Button>
          <label className="tap-target inline-flex items-center justify-center rounded-xl px-4 py-3 font-semibold text-sm transition-all w-full cursor-pointer"
            style={{ backgroundColor: 'var(--color-border)', color: 'var(--color-text)' }}>
            <Upload size={16} className="mr-2" /> Importer backup
            <input type="file" accept=".json" className="hidden" onChange={handleImport} />
          </label>
          <Button variant="danger" className="w-full" onClick={() => setShowConfirmReset(true)}>
            <Trash2 size={16} className="mr-2" /> Nulstil al data
          </Button>
        </div>
      </Card>

      <Modal open={showConfirmReset} onClose={() => setShowConfirmReset(false)} title="Nulstil al data?">
        <p className="text-sm mb-4" style={{ color: 'var(--color-text-secondary)' }}>
          Dette sletter al din data permanent. Denne handling kan ikke fortrydes.
        </p>
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={() => setShowConfirmReset(false)}>Annuller</Button>
          <Button variant="danger" className="flex-1" onClick={handleReset}>Slet alt</Button>
        </div>
      </Modal>
    </div>
  );
}
