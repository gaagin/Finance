import React, { useState, useMemo } from 'react';
import { Account, Category, Transaction } from '../types';
import { DynamicIcon } from './DynamicIcon';
import { Calendar, TrendingDown, TrendingUp, DollarSign, Wallet2, Award, PieChart, Activity } from 'lucide-react';

interface AnalyticsProps {
  transactions: Transaction[];
  categories: Category[];
  accounts: Account[];
  currencySymbol: string;
}

export const Analytics: React.FC<AnalyticsProps> = ({
  transactions,
  categories,
  accounts,
  currencySymbol
}) => {
  const [activeTab, setActiveTab] = useState<'expenses' | 'structure'>('expenses');
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-05'); // Default May 2026

  // Unique list of months present in transactions
  const monthList = useMemo(() => {
    const months = new Set<string>();
    transactions.forEach(t => {
      if (t.date) {
        months.add(t.date.substring(0, 7));
      }
    });
    // Add current month if empty
    if (months.size === 0) {
      months.add(new Date().toISOString().substring(0, 7));
    }
    return Array.from(months).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  // Filtered transactions for selected month
  const currentMonthTransactions = useMemo(() => {
    return transactions.filter(t => t.date && t.date.substring(0, 7) === selectedMonth);
  }, [transactions, selectedMonth]);

  // Calculations for KPI Cards
  const totalIncome = useMemo(() => {
    return currentMonthTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
  }, [currentMonthTransactions]);

  const totalExpense = useMemo(() => {
    return currentMonthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
  }, [currentMonthTransactions]);

  const netSavings = totalIncome - totalExpense;

  // Breakdown of Expenses by Category
  const expenseByCategory = useMemo(() => {
    const breakdown: { [key: string]: { category: Category; amount: number; percentage: number } } = {};
    let sumExpense = 0;

    currentMonthTransactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        if (!t.categoryId) return;
        const cat = categories.find(c => c.id === t.categoryId);
        if (!cat) return;

        const val = Math.abs(t.amount);
        sumExpense += val;

        if (breakdown[t.categoryId]) {
          breakdown[t.categoryId].amount += val;
        } else {
          breakdown[t.categoryId] = {
            category: cat,
            amount: val,
            percentage: 0
          };
        }
      });

    // Calculate percentages
    const result = Object.values(breakdown).map(item => ({
      ...item,
      percentage: sumExpense > 0 ? (item.amount / sumExpense) * 100 : 0
    }));

    // Sort descending by amount
    return result.sort((a, b) => b.amount - a.amount);
  }, [currentMonthTransactions, categories]);

  // Historical data for trend chart (simulated or parsed daily summary for selected month)
  // Let's divide the month into 4 weeks and show beautiful comparison bars.
  const weeklyTrendResult = useMemo(() => {
    const weeks = [
      { name: 'Неделя 1', income: 0, expense: 0 },
      { name: 'Неделя 2', income: 0, expense: 0 },
      { name: 'Неделя 3', income: 0, expense: 0 },
      { name: 'Неделя 4', income: 0, expense: 0 }
    ];

    currentMonthTransactions.forEach(t => {
      const day = parseInt(t.date.split('-')[2]) || 1;
      let weekIndex = 0;
      if (day <= 7) weekIndex = 0;
      else if (day <= 14) weekIndex = 1;
      else if (day <= 21) weekIndex = 2;
      else weekIndex = 3;

      const amt = Math.abs(t.amount);
      if (t.type === 'income') {
        weeks[weekIndex].income += amt;
      } else if (t.type === 'expense') {
        weeks[weekIndex].expense += amt;
      }
    });

    return weeks;
  }, [currentMonthTransactions]);

  // Max value for scaling visual bars in SVG/HTML chart
  const maxWeeklyValue = useMemo(() => {
    let max = 1000;
    weeklyTrendResult.forEach(w => {
      if (w.income > max) max = w.income;
      if (w.expense > max) max = w.expense;
    });
    return max * 1.1; // adding some headroom
  }, [weeklyTrendResult]);

  // SVG coordinates calculations for donut/pie chart
  // This is extremely safe, lightweight, operates flawlessly on React 19, and is perfectly stylized
  let accumulatedAngle = 0;
  const donutSlices = useMemo(() => {
    return expenseByCategory.map(item => {
      const angle = (item.percentage / 100) * 360;
      const startAngle = accumulatedAngle;
      accumulatedAngle += angle;

      // Cartesian coordinates math for SVG Arc
      const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
        const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
        return {
          x: centerX + radius * Math.cos(angleInRadians),
          y: centerY + radius * Math.sin(angleInRadians)
        };
      };

      const getArcPath = (x: number, y: number, radius: number, startAngle: number, endAngle: number) => {
        const start = polarToCartesian(x, y, radius, endAngle);
        const end = polarToCartesian(x, y, radius, startAngle);
        const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
        return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
      };

      // Donut slice path (inner radius r1, outer radius r2)
      // Since a full 360 circle with arc tool creates anomalies, we guard it
      const safeEndAngle = Math.min(startAngle + angle, startAngle + 359.9);
      const outerArc = getArcPath(100, 100, 80, startAngle, safeEndAngle);
      const innerArc = getArcPath(100, 100, 50, startAngle, safeEndAngle);

      // Simple link lines for rendering donut chunks
      // Return beautiful structured SVG segments or just a clean visual
      return {
        ...item,
        startAngle,
        endAngle: safeEndAngle,
        color: item.category.color
      };
    });
  }, [expenseByCategory]);

  return (
    <div className="space-y-6">
      {/* Month Picker / Selector Header */}
      <div className="flex justify-between items-center bg-slate-800/60 p-4 rounded-2xl border border-slate-700/60">
        <div>
          <span className="text-xs text-slate-400 font-medium">Анализируемый период</span>
          <div className="flex items-center gap-1.5 mt-0.5">
            <Calendar className="text-indigo-400" size={16} />
            <select
              value={selectedMonth}
              onChange={e => setSelectedMonth(e.target.value)}
              className="bg-transparent border-none text-white font-semibold text-sm focus:ring-0 focus:outline-none cursor-pointer"
            >
              {monthList.map(month => {
                const [year, m] = month.split('-');
                const monthNames = [
                  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
                  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
                ];
                const readableName = `${monthNames[parseInt(m) - 1]} ${year}`;
                return (
                  <option key={month} value={month} className="bg-slate-900 text-slate-200">
                    {readableName}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {/* Dynamic Month Summary Score */}
        <div className="text-right">
          <span className="text-xs text-slate-400 block font-medium">Баланс за месяц</span>
          <span className={`text-base font-bold font-mono tracking-tight ${netSavings >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {netSavings >= 0 ? '+' : ''}
            {netSavings.toLocaleString()} {currencySymbol}
          </span>
        </div>
      </div>

      {/* KPI Overviews (Income, Expenses, Savings) */}
      <div className="grid grid-cols-2 gap-4">
        {/* Income Card */}
        <div className="bg-slate-800/40 border border-slate-800 rounded-2xl p-4 flex items-center gap-3">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <TrendingUp size={20} />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-sans">Приход</span>
            <span className="text-lg font-bold font-mono text-emerald-400">
              {totalIncome.toLocaleString()} {currencySymbol}
            </span>
          </div>
        </div>

        {/* Expense Card */}
        <div className="bg-slate-800/40 border border-slate-800 rounded-2xl p-4 flex items-center gap-3">
          <div className="p-3 bg-rose-500/10 text-rose-400 rounded-xl">
            <TrendingDown size={20} />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-sans">Расход</span>
            <span className="text-lg font-bold font-mono text-rose-400">
              {totalExpense.toLocaleString()} {currencySymbol}
            </span>
          </div>
        </div>
      </div>

      {/* View Switch / Tabs */}
      <div className="flex bg-slate-800/40 border border-slate-800/80 p-1 rounded-xl">
        <button
          onClick={() => setActiveTab('expenses')}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition ${
            activeTab === 'expenses'
              ? 'bg-slate-700 text-white shadow'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <PieChart size={14} />
          Структура расходов
        </button>
        <button
          onClick={() => setActiveTab('structure')}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition ${
            activeTab === 'structure'
              ? 'bg-slate-700 text-white shadow'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Activity size={14} />
          Тренд приходов/расходов
        </button>
      </div>

      {/* RENDER ACTIVE ANALYTICS TAB */}
      {activeTab === 'expenses' ? (
        <div className="space-y-5">
          {expenseByCategory.length === 0 ? (
            <div className="bg-slate-800/20 py-12 px-4 text-center rounded-2xl border border-slate-800/50">
              <div className="mx-auto w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center text-slate-500 mb-3">
                <PieChart size={24} />
              </div>
              <p className="text-slate-400 text-sm">В этом месяце еще нет расходов.</p>
              <p className="text-slate-500 text-xs mt-1">Добавьте транзакции, чтобы увидеть структуру расходов!</p>
            </div>
          ) : (
            <>
              {/* Dynamic Polished SVG Donut Chart */}
              <div className="bg-slate-800/30 border border-slate-800 rounded-2xl p-6 flex flex-col items-center relative">
                <div className="w-48 h-48 relative flex items-center justify-center">
                  <svg viewBox="0 0 200 200" className="w-full h-full transform -rotate-90">
                    {/* Background circle */}
                    <circle cx="100" cy="100" r="70" fill="transparent" stroke="#1e293b" strokeWidth="15" />
                    {/* Slices of categories spending */}
                    {donutSlices.map((slice, idx) => {
                      // Total length of circle is 2 * PI * r = 2 * 3.14 * 70 = 439.6
                      const radius = 70;
                      const strokeDasharray = 2 * Math.PI * radius;
                      const strokeDashoffset = strokeDasharray - (strokeDasharray * slice.percentage) / 100;
                      
                      // Calculate accurate cumulative rotating angle
                      let prevPercentageSum = 0;
                      for (let i = 0; i < idx; i++) {
                        prevPercentageSum += expenseByCategory[i].percentage;
                      }
                      const rotateAngle = (prevPercentageSum / 100) * 360;

                      return (
                        <circle
                          key={slice.category.id}
                          cx="100"
                          cy="100"
                          r={radius}
                          fill="none"
                          stroke={slice.color}
                          strokeWidth="15"
                          strokeDasharray={strokeDasharray}
                          strokeDashoffset={strokeDashoffset}
                          transform={`rotate(${rotateAngle} 100 100)`}
                          strokeLinecap="round"
                          className="transition-all duration-300 hover:stroke-[20px] cursor-pointer"
                        />
                      );
                    })}
                  </svg>

                  {/* Text index inside donut */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-xs text-slate-400">Всего расходов</span>
                    <span className="text-lg font-bold font-mono text-white">
                      {totalExpense.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-indigo-400 uppercase tracking-widest font-semibold mt-0.5">
                      {currencySymbol}
                    </span>
                  </div>
                </div>
              </div>

              {/* Categorized spending details table */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-1">Группировка по категориям</h4>
                <div className="bg-slate-800/30 border border-slate-800/60 rounded-2xl divide-y divide-slate-800/55 overflow-hidden">
                  {expenseByCategory.map(item => (
                    <div key={item.category.id} className="flex justify-between items-center p-4 hover:bg-slate-800/20 transition-all">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
                          style={{ backgroundColor: item.category.color }}
                        >
                          <DynamicIcon name={item.category.icon} size={18} />
                        </div>
                        <div>
                          <span className="text-sm font-semibold text-slate-200 block">{item.category.name}</span>
                          <span className="text-xs text-slate-500 mt-0.5 font-sans">
                            {item.percentage.toFixed(1)}% от общих трат
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-sm font-bold font-mono text-rose-400 block">
                          -{item.amount.toLocaleString()} {currencySymbol}
                        </span>
                        {/* Tiny Category Bar limit preview if budget exists */}
                        <div className="w-16 h-1 bg-slate-800 rounded-full mt-1.5 overflow-hidden ml-auto">
                          <div
                            className="h-full rounded-full"
                            style={{
                              backgroundColor: item.category.color,
                              width: `${Math.min(item.percentage, 100)}%`
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      ) : (
        /* TREND CHART: WEEKLY DISPERSION */
        <div className="space-y-4">
          <div className="bg-slate-800/30 border border-slate-800 rounded-2xl p-5">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-6 text-center">
              Распределение приходов и расходов по неделям
            </h4>

            {/* Simulated bar chart built in HTML/Tailwind for native stability */}
            <div className="space-y-5">
              {weeklyTrendResult.map((week, idx) => {
                const incPct = (week.income / maxWeeklyValue) * 100;
                const expPct = (week.expense / maxWeeklyValue) * 100;

                return (
                  <div key={idx} className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold text-slate-300">
                      <span>{week.name}</span>
                      <div className="flex gap-2">
                        <span className="text-emerald-400 font-mono">+{week.income.toLocaleString()} {currencySymbol}</span>
                        <span className="text-slate-400">/</span>
                        <span className="text-rose-400 font-mono">-{week.expense.toLocaleString()} {currencySymbol}</span>
                      </div>
                    </div>

                    {/* Side-by-side or stacked horizontal bar widgets */}
                    <div className="space-y-1 bg-slate-900/40 p-2.5 rounded-xl border border-slate-800/40">
                      {/* Income Bar */}
                      <div className="flex items-center gap-2">
                        <div className="w-10 text-[10px] text-emerald-400 font-bold uppercase tracking-wide">Доход</div>
                        <div className="flex-1 h-3 bg-slate-800 rounded-full overflow-hidden">
                          {week.income > 0 && (
                            <div
                              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                              style={{ width: `${Math.max(incPct, 4)}%` }}
                            />
                          )}
                        </div>
                      </div>

                      {/* Expense Bar */}
                      <div className="flex items-center gap-2">
                        <div className="w-10 text-[10px] text-rose-400 font-bold uppercase tracking-wide">Расход</div>
                        <div className="flex-1 h-3 bg-slate-800 rounded-full overflow-hidden">
                          {week.expense > 0 && (
                            <div
                              className="h-full bg-rose-500 rounded-full transition-all duration-500"
                              style={{ width: `${Math.max(expPct, 4)}%` }}
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-800/20 border border-slate-800/60 rounded-xl p-4 text-xs text-slate-400 flex items-start gap-2.5">
            <span className="p-1.5 bg-indigo-500/10 text-indigo-400 rounded-md mt-0.5">ℹ️</span>
            <div>
              <p className="font-semibold text-slate-300 mb-0.5">Заметки от HomeMoney</p>
              <p>Для поддержания финансового здоровья рекомендуется откладывать не менее 10-15% от доходов в начале месяца на накопительный счет.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
