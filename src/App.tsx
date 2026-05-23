import React, { useState, useEffect, useMemo } from 'react';
import { FinanceData, Account, Category, Transaction, Budget, Debt, SavingGoal } from './types';
import { defaultFinanceData } from './data';
import { DynamicIcon } from './components/DynamicIcon';
import { TransactionForm } from './components/TransactionForm';
import { AccountForm } from './components/AccountForm';
import { Analytics } from './components/Analytics';
import { Budgets } from './components/Budgets';
import { DebtsGoals } from './components/DebtsGoals';
import { Settings } from './components/Settings';

import {
  Wallet,
  CreditCard,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  ArrowLeftRight,
  Calendar,
  Filter,
  Search,
  Trash2,
  Edit2,
  Trash,
  Settings as SettingsIcon,
  Sparkles,
  Award,
  BookOpen,
  X,
  Smartphone,
  Maximize2,
  Minimize2,
  PiggyBank,
  Share2,
  DollarSign,
  TrendingUp,
  TrendingDown
} from 'lucide-react';

export default function App() {
  // Database State
  const [financeData, setFinanceData] = useState<FinanceData>(() => {
    const saved = localStorage.getItem('homemoney_data');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        
        // Automatic high-quality migration to Azerbaijani Manat (₼) & USD ($)
        let isUpdated = false;
        
        if (parsed.currencySymbol === '₽' || parsed.currencySymbol === 'RUR') {
          parsed.currencySymbol = '₼';
          isUpdated = true;
        }
        
        if (Array.isArray(parsed.accounts)) {
          parsed.accounts = parsed.accounts.map((acc: any) => {
            if (acc.currency === '₽' || acc.currency === 'руб.') {
              let updatedName = acc.name;
              if (acc.name === 'Наличные' || acc.name === 'Наличные рубли') {
                updatedName = 'Наличные (AZN)';
              } else if (acc.name === 'Карта Мир' || acc.name === 'Дебетовая карта') {
                updatedName = 'Карта PASHA Bank (AZN)';
              } else if (acc.name === 'Накопительный счет') {
                updatedName = 'Карта Kapital Bank (AZN)';
              } else {
                updatedName = acc.name.replace(/₽/g, '₼').replace(/руб/gi, 'манат');
              }
              
              const oldInitial = acc.initialBalance;
              let newInitial = oldInitial;
              
              if (acc.id === 'acc-1') { // cash
                newInitial = 50;
              } else if (acc.id === 'acc-2') { // card 1
                newInitial = 1200;
              } else if (acc.id === 'acc-3') { // card 2
                newInitial = 500;
              } else if (acc.id === 'acc-4' && acc.currency === '₽') {
                newInitial = 2000;
              } else {
                newInitial = Math.round(oldInitial / 50) || oldInitial;
              }
              
              isUpdated = true;
              return {
                ...acc,
                name: updatedName,
                currency: '₼',
                initialBalance: newInitial,
                balance: newInitial
              };
            }
            return acc;
          });
        }
        
        if (Array.isArray(parsed.savingGoals)) {
          parsed.savingGoals = parsed.savingGoals.map((g: any) => {
            if (g.currency === '₽') {
              isUpdated = true;
              let name = g.name;
              let target = g.targetAmount;
              let current = g.currentAmount;
              
              if (g.id === 'goal-1') {
                name = 'Новый iPhone (Baku Electronics)';
                target = 2500;
                current = 1200;
              } else if (g.id === 'goal-2') {
                name = 'Отпуск в Шахдаге';
                target = 800;
                current = 300;
              } else {
                target = Math.round(target / 50);
                current = Math.round(current / 50);
                name = g.name.replace(/₽/g, '₼').replace(/руб/gi, 'манат');
              }
              
              return {
                ...g,
                name,
                currency: '₼',
                targetAmount: target,
                currentAmount: current
              };
            }
            return g;
          });
        }

        if (Array.isArray(parsed.debts)) {
          parsed.debts = parsed.debts.map((d: any) => {
            if (d.amount > 1000) {
              isUpdated = true;
              const newAmount = Math.round(d.amount / 50) || 50;
              const comment = d.comment === 'Вернет после зп' ? 'Вернет за обед' : d.comment === 'Залог за последний месяц квартиры' ? 'Залог за аренду жилья в Баку' : d.comment;
              const person = d.person === 'Антон К.' ? 'Эльдар М.' : d.person === 'Иван Сергеевич (Аренда)' ? 'Арендатор (Залог)' : d.person;
              return {
                ...d,
                person,
                amount: newAmount,
                comment
              };
            }
            return d;
          });
        }
        
        if (Array.isArray(parsed.budgets)) {
          parsed.budgets = parsed.budgets.map((b: any) => {
            if (b.limit > 1000) {
              isUpdated = true;
              let limit = b.limit;
              if (b.categoryId === 'cat-food') limit = 400;
              else if (b.categoryId === 'cat-cafe') limit = 150;
              else if (b.categoryId === 'cat-transport') limit = 80;
              else if (b.categoryId === 'cat-entertainment') limit = 100;
              else limit = Math.round(limit / 50) || 100;
              return { ...b, limit };
            }
            return b;
          });
        }
        
        if (Array.isArray(parsed.transactions)) {
          const hasOldTx = parsed.transactions.some((t: any) => t.amount > 1000 || t.comment.includes('Перекресток') || t.comment.includes('Яндекс'));
          if (hasOldTx) {
            isUpdated = true;
            parsed.transactions = parsed.transactions.map((t: any) => {
              let amount = t.amount;
              let comment = t.comment;
              
              if (t.id === 't-1') { amount = 1800; }
              else if (t.id === 't-2') { amount = 450; comment = 'Дизайн сайта для клиента в Баку'; }
              else if (t.id === 't-3') { amount = 15; comment = 'Начисление процентов по USD вкладу'; }
              else if (t.id === 't-4') { amount = -45; comment = 'Супермаркет Bravo'; }
              else if (t.id === 't-5') { amount = -4.5; comment = 'Кофе в Coffee Moffie Baku'; }
              else if (t.id === 't-6') { amount = -120; comment = 'Купил одежду в Zara (Port Baku Mall)'; }
              else if (t.id === 't-7') { amount = -3.2; comment = 'Поездка на такси Bolt'; }
              else if (t.id === 't-8') { amount = -400; comment = 'Аренда квартиры в Баку за месяц'; }
              else if (t.id === 't-9') { amount = -35; comment = 'Билет в CinemaPlus'; }
              else if (t.id === 't-10') { amount = -12; comment = 'Фрукты на Яшил Базаре'; }
              else if (t.id === 't-11') { amount = -15; comment = 'Мобильный тариф Azercell'; }
              else if (t.id === 't-12') { amount = -22; comment = 'Аптека Zeferan'; }
              else if (t.id === 't-13') { amount = 400; comment = 'Перевод в USD копилку'; }
              else if (t.id === 't-14') { amount = 100; comment = 'Снятие манатов в банкомате'; }
              else {
                amount = Math.round(amount * 100 / 50) / 100;
              }
              
              return { ...t, amount, comment };
            });
          }
        }
        
        if (isUpdated) {
          localStorage.setItem('homemoney_data', JSON.stringify(parsed));
        }
        
        return parsed;
      } catch (e) {
        console.error('Failed parsing core local database', e);
      }
    }
    return defaultFinanceData;
  });

  // Save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem('homemoney_data', JSON.stringify(financeData));
  }, [financeData]);

  // View States
  const [activeTab, setActiveTab] = useState<'home' | 'analytics' | 'budgets' | 'debts' | 'settings'>('home');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedAccountFilter, setSelectedAccountFilter] = useState<string | null>(null);
  const [transactionSearchQuery, setTransactionSearchQuery] = useState('');
  
  // Overlay Sheet States
  const [showTransactionSheet, setShowTransactionSheet] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [showAccountSheet, setShowAccountSheet] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);

  // Time simulated logic
  const [currentTime, setCurrentTime] = useState('18:15');
  useEffect(() => {
    const d = new Date();
    const min = d.getMinutes().toString().padStart(2, '0');
    const hr = d.getHours().toString().padStart(2, '0');
    setCurrentTime(`${hr}:${min}`);
  }, []);

  // MATHEMATICAL LEDGER LED DYNAMIC BALANCES ENGINE
  const computedAccounts = useMemo(() => {
    return financeData.accounts.map(acc => {
      let currentBal = acc.initialBalance;

      financeData.transactions.forEach(t => {
        const amt = Math.abs(t.amount);
        
        if (t.accountId === acc.id) {
          if (t.type === 'expense') {
            currentBal -= amt;
          } else if (t.type === 'income') {
            currentBal += amt;
          } else if (t.type === 'transfer') {
            currentBal -= amt;
          }
        }

        if (t.type === 'transfer' && t.toAccountId === acc.id) {
          currentBal += amt;
        }
      });

      return {
        ...acc,
        balance: currentBal
      };
    });
  }, [financeData.accounts, financeData.transactions]);

  const totalBalance = useMemo(() => {
    return computedAccounts.reduce((sum, acc) => sum + acc.balance, 0);
  }, [computedAccounts]);

  const currentMonthString = new Date().toISOString().substring(0, 7);
  
  const currentMonthStats = useMemo(() => {
    let monthlyIncome = 0;
    let monthlyExpense = 0;

    financeData.transactions.forEach(t => {
      if (t.date.substring(0, 7) !== currentMonthString) return;
      const val = Math.abs(t.amount);
      if (t.type === 'income') {
        monthlyIncome += val;
      } else if (t.type === 'expense') {
        monthlyExpense += val;
      }
    });

    return {
      income: monthlyIncome,
      expense: monthlyExpense
    };
  }, [financeData.transactions, currentMonthString]);

  const filteredTransactions = useMemo(() => {
    let result = [...financeData.transactions];

    if (selectedAccountFilter) {
      result = result.filter(
        t => t.accountId === selectedAccountFilter || t.toAccountId === selectedAccountFilter
      );
    }

    if (transactionSearchQuery.trim()) {
      const q = transactionSearchQuery.toLowerCase();
      result = result.filter(t => {
        const commentMatch = t.comment.toLowerCase().includes(q);
        const catName = financeData.categories.find(c => c.id === t.categoryId)?.name || '';
        const catMatch = catName.toLowerCase().includes(q);
        return commentMatch || catMatch;
      });
    }

    return result.sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  }, [financeData.transactions, selectedAccountFilter, transactionSearchQuery, financeData.categories]);

  // Action methods: TRANSACTIONS
  const handleAddEditTransaction = (formData: Omit<Transaction, 'id'> & { id?: string }) => {
    if (formData.id) {
      setFinanceData(prev => ({
        ...prev,
        transactions: prev.transactions.map(t => (t.id === formData.id ? { ...t, ...formData } : t))
      }));
    } else {
      const newTx: Transaction = {
        ...formData,
        id: `t-${Date.now()}`
      };
      setFinanceData(prev => ({
        ...prev,
        transactions: [newTx, ...prev.transactions]
      }));
    }
  };

  const handleDeleteTransaction = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Вы действительно хотите удалить эту запись?')) {
      setFinanceData(prev => ({
        ...prev,
        transactions: prev.transactions.filter(t => t.id !== id)
      }));
    }
  };

  // Action methods: ACCOUNTS
  const handleAddEditAccount = (formData: Omit<Account, 'balance'> & { balance?: number }) => {
    const existing = financeData.accounts.some(a => a.id === formData.id);
    if (existing) {
      setFinanceData(prev => ({
        ...prev,
        accounts: prev.accounts.map(a => (a.id === formData.id ? { ...a, ...formData } : a))
      }));
    } else {
      setFinanceData(prev => ({
        ...prev,
        accounts: [...prev.accounts, formData as Account]
      }));
    }
  };

  const handleDeleteAccount = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const hasTransactions = financeData.transactions.some(t => t.accountId === id || t.toAccountId === id);
    if (hasTransactions) {
      alert('Невозможно удалить счет, содержащий активные транзакции. Сначала очистите связанные операции.');
      return;
    }

    if (window.confirm('Удалить этот счет?')) {
      setFinanceData(prev => ({
        ...prev,
        accounts: prev.accounts.filter(a => a.id !== id)
      }));
      if (selectedAccountFilter === id) setSelectedAccountFilter(null);
    }
  };

  // Action methods: BUDGET LIMITS
  const handleAddBudget = (budget: Budget) => {
    setFinanceData(prev => ({
      ...prev,
      budgets: [...prev.budgets.filter(b => b.categoryId !== budget.categoryId), budget]
    }));
  };

  const handleDeleteBudget = (categoryId: string) => {
    setFinanceData(prev => ({
      ...prev,
      budgets: prev.budgets.filter(b => b.categoryId !== categoryId)
    }));
  };

  // Action methods: DEBTS
  const handleAddDebt = (debtData: Omit<Debt, 'id'>) => {
    const id = `debt-${Date.now()}`;
    const newDebt: Debt = {
      ...debtData,
      id
    };
    setFinanceData(prev => ({
      ...prev,
      debts: [newDebt, ...prev.debts]
    }));
  };

  const handleToggleDebtPaid = (id: string) => {
    setFinanceData(prev => ({
      ...prev,
      debts: prev.debts.map(d => (d.id === id ? { ...d, isPaid: !d.isPaid } : d))
    }));
  };

  const handleDeleteDebt = (id: string) => {
    setFinanceData(prev => ({
      ...prev,
      debts: prev.debts.filter(d => d.id !== id)
    }));
  };

  // Action methods: GOALS
  const handleAddGoal = (goalData: Omit<SavingGoal, 'id'>) => {
    const id = `goal-${Date.now()}`;
    const newGoal: SavingGoal = {
      ...goalData,
      id
    };
    setFinanceData(prev => ({
      ...prev,
      savingGoals: [...prev.savingGoals, newGoal]
    }));
  };

  const handleUpdateGoalAmount = (id: string, newAmount: number) => {
    setFinanceData(prev => ({
      ...prev,
      savingGoals: prev.savingGoals.map(g => (g.id === id ? { ...g, currentAmount: newAmount } : g))
    }));
  };

  const handleDeleteGoal = (id: string) => {
    setFinanceData(prev => ({
      ...prev,
      savingGoals: prev.savingGoals.filter(g => g.id !== id)
    }));
  };

  // Action methods: SYSTEM PARAMETERS
  const handleResetToDefault = () => {
    if (window.confirm('Сбросить все данные к значениям по умолчанию? Все текущие записи будут утеряны.')) {
      setFinanceData(defaultFinanceData);
    }
  };

  const handleClearAllData = () => {
    if (window.confirm('Вы действительно хотите удалить все записи?')) {
      setFinanceData({
        accounts: [],
        categories: defaultFinanceData.categories,
        transactions: [],
        budgets: [],
        debts: [],
        savingGoals: [],
        currencySymbol: '₼'
      });
    }
  };

  const handleImportBackup = (backup: FinanceData) => {
    setFinanceData(backup);
  };

  const handleUpdateCurrencySymbol = (symbol: string) => {
    setFinanceData(prev => ({
      ...prev,
      currencySymbol: symbol
    }));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-0 md:p-6 font-sans antialiased overflow-x-hidden">
      
      {/* Visual background atmospheric blobs */}
      <div className="fixed w-[300px] h-[300px] rounded-full bg-indigo-500/5 blur-3xl top-10 left-10 pointer-events-none" />
      <div className="fixed w-[350px] h-[350px] rounded-full bg-emerald-500/5 blur-3xl bottom-10 right-10 pointer-events-none" />

      {/* Screen Width Controller panel (For awesome desktop exploration) */}
      <div className="hidden md:flex items-center gap-3 mb-4 px-4 py-2 bg-slate-900/60 border border-slate-800/80 rounded-2xl text-xs font-semibold backdrop-blur-md z-10 shadow-lg">
        <Smartphone size={15} className="text-slate-400" />
        <span className="text-slate-300">Режим просмотра:</span>
        <button
          onClick={() => setIsFullscreen(false)}
          className={`px-3 py-1 rounded-lg transition ${
            !isFullscreen ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Смартфон
        </button>
        <button
          onClick={() => setIsFullscreen(true)}
          className={`px-3 py-1 rounded-lg transition ${
            isFullscreen ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Широкий экран (Full width)
        </button>
      </div>

      {/* RENDER SMARTPHONE CONTAINER OR FULLWIDTH */}
      <div
        className={`w-full transition-all duration-300 ${
          isFullscreen
            ? 'max-w-7xl min-h-[92vh] rounded-3xl border border-slate-800/80 shadow-2xl overflow-hidden flex flex-col bg-slate-900/30 backdrop-blur-xl'
            : 'max-w-md w-full min-h-screen md:min-h-[850px] md:max-h-[900px] rounded-none md:rounded-[40px] border-0 md:border-8 md:border-slate-800 shadow-2xl relative overflow-hidden flex flex-col bg-slate-900/90'
        }`}
      >
        
        {/* iOS / Smartphone Native simulated header info bar */}
        {!isFullscreen && (
          <div className="h-11 px-6 bg-slate-900 text-slate-400 flex justify-between items-center text-xs font-semibold select-none border-b border-slate-850/60 flex-shrink-0">
            <span>{currentTime}</span>
            {/* Speaker capsule notch */}
            <div className="w-24 h-5 bg-slate-950 border border-slate-850 rounded-b-2xl mx-auto absolute left-1/2 -translate-x-1/2 top-0 flex items-center justify-center gap-1.5">
              <div className="w-10 h-1 bg-slate-800 rounded-full" />
              <div className="w-2 h-2 bg-slate-900 rounded-full" />
            </div>
            <div className="flex items-center gap-1.5">
              <DynamicIcon name="Wifi" size={12} className="text-slate-400" />
              <div className="w-5 h-2.5 border border-slate-400 rounded-sm p-[1px] flex items-center">
                <div className="h-full w-4 bg-emerald-400 rounded-xs" />
              </div>
            </div>
          </div>
        )}

        {/* Application Frame Core */}
        <div className="flex-1 flex flex-col overflow-y-auto overflow-x-hidden p-6 pb-28">
          
          {/* APP TITLE LOGO GROUPING */}
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-indigo-600 rounded-xl shadow-md shadow-indigo-950/20 text-white">
                <Wallet size={20} />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white tracking-tight font-sans">Личные Финансы</h1>
                <span className="text-[10px] text-indigo-400 uppercase tracking-widest font-bold">по HomeMoney</span>
              </div>
            </div>

            {/* Float user avatar badge */}
            <div className="p-1 px-3 bg-slate-800 text-slate-300 font-semibold text-xs border border-slate-700/60 rounded-full flex items-center gap-1.5 shadow-sm">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Offline</span>
            </div>
          </div>

          {/* MAIN PAGE CONTAINER WITH DYNAMIC TABS VIEW ROUTING */}
          {activeTab === 'home' && (
            <div className="space-y-6">
              
              {/* Core Ledger balance metric sheet (HomeMoney Spirit) */}
              <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800/80 rounded-3xl p-6 relative overflow-hidden shadow-xl">
                {/* Visual grid decor lines */}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(99,102,241,0.06),transparent)]" />
                
                <span className="text-xs text-slate-400 font-sans">Суммарный капитал</span>
                <div className="text-3xl font-bold font-mono text-white mt-1 tracking-tight">
                  {totalBalance.toLocaleString()} <span className="text-indigo-400 text-2xl">{financeData.currencySymbol}</span>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-6 pt-5 border-t border-slate-800/70">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
                      <ArrowDownLeft size={16} />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-sans">Доход май</span>
                      <span className="text-sm font-bold font-mono text-emerald-400 block mt-0.5">
                        +{currentMonthStats.income.toLocaleString()} {financeData.currencySymbol}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-rose-500/10 text-rose-400 rounded-lg">
                      <ArrowUpRight size={16} />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-sans">Расход май</span>
                      <span className="text-sm font-bold font-mono text-rose-400 block mt-0.5">
                        -{currentMonthStats.expense.toLocaleString()} {financeData.currencySymbol}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Accounts Carousel / Horizontal Segment */}
              <div className="space-y-3">
                <div className="flex justify-between items-center px-1">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Мои Счета и Карты</h3>
                  <button
                    onClick={() => { setEditingAccount(null); setShowAccountSheet(true); }}
                    className="p-1 text-indigo-400 hover:text-indigo-300 font-semibold text-xs flex items-center gap-1 transition"
                  >
                    <Plus size={14} /> Новый счет
                  </button>
                </div>

                {computedAccounts.length === 0 ? (
                  <div className="p-4 bg-slate-800/20 rounded-xl text-center border border-slate-800/40 text-xs text-slate-500">
                    Нет зарегистрированных счетов. Добавьте карту или кошелек!
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {computedAccounts.map(acc => {
                      const isSelected = selectedAccountFilter === acc.id;
                      
                      let textCol = 'text-blue-400';
                      let bgTheme = 'bg-blue-500/10 border-blue-900/15';
                      if (acc.color === 'emerald') { textCol = 'text-emerald-400'; bgTheme = 'bg-emerald-500/10 border-emerald-900/15'; }
                      else if (acc.color === 'indigo') { textCol = 'text-indigo-400'; bgTheme = 'bg-indigo-500/10 border-indigo-900/15'; }
                      else if (acc.color === 'rose') { textCol = 'text-rose-400'; bgTheme = 'bg-rose-500/10 border-rose-900/15'; }
                      else if (acc.color === 'amber') { textCol = 'text-amber-400'; bgTheme = 'bg-amber-500/10 border-amber-900/15'; }
                      else if (acc.color === 'slate') { textCol = 'text-slate-400'; bgTheme = 'bg-slate-800/40 border-slate-800'; }

                      return (
                        <div
                          key={acc.id}
                          onClick={() => setSelectedAccountFilter(prev => prev === acc.id ? null : acc.id)}
                          className={`p-3 rounded-2xl border text-left cursor-pointer transition select-none flex flex-col justify-between h-24 ${bgTheme} ${
                            isSelected ? 'ring-2 ring-indigo-500 shadow-lg' : 'hover:scale-[1.01]'
                          }`}
                        >
                          <div className="flex justify-between items-start">
                            <div className={`p-1.5 bg-slate-900/40 rounded-lg ${textCol}`}>
                              <DynamicIcon name={acc.icon} size={14} />
                            </div>

                            <div className="flex gap-1.5 opacity-0 hover:opacity-100 transition-opacity">
                              <button
                                onClick={(e) => { e.stopPropagation(); setEditingAccount(acc); setShowAccountSheet(true); }}
                                className="p-1 hover:text-white text-slate-500 transition"
                                title="Редактировать"
                              >
                                <Edit2 size={11} />
                              </button>
                              <button
                                onClick={(e) => handleDeleteAccount(acc.id, e)}
                                className="p-1 hover:text-rose-400 text-slate-500 transition"
                                title="Удалить"
                              >
                                <Trash size={11} />
                              </button>
                            </div>
                          </div>

                          <div className="mt-1">
                            <span className="text-xs font-semibold text-slate-300 block truncate leading-none">{acc.name}</span>
                            <span className="text-sm font-bold font-mono tracking-tight text-white block mt-1">
                              {acc.balance.toLocaleString()} {acc.currency}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Transactions Log Feed Segment */}
              <div className="space-y-3">
                <div className="flex justify-between items-center px-1">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">История Операций</h3>
                  {selectedAccountFilter && (
                    <button
                      onClick={() => setSelectedAccountFilter(null)}
                      className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
                    >
                      Сбросить фильтр счетов
                    </button>
                  )}
                </div>

                {/* Search Bar filter */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                  <input
                    type="text"
                    placeholder="Поиск по комментариям или категориям..."
                    value={transactionSearchQuery}
                    onChange={e => setTransactionSearchQuery(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 p-2.5 pl-9 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500 placeholder:text-slate-600 transition"
                  />
                  {transactionSearchQuery && (
                    <button
                      onClick={() => setTransactionSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>

                {/* Log List */}
                {filteredTransactions.length === 0 ? (
                  <div className="bg-slate-800/10 py-12 text-center rounded-2xl border border-slate-850">
                    <Calendar className="text-slate-700 mx-auto mb-2" size={24} />
                    <p className="text-slate-500 text-xs">Транзакций не обнаружено</p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                    {filteredTransactions.map(t => {
                      // Lookup assets
                      const sourceAcc = computedAccounts.find(a => a.id === t.accountId);
                      const toAcc = t.toAccountId ? computedAccounts.find(a => a.id === t.toAccountId) : null;
                      const category = t.type !== 'transfer' ? financeData.categories.find(c => c.id === t.categoryId) : null;

                      return (
                        <div
                          key={t.id}
                          onClick={() => { setEditingTransaction(t); setShowTransactionSheet(true); }}
                          className="bg-slate-900 border border-slate-850/80 hover:bg-slate-850/40 p-3 rounded-2xl flex justify-between items-center cursor-pointer transition"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className="w-9 h-9 rounded-xl flex items-center justify-center text-white"
                              style={{
                                backgroundColor: t.type === 'transfer' ? '#4f46e5' : category?.color || '#475569'
                              }}
                            >
                              <DynamicIcon
                                name={
                                  t.type === 'transfer'
                                    ? 'ArrowLeftRight'
                                    : category?.icon || 'CircleHelp'
                                }
                                size={15}
                              />
                            </div>

                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-bold text-slate-100">
                                  {t.type === 'transfer' ? 'Перевод' : category?.name || 'Без категории'}
                                </span>
                                <span className="text-[10px] text-slate-500 font-mono">({t.date})</span>
                              </div>
                              
                              <p className="text-[10px] text-slate-500 mt-0.5 max-w-[180px] truncate">
                                {t.comment || 'Записей нет'}{' '}
                                <span className="text-[9px] text-indigo-400 font-bold ml-1 uppercase">
                                  {t.type === 'transfer'
                                    ? `${sourceAcc?.name} → ${toAcc?.name}`
                                    : `${sourceAcc?.name}`}
                                </span>
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span
                              className={`text-xs font-bold font-mono tracking-tight ${
                                t.type === 'income'
                                  ? 'text-emerald-400'
                                  : t.type === 'expense'
                                    ? 'text-rose-400'
                                    : 'text-indigo-400'
                              }`}
                            >
                              {t.type === 'income' ? '+' : t.type === 'expense' ? '' : '⇄ '}
                              {t.amount.toLocaleString()} {sourceAcc?.currency || '₼'}
                            </span>

                            <button
                              onClick={(e) => handleDeleteTransaction(t.id, e)}
                              className="p-1 hover:text-rose-400 text-slate-600 transition"
                              title="Удалить транзакцию"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <Analytics
              transactions={financeData.transactions}
              categories={financeData.categories}
              accounts={computedAccounts}
              currencySymbol={financeData.currencySymbol}
            />
          )}

          {activeTab === 'budgets' && (
            <Budgets
              budgets={financeData.budgets}
              categories={financeData.categories}
              transactions={financeData.transactions}
              onAddBudget={handleAddBudget}
              onDeleteBudget={handleDeleteBudget}
              currencySymbol={financeData.currencySymbol}
            />
          )}

          {activeTab === 'debts' && (
            <DebtsGoals
              debts={financeData.debts}
              savingGoals={financeData.savingGoals}
              onAddDebt={handleAddDebt}
              onToggleDebtPaid={handleToggleDebtPaid}
              onDeleteDebt={handleDeleteDebt}
              onAddGoal={handleAddGoal}
              onUpdateGoalAmount={handleUpdateGoalAmount}
              onDeleteGoal={handleDeleteGoal}
              currencySymbol={financeData.currencySymbol}
            />
          )}

          {activeTab === 'settings' && (
            <Settings
              financeData={financeData}
              onResetData={handleResetToDefault}
              onClearAllData={handleClearAllData}
              onImportData={handleImportBackup}
              onUpdateCurrency={handleUpdateCurrencySymbol}
            />
          )}

        </div>

        {/* BOTTOM SHEETS FOR MODALS CONFIG (Overlay) */}
        {showTransactionSheet && (
          <div className="absolute inset-0 z-50 flex flex-col justify-end bg-black/60 backdrop-blur-xs">
            <TransactionForm
              accounts={computedAccounts}
              categories={financeData.categories}
              onSubmit={handleAddEditTransaction}
              onClose={() => { setShowTransactionSheet(false); setEditingTransaction(null); }}
              editingTransaction={editingTransaction}
            />
          </div>
        )}

        {showAccountSheet && (
          <div className="absolute inset-0 z-50 flex flex-col justify-end bg-black/60 backdrop-blur-xs">
            <AccountForm
              onSubmit={handleAddEditAccount}
              onClose={() => { setShowAccountSheet(false); setEditingAccount(null); }}
              editingAccount={editingAccount}
              currencySymbol={financeData.currencySymbol}
            />
          </div>
        )}

        {/* Floating Quick Action Trigger Button for adding transactions (Only on Home/Analytics screen) */}
        {(activeTab === 'home' || activeTab === 'analytics') && !showTransactionSheet && !showAccountSheet && (
          <div className="absolute bottom-20 right-6 z-40">
            <button
              onClick={() => { setEditingTransaction(null); setShowTransactionSheet(true); }}
              className="w-14 h-14 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full flex items-center justify-center shadow-xl shadow-indigo-950/40 hover:scale-105 transition active:scale-95"
              id="fab-add-transaction"
            >
              <Plus size={28} />
            </button>
          </div>
        )}

        {/* Dynamic Navigation Bar (Tab Bar) */}
        <div className="absolute bottom-0 inset-x-0 bg-slate-900 border-t border-slate-800/80 h-[72px] flex justify-around items-center px-4 z-40 flex-shrink-0">
          
          <button
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-1 transition ${
              activeTab === 'home' ? 'text-indigo-400 font-semibold' : 'text-slate-500 hover:text-slate-300'
            }`}
            id="nav-tab-home"
          >
            <DynamicIcon name="Wallet" size={20} />
            <span className="text-[10px]">Кошелек</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex flex-col items-center gap-1 transition ${
              activeTab === 'analytics' ? 'text-indigo-400 font-semibold' : 'text-slate-500 hover:text-slate-300'
            }`}
            id="nav-tab-analytics"
          >
            <DynamicIcon name="TrendingUp" size={20} />
            <span className="text-[10px]">Графики</span>
          </button>

          <button
            onClick={() => setActiveTab('budgets')}
            className={`flex flex-col items-center gap-1 transition ${
              activeTab === 'budgets' ? 'text-indigo-400 font-semibold' : 'text-slate-500 hover:text-slate-300'
            }`}
            id="nav-tab-budgets"
          >
            <DynamicIcon name="Award" size={20} />
            <span className="text-[10px]">Месячный лимит</span>
          </button>

          <button
            onClick={() => setActiveTab('debts')}
            className={`flex flex-col items-center gap-1 transition ${
              activeTab === 'debts' ? 'text-indigo-400 font-semibold' : 'text-slate-500 hover:text-slate-300'
            }`}
            id="nav-tab-debts"
          >
            <DynamicIcon name="PiggyBank" size={20} />
            <span className="text-[10px]">Цели & долг</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex flex-col items-center gap-1 transition ${
              activeTab === 'settings' ? 'text-indigo-400 font-semibold' : 'text-slate-500 hover:text-slate-300'
            }`}
            id="nav-tab-settings"
          >
            <DynamicIcon name="Settings" size={20} />
            <span className="text-[10px]">Система</span>
          </button>

        </div>

      </div>
    </div>
  );
}
