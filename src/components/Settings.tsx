import React, { useState } from 'react';
import { FinanceData } from '../types';
import { RotateCcw, Download, Upload, Trash2, Coins, Check, FileText, Info } from 'lucide-react';

interface SettingsProps {
  financeData: FinanceData;
  onResetData: () => void;
  onClearAllData: () => void;
  onImportData: (data: FinanceData) => void;
  onUpdateCurrency: (symbol: string) => void;
}

export const Settings: React.FC<SettingsProps> = ({
  financeData,
  onResetData,
  onClearAllData,
  onImportData,
  onUpdateCurrency
}) => {
  const [copied, setCopied] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState(false);

  const currencies = [
    { name: 'Манат (₼)', symbol: '₼' },
    { name: 'Доллар ($)', symbol: '$' }
  ];

  const handleExport = () => {
    const dataStr = JSON.stringify(financeData, null, 2);
    navigator.clipboard.writeText(dataStr);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleImport = (e: React.FormEvent) => {
    e.preventDefault();
    setImportError('');
    setImportSuccess(false);

    try {
      if (!importText.trim()) {
        setImportError('Пожалуйста, введите JSON строку для импорта.');
        return;
      }

      const parsed = JSON.parse(importText);
      
      // Basic validation of fields before letting it pass through the system
      if (!parsed.accounts || !parsed.transactions || !parsed.categories) {
        setImportError('Некорректная структура файла резервной копии.');
        return;
      }

      onImportData(parsed);
      setImportSuccess(true);
      setImportText('');
    } catch (err) {
      setImportError('Ошибка валидации JSON синтаксиса.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="px-1">
        <h3 className="text-lg font-bold text-white tracking-tight font-sans">Параметры и Система</h3>
        <p className="text-xs text-slate-400 mt-0.5 font-sans">Управление данными, резервными копиями и валютой</p>
      </div>

      {/* Currency Segment */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3 shadow-md">
        <div className="flex items-center gap-2 pb-2.5 border-b border-slate-800/80">
          <Coins className="text-indigo-400" size={18} />
          <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest">Основная Валюта</h4>
        </div>
        
        <p className="text-xs text-slate-400">
          Выберите валюту по умолчанию. Все вновь создаваемые цели и расчетные знаки будут использовать этот символ.
        </p>

        <div className="grid grid-cols-2 gap-2 pt-1">
          {currencies.map(curr => (
            <button
              key={curr.symbol}
              onClick={() => onUpdateCurrency(curr.symbol)}
              className={`p-2.5 rounded-xl text-xs font-semibold border flex items-center justify-between transition ${
                financeData.currencySymbol === curr.symbol
                  ? 'bg-indigo-600/10 border-indigo-500 text-indigo-400'
                  : 'bg-slate-800/40 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <span>{curr.name}</span>
              {financeData.currencySymbol === curr.symbol && <Check size={14} className="text-indigo-400" />}
            </button>
          ))}
        </div>
      </div>

      {/* Backup Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4 shadow-md">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-800/80">
          <FileText className="text-indigo-400" size={18} />
          <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest">Резервное копирование</h4>
        </div>

        <div className="space-y-2">
          <button
            onClick={handleExport}
            className="w-full py-3 bg-slate-800/60 border border-slate-800 hover:bg-slate-800 hover:border-slate-700 text-slate-300 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition"
          >
            <Download size={15} />
            {copied ? 'Скопировано в буфер обмена! 👍' : 'Экспортировать данные в буфер'}
          </button>
          <p className="text-[10px] text-slate-500 text-center">
            Копирует вашу базу данных (транзакции, счета, цели) в виде JSON текста. Сохраните её в заметки.
          </p>
        </div>

        {/* Import JSON */}
        <form onSubmit={handleImport} className="space-y-2 pt-2">
          <label className="block text-[11px] font-medium text-slate-400">Импортировать резервную копию</label>
          <textarea
            placeholder='Вставьте ваш JSON-код сюда...'
            value={importText}
            onChange={e => setImportText(e.target.value)}
            rows={2}
            className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-xs text-white font-mono placeholder:text-slate-600 focus:outline-none focus:border-indigo-500"
          />
          {importError && <p className="text-rose-400 text-[10px] font-semibold">{importError}</p>}
          {importSuccess && <p className="text-emerald-400 text-[10px] font-semibold">Данные успешно восстановлены! 🎉</p>}

          <button
            type="submit"
            className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
          >
            <Upload size={14} />
            Загрузить резервную версию
          </button>
        </form>
      </div>

      {/* Reset & Wipe Panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4 shadow-md">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-850">
          <RotateCcw className="text-rose-400" size={18} />
          <h4 className="text-xs font-bold text-rose-400 uppercase tracking-widest">Сброс и очистка</h4>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => {
              if (window.confirm('Восстановить демо-данные? Все ваши текущие записи будут перезаписаны.')) {
                onResetData();
              }
            }}
            className="py-3 bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700/60 transition flex flex-col items-center justify-center gap-1"
          >
            <RotateCcw size={16} className="text-amber-400" />
            Загрузить демо-данные
          </button>

          <button
            onClick={() => {
              if (window.confirm('Вы действительно хотите полностью очистить все записи? Действие необратимо.')) {
                onClearAllData();
              }
            }}
            className="py-3 bg-rose-950/15 border border-rose-900/30 hover:bg-rose-950/35 text-rose-300 text-xs font-semibold rounded-xl transition flex flex-col items-center justify-center gap-1"
          >
            <Trash2 size={16} className="text-rose-400" />
            Удалить всё
          </button>
        </div>
      </div>

      {/* App Info Footer */}
      <div className="p-4 bg-slate-800/10 border border-slate-800/50 rounded-xl text-xs text-slate-500 flex items-start gap-2.5">
        <Info size={16} className="text-slate-400 mt-0.5 flex-shrink-0" />
        <div>
          <p className="font-semibold text-slate-400">Информация о приложении</p>
          <p className="mt-0.5 leading-relaxed">
            Это мобильное веб-приложение для ведения бюджета и планирования средств, вобравшее в себя лучшие практики и философию системы HomeMoney. Ваши данные надежно и в реальном времени синхронизируются с облачной базой данных Cloud Firestore.
          </p>
        </div>
      </div>
    </div>
  );
};
export default Settings;
