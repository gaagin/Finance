import React, { useState, useEffect } from 'react';
import { Account } from '../types';
import { DynamicIcon } from './DynamicIcon';
import { Check, X } from 'lucide-react';

interface AccountFormProps {
  onSubmit: (account: Omit<Account, 'balance'> & { balance?: number }) => void;
  onClose: () => void;
  editingAccount?: Account | null;
  currencySymbol: string;
}

export const AccountForm: React.FC<AccountFormProps> = ({
  onSubmit,
  onClose,
  editingAccount,
  currencySymbol
}) => {
  const [name, setName] = useState('');
  const [type, setType] = useState<'card' | 'cash' | 'savings' | 'credit' | 'other'>('card');
  const [balance, setBalance] = useState('');
  const [icon, setIcon] = useState('CreditCard');
  const [color, setColor] = useState('blue');

  const colors = [
    { name: 'Синий', value: 'blue' },
    { name: 'Зеленый', value: 'emerald' },
    { name: 'Фиолетовый', value: 'indigo' },
    { name: 'Красный', value: 'rose' },
    { name: 'Желтый', value: 'amber' },
    { name: 'Серый', value: 'slate' }
  ];

  const icons = [
    { name: 'Карта', value: 'CreditCard' },
    { name: 'Кошелек', value: 'Wallet' },
    { name: 'Копилка', value: 'PiggyBank' },
    { name: 'Алерт/Кредитка', value: 'BadgeAlert' },
    { name: 'Монеты', value: 'Coins' },
    { name: 'Купюра', value: 'Banknote' }
  ];

  useEffect(() => {
    if (editingAccount) {
      setName(editingAccount.name);
      setType(editingAccount.type);
      setBalance(editingAccount.balance.toString());
      setIcon(editingAccount.icon);
      setColor(editingAccount.color);
    } else {
      setName('');
      setType('card');
      setBalance('');
      setIcon('CreditCard');
      setColor('blue');
    }
  }, [editingAccount]);

  const handleTypeChange = (newType: typeof type) => {
    setType(newType);
    if (newType === 'card') {
      setIcon('CreditCard');
      setColor('blue');
    } else if (newType === 'cash') {
      setIcon('Wallet');
      setColor('emerald');
    } else if (newType === 'savings') {
      setIcon('PiggyBank');
      setColor('indigo');
    } else if (newType === 'credit') {
      setIcon('BadgeAlert');
      setColor('rose');
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || isNaN(parseFloat(balance))) return;

    onSubmit({
      id: editingAccount ? editingAccount.id : `acc-${Date.now()}`,
      name: name.trim(),
      type,
      initialBalance: parseFloat(balance),
      balance: parseFloat(balance), // Main app will recalculate or replace
      currency: currencySymbol,
      color,
      icon
    });
    onClose();
  };

  return (
    <div className="bg-slate-900 border-t border-slate-800 rounded-t-3xl p-6 text-slate-100 max-h-[90vh] overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-semibold text-slate-100 font-sans tracking-tight">
          {editingAccount ? 'Редактировать счет' : 'Новый кошелек / счет'}
        </h3>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-200 transition-colors p-1"
        >
          <X size={24} />
        </button>
      </div>

      <form onSubmit={handleFormSubmit} className="space-y-5">
        {/* Name input */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wilder mb-2">
            Название счета / карты
          </label>
          <input
            type="text"
            placeholder="Например: PASHA Bank Зарплатная, Наличные манаты"
            value={name}
            onChange={e => setName(e.target.value)}
            className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500 transition-all placeholder:text-slate-600 font-sans font-medium"
            required
          />
        </div>

        {/* Type selector list */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wilder mb-2">
            Тип счета
          </label>
          <div className="grid grid-cols-4 gap-1 p-1 bg-slate-800 border border-slate-700/60 rounded-xl">
            {(['card', 'cash', 'savings', 'credit'] as const).map(t => (
              <button
                key={t}
                type="button"
                onClick={() => handleTypeChange(t)}
                className={`py-2 text-[10px] font-bold rounded-lg uppercase tracking-wider transition ${
                  type === t
                    ? 'bg-slate-700 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t === 'card' ? 'Карта' : t === 'cash' ? 'Кэш' : t === 'savings' ? 'Вклад' : 'Лимит'}
              </button>
            ))}
          </div>
        </div>

        {/* Balance input code */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wilder mb-2">
            {editingAccount ? 'Текущий баланс' : 'Начальный остаток на счете'} ({currencySymbol})
          </label>
          <input
            type="number"
            placeholder="0.00"
            value={balance}
            onChange={e => setBalance(e.target.value)}
            className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-lg font-bold font-mono text-white focus:outline-none focus:border-indigo-500 transition-all"
            required
          />
        </div>

        {/* Colors & Icons picker segment */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wilder mb-2">
              Аватар/Иконка
            </label>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-800/60 border border-slate-700/50 rounded-xl">
              {icons.map(ic => (
                <button
                  key={ic.value}
                  type="button"
                  onClick={() => setIcon(ic.value)}
                  className={`p-2 rounded-lg flex justify-center items-center transition ${
                    icon === ic.value
                      ? 'bg-slate-700 text-white border border-slate-600'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title={ic.name}
                >
                  <DynamicIcon name={ic.value} size={16} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wilder mb-2">
              Цветовая метка
            </label>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-800/60 border border-slate-700/50 rounded-xl">
              {colors.map(col => {
                // Determine CSS background class mapping
                let bgStyle = 'bg-blue-500';
                if (col.value === 'emerald') bgStyle = 'bg-emerald-500';
                else if (col.value === 'indigo') bgStyle = 'bg-indigo-500';
                else if (col.value === 'rose') bgStyle = 'bg-rose-500';
                else if (col.value === 'amber') bgStyle = 'bg-amber-500';
                else if (col.value === 'slate') bgStyle = 'bg-slate-500';

                return (
                  <button
                    key={col.value}
                    type="button"
                    onClick={() => setColor(col.value)}
                    className="p-1 rounded-lg flex justify-center items-center h-[34px]"
                    title={col.name}
                  >
                    <div className={`w-5 h-5 rounded-full ${bgStyle} flex items-center justify-center transition-transform hover:scale-110`}>
                      {color === col.value && <Check size={12} className="text-white" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Action triggers */}
        <button
          type="submit"
          className="w-full py-4 text-sm font-semibold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-500/20 shadow-lg shadow-indigo-950/20 transition flex items-center justify-center gap-1.5"
        >
          {editingAccount ? 'Сохранить изменения' : 'Создать счет'}
          <Check size={18} />
        </button>
      </form>
    </div>
  );
};
export default AccountForm;
