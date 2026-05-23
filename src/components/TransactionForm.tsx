import React, { useState, useEffect } from 'react';
import { Account, Category, Transaction, TransactionType } from '../types';
import { DynamicIcon } from './DynamicIcon';
import { Plus, Check, ArrowRight, Calendar, MessageSquare, Calculator } from 'lucide-react';

interface TransactionFormProps {
  accounts: Account[];
  categories: Category[];
  onSubmit: (transaction: Omit<Transaction, 'id'> & { id?: string }) => void;
  onClose: () => void;
  editingTransaction?: Transaction | null;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({
  accounts,
  categories,
  onSubmit,
  onClose,
  editingTransaction
}) => {
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState<string>('');
  const [accountId, setAccountId] = useState<string>('');
  const [toAccountId, setToAccountId] = useState<string>('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [date, setDate] = useState<string>('');
  const [comment, setComment] = useState<string>('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Fast options for money entry matching Azerbaijani currency (5, 10, 50, 100)
  const quickAmounts = [5, 10, 50, 100];

  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmount(Math.abs(editingTransaction.amount).toString());
      setAccountId(editingTransaction.accountId);
      setToAccountId(editingTransaction.toAccountId || '');
      setCategoryId(editingTransaction.categoryId || '');
      setDate(editingTransaction.date);
      setComment(editingTransaction.comment);
    } else {
      // Default initial states
      setType('expense');
      setAmount('');
      if (accounts.length > 0) {
        setAccountId(accounts[0].id);
        setToAccountId(accounts[1]?.id || accounts[0].id);
      }
      const relevantCats = categories.filter(c => c.type === 'expense');
      if (relevantCats.length > 0) {
        setCategoryId(relevantCats[0].id);
      }
      setDate(new Date().toISOString().split('T')[0]);
      setComment('');
    }
    setErrors({});
  }, [editingTransaction, accounts, categories]);

  // Adjust categories when switching type
  useEffect(() => {
    if (!editingTransaction) {
      const filtered = categories.filter(c => c.type === type);
      if (filtered.length > 0) {
        setCategoryId(filtered[0].id);
      } else {
        setCategoryId('');
      }
    }
  }, [type, categories, editingTransaction]);

  const handleQuickAdd = (value: number) => {
    const current = parseFloat(amount) || 0;
    setAmount((current + value).toString());
  };

  const validate = () => {
    const tempErrors: { [key: string]: string } = {};
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      tempErrors.amount = 'Введите корректную сумму';
    }
    if (!accountId) {
      tempErrors.accountId = 'Выберите счет';
    }
    if (type === 'transfer' && !toAccountId) {
      tempErrors.toAccountId = 'Выберите счет получателя';
    }
    if (type === 'transfer' && accountId === toAccountId) {
      tempErrors.toAccountId = 'Счет отправителя и получателя должны отличаться';
    }
    if (type !== 'transfer' && !categoryId) {
      tempErrors.categoryId = 'Выберите категорию';
    }
    if (!date) {
      tempErrors.date = 'Укажите дату';
    }
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const parsedAmount = parseFloat(amount);
    const finalAmount = type === 'expense' ? -parsedAmount : parsedAmount;

