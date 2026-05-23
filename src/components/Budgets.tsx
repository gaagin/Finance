import React, { useState, useMemo } from 'react';
import { Budget, Category, Transaction } from '../types';
import { DynamicIcon } from './DynamicIcon';
import { Plus, Trash2, Edit3, ShieldAlert, Sparkles, Check, ChevronRight } from 'lucide-react';

interface BudgetsProps {
  budgets: Budget[];
  categories: Category[];
  transactions: Transaction[];
  onAddBudget: (budget: Budget) => void;
  onDeleteBudget: (categoryId: string) => void;
  currencySymbol: string;
}

export const Budgets: React.FC<BudgetsProps> = ({
  budgets,
  categories,
  transactions,
  onAddBudget,
  onDeleteBudget,
  currencySymbol
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [targetCategoryId, setTargetCategoryId] = useState('');
  const [limit, setLimit] = useState('');

  // Calculate current month's expenditures per category that has a budget
  const currentMonth = new Date().toISOString().substring(0, 7); // e.g., "2026-05"

  const budgetProgress = useMemo(() => {
    return budgets.map(budget => {
      const category = categories.find(c => c.id === budget.categoryId);
      
      // Sum expenses for this category in the current month
      const spent = transactions
        .filter(t => t.type === 'expense' && t.categoryId === budget.categoryId && t.date.substring(0, 7) === currentMonth)
        .reduce((sum, t) => sum + Math.abs(t.amount), 0);

      const percentage = budget.limit > 0 ? (spent / budget.limit) * 100 : 0;
      const left = budget.limit - spent;

      return {
        budget,
        category,
        spent,
        percentage,
        left
      };
    });
  }, [budgets, categories, transactions, currentMonth]);

  // Categories that don't have budgets defined yet
  const availableCategoriesForBudget = useMemo(() => {
    const budgetedIds = budgets.map(b => b.categoryId);
    return categories.filter(c => c.type === 'expense' && !budgetedIds.includes(c.id));
  }, [categories, budgets]);

  const handleCreateBudget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetCategoryId || !limit || isNaN(parseFloat(limit))) return;

    onAddBudget({
      categoryId: targetCategoryId,
      limit: parseFloat(limit),
      period: 'month'
    });

    setTargetCategoryId('');
    setLimit('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Title Header with Add Trigger */}
      <div className="flex justify-between items-center bg-slate-850 p-1">
        <div>
          <h3 className="text-lg font-bold text-white tracking-tight">Лимиты расходов</h3>
          <p className="text-xs text-slate-400 mt-0.5">Контролируйте месячные лимиты по категориям</p>
        </div>
        {!showAddForm && availableCategoriesForBudget.length > 0 && (
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition"
            id="btn-add-budget"
          >
            <Plus size={14} />
            Добавить
          </button>
        )}
      </div>

      {/* Add Limit Inline Form */}
      {showAddForm && (
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-700/60">
            <h4 className="text-sm font-semibold text-slate-200">Создать лимит на категорию</h4>
            <button
              onClick={() => setShowAddForm(false)}
              className="text-slate-400 hover:text-slate-200 text-xs"
            >
              Отмена
            </button>
          </div>

          <form onSubmit={handleCreateBudget} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Категория расхода</label>
              <select
                value={targetCategoryId}
                onChange={e => setTargetCategoryId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 p-2.5 rounded-xl text-sm text-white"
                required
              >
                <option value="" disabled>Выберите категорию...</option>
                {availableCategoriesForBudget.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Месячный лимит ({currencySymbol})</label>
              <input
                type="number"
                placeholder="Например, 500"
                value={limit}
                onChange={e => setLimit(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 p-2.5 rounded-xl text-sm font-semibold text-white focus:outline-none focus:border-indigo-500"
                required
                min={1}
              />
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-xl text-sm transition flex items-center justify-center gap-1.5"
            >
              Сохранить лимит
              <Check size={16} />
            </button>
          </form>
        </div>
      )}

      {/* Lists of Budget Cards */}
      {budgetProgress.length === 0 ? (
        <div className="bg-slate-800/20 rounded-2xl py-12 px-6 text-center border border-slate-800/60">
          <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center text-slate-500 mx-auto mb-3">
            <ShieldAlert size={24} />
          </div>
          <h4 className="text-sm font-bold text-slate-300">Лимиты расходов не настроены</h4>
          <p className="text-slate-500 text-xs mt-1 max-w-[240px] mx-auto">
            Добавьте бюджетные лимиты для категорий "Кафе", "Продукты", чтобы защитить себя от лишних трат!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {budgetProgress.map(({ budget, category, spent, percentage, left }) => {
            if (!category) return null;

            // Define coloring based on threshold utilization
            let progressColor = 'bg-emerald-500';
            let textColor = 'text-emerald-400';
            let bgGlow = 'bg-emerald-500/5';
            let borderTheme = 'border-slate-800';

            if (percentage >= 100) {
              progressColor = 'bg-rose-500';
              textColor = 'text-rose-400';
              bgGlow = 'bg-rose-500/5';
              borderTheme = 'border-rose-950/30';
            } else if (percentage >= 80) {
              progressColor = 'bg-amber-500';
              textColor = 'text-amber-400';
              bgGlow = 'bg-amber-500/5';
              borderTheme = 'border-amber-950/30';
            }

            return (
              <div
                key={budget.categoryId}
                className={`p-4 bg-slate-900 border rounded-2xl ${borderTheme} ${bgGlow} transition-all space-y-3 shadow-md`}
              >
                {/* Header Information */}
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
                      style={{ backgroundColor: category.color }}
                    >
                      <DynamicIcon name={category.icon} size={18} />
                    </div>
                    <div>
                      <span className="text-sm font-bold text-slate-100 block">{category.name}</span>
                      <span className="text-xs text-slate-500 font-sans tracking-wide">Месячный</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onDeleteBudget(budget.categoryId)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition"
                      title="Удалить лимит"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Progress Indicators */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>
                      Потрачено: <strong className="font-mono text-slate-200">{spent.toLocaleString()} {currencySymbol}</strong>
                    </span>
                    <span>
                      Лимит: <strong className="font-mono text-slate-200">{budget.limit.toLocaleString()} {currencySymbol}</strong>
                    </span>
                  </div>

                  {/* HTML5 / CSS styled progress bar */}
                  <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${progressColor}`}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </div>

                  <div className="flex justify-between items-center text-xs pt-1">
                    <span className={`font-semibold ${percentage >= 100 ? 'text-rose-400' : 'text-slate-400'}`}>
                      {percentage >= 100 ? (
                        'Лимит исчерпан!'
                      ) : (
                        `Использовано: ${percentage.toFixed(0)}%`
                      )}
                    </span>

                    <span className="font-sans">
                      {left >= 0 ? (
                        <span>Осталось: <strong className={`font-mono ${textColor}`}>{left.toLocaleString()} {currencySymbol}</strong></span>
                      ) : (
                        <span>Перерасход: <strong className="font-mono text-rose-400">{Math.abs(left).toLocaleString()} {currencySymbol}</strong></span>
                      )}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
