import { useEffect, useRef } from 'react';
import { getCurrentMonth, getExpensesForMonth, sumByCategory, getDaysLeftInMonth, getPercentage } from '../../lib/utils';
import { CATEGORIES } from '../../lib/constants';

export default function NotificationManager({ enabled, expenses, template }) {
  const lastNotif = useRef(null);

  useEffect(() => {
    if (!enabled || !('Notification' in window) || Notification.permission !== 'granted') return;

    const checkBudgetAlerts = () => {
      const { month, year } = getCurrentMonth();
      const monthExpenses = getExpensesForMonth(expenses, month, year);
      const spent = sumByCategory(monthExpenses);
      const daysLeft = getDaysLeftInMonth();

      // Check 80% budget warnings
      CATEGORIES.forEach(cat => {
        const budgeted = template[cat.id] || 0;
        if (!budgeted) return;
        const catSpent = spent[cat.id] || 0;
        const pct = getPercentage(catSpent, budgeted);
        if (pct >= 80 && pct < 100) {
          const key = `80-${cat.id}-${month}-${year}`;
          if (lastNotif.current !== key) {
            new Notification('BudgetBuddy', {
              body: `${cat.name} er på ${pct}% af budgettet!`,
              icon: '/icon-192.png',
            });
            lastNotif.current = key;
          }
        }
      });

      // Days left reminder
      if (daysLeft === 3) {
        const key = `days-3-${month}-${year}`;
        if (lastNotif.current !== key) {
          new Notification('BudgetBuddy', {
            body: '3 dage til månedens slut - tjek dit budget!',
            icon: '/icon-192.png',
          });
          lastNotif.current = key;
        }
      }
    };

    checkBudgetAlerts();
    const interval = setInterval(checkBudgetAlerts, 3600000); // Check every hour
    return () => clearInterval(interval);
  }, [enabled, expenses, template]);

  // Daily reminder
  useEffect(() => {
    if (!enabled || !('Notification' in window) || Notification.permission !== 'granted') return;

    const checkDailyReminder = () => {
      const now = new Date();
      if (now.getHours() === 20) {
        const today = now.toISOString().split('T')[0];
        const hasLoggedToday = expenses.some(e => e.date === today);
        if (!hasLoggedToday) {
          new Notification('BudgetBuddy', {
            body: 'Husk at logge dine udgifter fra i dag!',
            icon: '/icon-192.png',
          });
        }
      }
    };

    const interval = setInterval(checkDailyReminder, 3600000);
    return () => clearInterval(interval);
  }, [enabled, expenses]);

  return null;
}
