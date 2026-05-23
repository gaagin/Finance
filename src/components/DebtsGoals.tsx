import React, { useState } from 'react';
import { Debt, SavingGoal } from '../types';
import { DynamicIcon } from './DynamicIcon';
import { Plus, Trash2, CheckCircle2, Circle, AlertCircle, TrendingUp, PiggyBank, Calendar, Coins, UserCircle } from 'lucide-react';

interface DebtsGoalsProps {
  debts: Debt[];
  savingGoals: SavingGoal[];
  onAddDebt: (debt: Omit<Debt, 'id'>) => void;
  onToggleDebtPaid: (id: string) => void;
  onDeleteDebt: (id: string) => void;
  onAddGoal: (goal: Omit<SavingGoal, 'id'>) => void;
  onUpdateGoalAmount: (id: string, newAmount: number) => void;
  onDeleteGoal: (id: string) => void;
  currencySymbol: string;
}

export const DebtsGoals: React.FC<DebtsGoalsProps> = ({
  debts,
  savingGoals,
  onAddDebt,
  onToggleDebtPaid,
  onDeleteDebt,
  onAddGoal,
  onUpdateGoalAmount,
  onDeleteGoal,
  currencySymbol
}) => {
  const [subTab, setSubTab] = useState<'goals' | 'debts'>('goals');
  
  // Goal creation states
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalCurrent, setGoalCurrent] = useState('');
  const [goalDeadline, setGoalDeadline] = useState('');
  const [goalIcon, setGoalIcon] = useState('PiggyBank');

  // Debt creation states
  const [showDebtForm, setShowDebtForm] = useState(false);
  const [debtPerson, setDebtPerson] = useState('');
  const [debtAmount, setDebtAmount] = useState('');
  const [debtType, setDebtType] = useState<'owe_me' | 'i_owe'>('owe_me');
  const [debtDueDate, setDebtDueDate] = useState('');
  const [debtComment, setDebtComment] = useState('');

  // Target goals update dialog info
  const [updatingGoalId, setUpdatingGoalId] = useState<string | null>(null);
  const [addFundsValue, setAddFundsValue] = useState('');

  // Settle Debt helper
  const handleCreateDebt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!debtPerson || !debtAmount || isNaN(parseFloat(debtAmount))) return;

    onAddDebt({
      person: debtPerson,
      amount: parseFloat(debtAmount),
      type: debtType,
      dueDate: debtDueDate || undefined,
      comment: debtComment || undefined,
      isPaid: false
    });

    setDebtPerson('');
    setDebtAmount('');
    setDebtDueDate('');
    setDebtComment('');
    setShowDebtForm(false);
  };

  // Settle Goal helper
  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalName || !goalTarget || isNaN(parseFloat(goalTarget))) return;

    onAddGoal({
      name: goalName,
      targetAmount: parseFloat(goalTarget),
      currentAmount: parseFloat(goalCurrent) || 0,
      currency: currencySymbol,
      deadline: goalDeadline || undefined,
      icon: goalIcon
    });

    setGoalName('');
    setGoalTarget('');
    setGoalCurrent('');
    setGoalDeadline('');
    setGoalIcon('PiggyBank');
    setShowGoalForm(false);
  };

  const handleApplyFunds = (e: React.FormEvent) => {
    e.preventDefault();
    if (!updatingGoalId || !addFundsValue || isNaN(parseFloat(addFundsValue))) return;

    const goal = savingGoals.find(g => g.id === updatingGoalId);
    if (goal) {
      const sum = parseFloat(addFundsValue);
      onUpdateGoalAmount(updatingGoalId, goal.currentAmount + sum);
    }

    setAddFundsValue('');
    setUpdatingGoalId(null);
  };

  return (
    <div className="space-y-6">
      {/* Sub tabs configuration */}
      <div className="grid grid-cols-2 gap-1 bg-slate-800/40 border border-slate-800 p-1 rounded-xl">
        <button
          onClick={() => { setSubTab('goals'); setShowGoalForm(false); setShowDebtForm(false); }}
          className={`py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition ${
            subTab === 'goals' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <PiggyBank size={14} />
          Цели накоплений
        </button>
        <button
          onClick={() => { setSubTab('debts'); setShowGoalForm(false); setShowDebtForm(false); }}
          className={`py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition ${
            subTab === 'debts' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Coins size={14} />
          Долги и займы
        </button>
      </div>

      {/* RENDER GOALS OPTION */}
      {subTab === 'goals' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center px-1">
            <div>
              <h3 className="text-sm font-bold text-slate-200">Финансовые цели</h3>
              <p className="text-xs text-slate-500">Откладывайте на мечту и отслеживайте прогресс</p>
            </div>
            {!showGoalForm && (
              <button
                onClick={() => setShowGoalForm(true)}
                className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 font-semibold px-2.5 py-1.5 text-xs text-white rounded-lg transition"
              >
                <Plus size={14} />
                Создать цель
              </button>
            )}
          </div>

          {/* Goal Creation Form */}
          {showGoalForm && (
            <div className="bg-slate-800 border border-slate-700 rounded-2xl p-4 space-y-4">
              <div className="flex justify-between items-center pb-1.5 border-b border-slate-700/60">
                <h4 className="text-xs font-bold text-slate-200">Новая цель</h4>
                <button onClick={() => setShowGoalForm(false)} className="text-slate-400 hover:text-slate-200 text-xs">
                  Отмена
                </button>
              </div>

              <form onSubmit={handleCreateGoal} className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">Название цели</label>
                  <input
                    type="text"
                    placeholder="Например: Плейстейшн 5, Путешествие"
                    value={goalName}
                    onChange={e => setGoalName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 p-2 text-xs rounded-xl text-white focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">Сумма цели ({currencySymbol})</label>
                  <input
                    type="number"
                    placeholder="2000"
                    value={goalTarget}
                    onChange={e => setGoalTarget(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 p-2 text-xs rounded-xl text-white focus:outline-none"
                    required
                    min={1}
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">Уже накоплено</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={goalCurrent}
                    onChange={e => setGoalCurrent(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 p-2 text-xs rounded-xl text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">Срок выполнения</label>
                  <input
                    type="date"
                    value={goalDeadline}
                    onChange={e => setGoalDeadline(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 p-2 text-xs rounded-xl text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1 font-sans">Иконка цели</label>
                  <select
                    value={goalIcon}
                    onChange={e => setGoalIcon(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 p-2 text-xs rounded-xl text-white focus:outline-none"
                  >
                    <option value="PiggyBank">Свинья-копилка</option>
                    <option value="Laptop">Ноутбук</option>
                    <option value="Palmtree">Отпуск</option>
                    <option value="Car">Машина</option>
                    <option value="Home">Квартира</option>
                    <option value="Sparkles">Другое</option>
                  </select>
                </div>

                <div className="col-span-2 pt-2">
                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl text-xs transition"
                  >
                    Активировать цель
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Savings goals list */}
          {savingGoals.length === 0 ? (
            <div className="bg-slate-800/20 rounded-2xl p-8 border border-slate-800 text-center">
              <PiggyBank className="text-slate-600 mx-auto mb-2" size={32} />
              <p className="text-xs text-slate-400">Нет активных целей накоплений</p>
            </div>
          ) : (
            <div className="space-y-4">
              {savingGoals.map(goal => {
                const percentage = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
                const isCompleted = percentage >= 100;

                return (
                  <div key={goal.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3 relative overflow-hidden">
                    {/* Progress Background Flash for completed */}
                    {isCompleted && (
                      <div className="absolute top-0 right-0 bg-emerald-500/10 text-emerald-400 text-[9px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
                        Выполнено! 🎉
                      </div>
                    )}

                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <div className={`p-2.5 rounded-xl ${isCompleted ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-300'}`}>
                          <DynamicIcon name={goal.icon} size={20} />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-200">{goal.name}</h4>
                          {goal.deadline && (
                            <span className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                              <Calendar size={10} /> Срок: {goal.deadline}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => onDeleteGoal(goal.id)}
                        className="p-1 hover:bg-slate-800 rounded text-slate-600 hover:text-rose-400 transition"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>

                    {/* Goal Progress bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-slate-400">
                        <span>Накоплено: <strong className="font-mono text-slate-200">{goal.currentAmount.toLocaleString()} {goal.currency}</strong></span>
                        <span>Цель: <strong className="font-mono text-slate-200">{goal.targetAmount.toLocaleString()} {goal.currency}</strong></span>
                      </div>
                      
                      <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${isCompleted ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>

                      <div className="flex justify-between text-[10px] font-semibold">
                        <span className={isCompleted ? 'text-emerald-400' : 'text-indigo-400'}>{percentage.toFixed(0)}% собрано</span>
                        <span className="text-slate-500">
                          {goal.targetAmount - goal.currentAmount > 0 ? (
                            `Осталось: ${(goal.targetAmount - goal.currentAmount).toLocaleString()} ${goal.currency}`
                          ) : (
                            'Цель достигнута!'
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Quick Contribution action */}
                    {!isCompleted && updatingGoalId !== goal.id && (
                      <button
                        onClick={() => setUpdatingGoalId(goal.id)}
                        className="w-full py-1.5 bg-slate-800/80 border border-slate-700/60 hover:bg-slate-800 hover:border-slate-700 text-[11px] text-slate-300 rounded-xl transition font-semibold"
                      >
                        Пополнить копилку
                      </button>
                    )}

                    {updatingGoalId === goal.id && (
                      <form onSubmit={handleApplyFunds} className="flex gap-2 items-center pt-1 border-t border-slate-800 mt-2">
                        <input
                          type="number"
                          placeholder="Сумма..."
                          value={addFundsValue}
                          onChange={e => setAddFundsValue(e.target.value)}
                          className="flex-1 bg-slate-955 border border-slate-700/80 px-2 py-1 text-xs rounded-lg text-white font-semibold outline-none"
                          required
                          min={1}
                        />
                        <button
                          type="submit"
                          className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700 transition"
                        >
                          Внести
                        </button>
                        <button
                          type="button"
                          onClick={() => setUpdatingGoalId(null)}
                          className="text-xs text-slate-400 hover:text-slate-200 px-1 py-1"
                        >
                          Отмена
                        </button>
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* RENDER DEBTS OPTION */}
      {subTab === 'debts' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center px-1">
            <div>
              <h3 className="text-sm font-bold text-slate-200">Баланс долгов</h3>
              <p className="text-xs text-slate-500">Записывайте взаимные расчеты с друзьями</p>
            </div>
            {!showDebtForm && (
              <button
                onClick={() => setShowDebtForm(true)}
                className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 font-semibold px-2.5 py-1.5 text-xs text-white rounded-lg transition"
              >
                <Plus size={14} />
                Добавить долг
              </button>
            )}
          </div>

          {/* Debt Creation Form */}
          {showDebtForm && (
            <div className="bg-slate-800 border border-slate-700 rounded-2xl p-4 space-y-4">
              <div className="flex justify-between items-center pb-1.5 border-b border-slate-700/60">
                <h4 className="text-xs font-bold text-slate-200">Параметры договора</h4>
                <button onClick={() => setShowDebtForm(false)} className="text-slate-400 hover:text-slate-200 text-xs">
                  Отмена
                </button>
              </div>

              <form onSubmit={handleCreateDebt} className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <div className="grid grid-cols-2 gap-1 bg-slate-900 duration-150 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setDebtType('owe_me')}
                      className={`py-1.5 text-xs font-medium rounded-lg ${debtType === 'owe_me' ? 'bg-emerald-600 text-white' : 'text-slate-400'}`}
                    >
                      Мне должны
                    </button>
                    <button
                      type="button"
                      onClick={() => setDebtType('i_owe')}
                      className={`py-1.5 text-xs font-medium rounded-lg ${debtType === 'i_owe' ? 'bg-rose-600 text-white' : 'text-slate-400'}`}
                    >
                      Я должен
                    </button>
                  </div>
                </div>

                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">ФИО / Контакт лица</label>
                  <input
                    type="text"
                    placeholder="Например: Артем П."
                    value={debtPerson}
                    onChange={e => setDebtPerson(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 p-2 text-xs rounded-xl text-white focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">Сумма долга ({currencySymbol})</label>
                  <input
                    type="number"
                    placeholder="200"
                    value={debtAmount}
                    onChange={e => setDebtAmount(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 p-2 text-xs rounded-xl text-white focus:outline-none"
                    required
                    min={1}
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">Срок возврата</label>
                  <input
                    type="date"
                    value={debtDueDate}
                    onChange={e => setDebtDueDate(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 p-2 text-xs rounded-xl text-white focus:outline-none"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">Заметка</label>
                  <input
                    type="text"
                    placeholder="Пояснение..."
                    value={debtComment}
                    onChange={e => setDebtComment(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 p-2 text-xs rounded-xl text-white focus:outline-none"
                  />
                </div>

                <div className="col-span-2 pt-2">
                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-xl text-xs transition"
                  >
                    Зафиксировать
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Debts listing */}
          {debts.length === 0 ? (
            <div className="bg-slate-800/20 rounded-2xl p-8 border border-slate-800 text-center">
              <Coins className="text-slate-600 mx-auto mb-2" size={32} />
              <p className="text-xs text-slate-400">Долгов нет. Все расчеты закрыты!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {debts.map(debt => (
                <div
                  key={debt.id}
                  className={`bg-slate-900 border rounded-2xl p-4 flex justify-between items-center transition-all ${
                    debt.isPaid
                      ? 'border-slate-800 opacity-55'
                      : debt.type === 'owe_me'
                        ? 'border-emerald-900/30 bg-emerald-950/5'
                        : 'border-rose-900/30 bg-rose-950/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => onToggleDebtPaid(debt.id)}
                      className="text-slate-400 hover:text-white transition p-1"
                    >
                      {debt.isPaid ? (
                        <CheckCircle2 className="text-emerald-500 fill-emerald-500/10" size={22} />
                      ) : (
                        <Circle className="text-slate-500" size={22} />
                      )}
                    </button>

                    <div>
                      <h4 className={`text-sm font-bold flex items-center gap-1.5 ${debt.isPaid ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                        {debt.person}
                        {!debt.isPaid && (
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase ${
                            debt.type === 'owe_me' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                          }`}>
                            {debt.type === 'owe_me' ? 'мне должны' : 'я должен'}
                          </span>
                        )}
                      </h4>

                      <div className="text-[11px] text-slate-500 mt-0.5 space-y-0.5">
                        {debt.comment && <p>{debt.comment}</p>}
                        {debt.dueDate && (
                          <p className="flex items-center gap-1 text-[10px] text-slate-600">
                            <Calendar size={10} /> Вернуть до: {debt.dueDate}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className={`text-sm font-bold font-mono ${
                        debt.isPaid 
                          ? 'text-slate-500 line-through' 
                          : debt.type === 'owe_me' 
                            ? 'text-emerald-400' 
                            : 'text-rose-400'
                      }`}>
                        {debt.type === 'owe_me' ? '+' : '-'} {debt.amount.toLocaleString()} {currencySymbol}
                      </span>
                    </div>

                    <button
                      onClick={() => onDeleteDebt(debt.id)}
                      className="p-1 hover:bg-slate-800 rounded text-slate-600 hover:text-rose-400 transition"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
export default DebtsGoals;
