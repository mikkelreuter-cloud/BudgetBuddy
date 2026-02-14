import { useState, useCallback } from 'react';
import * as storage from '../lib/storage';
import { generateId } from '../lib/utils';

export function useBudgetTemplate() {
  const [template, setTemplate] = useState(() => storage.getBudgetTemplate());

  const updateTemplate = useCallback((categoryId, amount) => {
    setTemplate(prev => {
      const next = { ...prev, [categoryId]: Number(amount) };
      storage.saveBudgetTemplate(next);
      return next;
    });
  }, []);

  return { template, updateTemplate, setTemplate };
}

export function useFixedExpenses() {
  const [fixedExpenses, setFixedExpenses] = useState(() => storage.getFixedExpenses());

  const addFixed = useCallback((expense) => {
    setFixedExpenses(prev => {
      const next = [...prev, { ...expense, id: generateId() }];
      storage.saveFixedExpenses(next);
      return next;
    });
  }, []);

  const removeFixed = useCallback((id) => {
    setFixedExpenses(prev => {
      const next = prev.filter(e => e.id !== id);
      storage.saveFixedExpenses(next);
      return next;
    });
  }, []);

  const updateFixed = useCallback((id, updates) => {
    setFixedExpenses(prev => {
      const next = prev.map(e => e.id === id ? { ...e, ...updates } : e);
      storage.saveFixedExpenses(next);
      return next;
    });
  }, []);

  return { fixedExpenses, addFixed, removeFixed, updateFixed };
}

export function useExpenses() {
  const [expenses, setExpenses] = useState(() => storage.getExpenses());

  const addExpense = useCallback((expense) => {
    setExpenses(prev => {
      const next = [...prev, { ...expense, id: generateId(), createdAt: new Date().toISOString() }];
      storage.saveExpenses(next);
      return next;
    });
  }, []);

  const removeExpense = useCallback((id) => {
    setExpenses(prev => {
      const next = prev.filter(e => e.id !== id);
      storage.saveExpenses(next);
      return next;
    });
  }, []);

  const updateExpense = useCallback((id, updates) => {
    setExpenses(prev => {
      const next = prev.map(e => e.id === id ? { ...e, ...updates } : e);
      storage.saveExpenses(next);
      return next;
    });
  }, []);

  return { expenses, addExpense, removeExpense, updateExpense, setExpenses };
}

export function useRecurringExpenses() {
  const [recurring, setRecurring] = useState(() => storage.getRecurringExpenses());

  const addRecurring = useCallback((expense) => {
    setRecurring(prev => {
      const next = [...prev, { ...expense, id: generateId() }];
      storage.saveRecurringExpenses(next);
      return next;
    });
  }, []);

  const removeRecurring = useCallback((id) => {
    setRecurring(prev => {
      const next = prev.filter(e => e.id !== id);
      storage.saveRecurringExpenses(next);
      return next;
    });
  }, []);

  const updateRecurring = useCallback((id, updates) => {
    setRecurring(prev => {
      const next = prev.map(e => e.id === id ? { ...e, ...updates } : e);
      storage.saveRecurringExpenses(next);
      return next;
    });
  }, []);

  return { recurring, addRecurring, removeRecurring, updateRecurring };
}

export function useGoals() {
  const [goals, setGoals] = useState(() => storage.getGoals());

  const addGoal = useCallback((goal) => {
    setGoals(prev => {
      const next = [...prev, { ...goal, id: generateId(), currentAmount: 0 }];
      storage.saveGoals(next);
      return next;
    });
  }, []);

  const removeGoal = useCallback((id) => {
    setGoals(prev => {
      const next = prev.filter(g => g.id !== id);
      storage.saveGoals(next);
      return next;
    });
  }, []);

  const updateGoal = useCallback((id, updates) => {
    setGoals(prev => {
      const next = prev.map(g => g.id === id ? { ...g, ...updates } : g);
      storage.saveGoals(next);
      return next;
    });
  }, []);

  return { goals, addGoal, removeGoal, updateGoal };
}

export function useIncome() {
  const [income, setIncome] = useState(() => storage.getIncome());

  const addIncome = useCallback((entry) => {
    setIncome(prev => {
      const next = [...prev, { ...entry, id: generateId() }];
      storage.saveIncome(next);
      return next;
    });
  }, []);

  const removeIncome = useCallback((id) => {
    setIncome(prev => {
      const next = prev.filter(i => i.id !== id);
      storage.saveIncome(next);
      return next;
    });
  }, []);

  return { income, addIncome, removeIncome };
}

export function useSnapshots() {
  const [snapshots, setSnapshots] = useState(() => storage.getMonthlySnapshots());

  const addSnapshot = useCallback((snapshot) => {
    setSnapshots(prev => {
      const existing = prev.findIndex(s => s.month === snapshot.month && s.year === snapshot.year);
      let next;
      if (existing !== -1) {
        next = [...prev];
        next[existing] = snapshot;
      } else {
        next = [...prev, snapshot];
      }
      storage.saveMonthlySnapshots(next);
      return next;
    });
  }, []);

  return { snapshots, addSnapshot };
}

export function useSettings() {
  const [settings, setSettings] = useState(() => storage.getSettings());

  const updateSettings = useCallback((updates) => {
    setSettings(prev => {
      const next = { ...prev, ...updates };
      storage.saveSettings(next);
      return next;
    });
  }, []);

  return { settings, updateSettings };
}

export function useGamification() {
  const [badges, setBadges] = useState(() => storage.getBadges());
  const [streak, setStreak] = useState(() => storage.getStreak());

  const awardBadge = useCallback((badgeId) => {
    setBadges(prev => {
      if (prev.includes(badgeId)) return prev;
      const next = [...prev, badgeId];
      storage.saveBadges(next);
      return next;
    });
  }, []);

  const updateStreak = useCallback((date) => {
    setStreak(prev => {
      const today = new Date(date || Date.now()).toISOString().split('T')[0];
      if (prev.lastDate === today) return prev;

      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      let newCurrent;
      if (prev.lastDate === yesterdayStr) {
        newCurrent = prev.current + 1;
      } else {
        newCurrent = 1;
      }

      const next = {
        current: newCurrent,
        lastDate: today,
        longest: Math.max(prev.longest || 0, newCurrent),
      };
      storage.saveStreak(next);
      return next;
    });
  }, []);

  return { badges, streak, awardBadge, updateStreak };
}