    onSubmit({
      ...(editingTransaction ? { id: editingTransaction.id } : {}),
      type,
      amount: finalAmount,
      accountId,
      ...(type === 'transfer' ? { toAccountId } : {}),
      ...(type !== 'transfer' ? { categoryId } : {}),
      date,
      comment: comment.trim()
    });
    onClose();
  };

  const filteredCategories = categories.filter(c => c.type === type);

  return (
    <div className="bg-slate-900 border-t border-slate-800 rounded-t-3xl p-6 text-slate-100 max-h-[90vh] overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-semibold text-slate-100 font-sans tracking-tight">
          {editingTransaction ? 'Редактировать' : 'Новая транзакция'}
        </h3>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-200 transition-colors p-1"
          id="btn-close-form"
        >
          <DynamicIcon name="X" size={24} />
        </button>
      </div>

      <form onSubmit={handleFormSubmit} className="space-y-5">
        {/* Transaction Type Tabs */}
        <div className="grid grid-cols-3 gap-1 bg-slate-800 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setType('expense')}
            className={`py-2 text-sm font-medium rounded-lg transition-all ${
              type === 'expense'
                ? 'bg-rose-500 text-white shadow-md shadow-rose-950/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            id="tab-type-expense"
          >
            Расход
          </button>
          <button
            type="button"
            onClick={() => setType('income')}
            className={`py-2 text-sm font-medium rounded-lg transition-all ${
              type === 'income'
                ? 'bg-emerald-500 text-white shadow-md shadow-emerald-950/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            id="tab-type-income"
          >
            Доход
          </button>
          <button
            type="button"
            onClick={() => setType('transfer')}
            className={`py-2 text-sm font-medium rounded-lg transition-all ${
              type === 'transfer'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            id="tab-type-transfer"
          >
            Перевод
          </button>
        </div>

        {/* Amount Input */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wilder mb-2">
            Сумма ({accounts.find(a => a.id === accountId)?.currency || '₼'})
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-slate-500">
              {type === 'expense' ? '−' : type === 'income' ? '+' : '⇄'}
            </span>
            <input
              type="number"
              inputMode="decimal"
              placeholder="0.00"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-slate-800/80 border border-slate-700 rounded-xl text-3xl font-bold font-mono text-white focus:outline-none focus:border-indigo-500 transition-all placeholder:text-slate-600"
              required
              id="input-amount"
            />
          </div>
          {errors.amount && <p className="text-rose-400 text-xs mt-1">{errors.amount}</p>}

          {/* Quick amounts buttons */}
          <div className="flex gap-1.5 mt-2 overflow-x-auto pb-1 scrollbar-none">
            {quickAmounts.map(val => (
              <button
                key={val}
                type="button"
                onClick={() => handleQuickAdd(val)}
                className="flex-shrink-0 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 rounded-lg border border-slate-700 transition"
              >
                +{val.toLocaleString()}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setAmount('')}
              className="flex-shrink-0 px-3 py-1.5 bg-slate-800/40 hover:bg-slate-700 text-xs text-rose-300 rounded-lg border border-rose-900/30 transition ml-auto"
            >
              Сброс
            </button>
          </div>
        </div>

        {/* Source Account Selector */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wilder mb-1.5">
              {type === 'transfer' ? 'Откуда' : type === 'income' ? 'Куда (Зачислить)' : 'Счет списания'}
            </label>
            <select
              value={accountId}
              onChange={e => setAccountId(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 p-3 rounded-xl text-sm focus:outline-none focus:border-indigo-500 text-white transition-colors"
              id="select-account"
            >
              <option value="" disabled>Выберите счет</option>
              {accounts.map(acc => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} ({acc.balance.toLocaleString()} {acc.currency})
                </option>
              ))}
            </select>
            {errors.accountId && <p className="text-rose-400 text-xs mt-1">{errors.accountId}</p>}
          </div>

          {/* Destination Account (Only for transfers) */}
          {type === 'transfer' ? (
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wilder mb-1.5">
                Куда перевод
              </label>
              <select
                value={toAccountId}
                onChange={e => setToAccountId(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 p-3 rounded-xl text-sm focus:outline-none focus:border-indigo-500 text-white transition-colors"
                id="select-to-account"
              >
                <option value="" disabled>Выберите счет</option>
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} ({acc.balance.toLocaleString()} {acc.currency})
                  </option>
                ))}
              </select>
              {errors.toAccountId && <p className="text-rose-400 text-xs mt-1">{errors.toAccountId}</p>}
            </div>
          ) : (
            /* Category Selector (For normal incomes/expenses) */
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wilder mb-1.5">
                Категория
              </label>
              <select
                value={categoryId}
                onChange={e => setCategoryId(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 p-3 rounded-xl text-sm focus:outline-none focus:border-indigo-500 text-white transition-colors"
                id="select-category"
              >
                <option value="" disabled>Выберите категорию</option>
                {filteredCategories.map(cat => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && <p className="text-rose-400 text-xs mt-1">{errors.categoryId}</p>}
            </div>
          )}
        </div>

        {/* Date and Comment */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wilder mb-1.5">
              Дата
            </label>
            <div className="relative">
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 p-3 pl-10 rounded-xl text-sm focus:outline-none focus:border-indigo-500 text-white transition-colors"
                required
                id="input-date"
              />
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            </div>
            {errors.date && <p className="text-rose-400 text-xs mt-1">{errors.date}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wilder mb-1.5">
              Комментарий
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Заметки о платеже..."
                value={comment}
                onChange={e => setComment(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 p-3 pl-10 rounded-xl text-sm focus:outline-none focus:border-indigo-500 text-white transition-colors placeholder:text-slate-500"
                id="input-comment"
              />
              <MessageSquare className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button
          type="submit"
          className={`w-full py-4 text-base font-semibold rounded-xl text-white transition shadow-lg mt-4 flex items-center justify-center gap-2 ${
            type === 'expense'
              ? 'bg-rose-500 hover:bg-rose-600 focus:ring-rose-500/20 shadow-rose-950/20'
              : type === 'income'
                ? 'bg-emerald-500 hover:bg-emerald-600 focus:ring-emerald-500/20 shadow-emerald-950/20'
                : 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-600/20 shadow-indigo-950/20'
          }`}
          id="btn-submit-transaction"
        >
          {editingTransaction ? 'Сохранить изменения' : 'Внести запись'}
          <Check size={20} />
        </button>
      </form>
    </div>
  );
};
