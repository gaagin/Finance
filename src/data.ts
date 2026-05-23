import { Account, Category, Transaction, Budget, Debt, SavingGoal, FinanceData } from './types';

export const defaultAccounts: Account[] = [
  {
    id: 'acc-1',
    name: 'Наличные (AZN)',
    type: 'cash',
    balance: 50,
    initialBalance: 50,
    currency: '₼',
    color: 'emerald',
    icon: 'Wallet'
  },
  {
    id: 'acc-2',
    name: 'Карта PASHA Bank (AZN)',
    type: 'card',
    balance: 1450,
    initialBalance: 1200,
    currency: '₼',
    color: 'blue',
    icon: 'CreditCard'
  },
  {
    id: 'acc-3',
    name: 'Карта Kapital Bank (AZN)',
    type: 'card',
    balance: 650,
    initialBalance: 500,
    currency: '₼',
    color: 'rose',
    icon: 'CreditCard'
  },
  {
    id: 'acc-4',
    name: 'Сберегательный счет (USD)',
    type: 'savings',
    balance: 2400,
    initialBalance: 2000,
    currency: '$',
    color: 'indigo',
    icon: 'PiggyBank'
  }
];

export const defaultCategories: Category[] = [
  // Expenses
  { id: 'cat-food', name: 'Продукты', type: 'expense', color: '#10b981', icon: 'ShoppingCart' },
  { id: 'cat-cafe', name: 'Кафе и Рестораны', type: 'expense', color: '#f59e0b', icon: 'Utensils' },
  { id: 'cat-transport', name: 'Транспорт и Такси', type: 'expense', color: '#3b82f6', icon: 'Car' },
  { id: 'cat-rent', name: 'ЖКХ и Аренда', type: 'expense', color: '#6366f1', icon: 'Home' },
  { id: 'cat-entertainment', name: 'Развлечения', type: 'expense', color: '#ec4899', icon: 'Sparkles' },
  { id: 'cat-health', name: 'Здоровье и Аптека', type: 'expense', color: '#ef4444', icon: 'HeartPulse' },
  { id: 'cat-shopping', name: 'Одежда и Шопинг', type: 'expense', color: '#8b5cf6', icon: 'ShoppingBag' },
  { id: 'cat-comms', name: 'Связь и Интернет', type: 'expense', color: '#06b6d4', icon: 'Wifi' },
  { id: 'cat-other-exp', name: 'Прочие расходы', type: 'expense', color: '#6b7280', icon: 'CircleHelp' },

  // Incomes
  { id: 'cat-salary', name: 'Зарплата', type: 'income', color: '#10b981', icon: 'Banknote' },
  { id: 'cat-freelance', name: 'Фриланс и Хобби', type: 'income', color: '#84cc16', icon: 'Cpu' },
  { id: 'cat-invest', name: 'Инвестиции и %', type: 'income', color: '#22c55e', icon: 'TrendingUp' },
  { id: 'cat-gifts', name: 'Подарки', type: 'income', color: '#a855f7', icon: 'Gift' },
  { id: 'cat-other-inc', name: 'Прочие доходы', type: 'income', color: '#14b8a6', icon: 'HandCoins' }
];

export const defaultBudgets: Budget[] = [
  { categoryId: 'cat-food', limit: 400, period: 'month' },
  { categoryId: 'cat-cafe', limit: 150, period: 'month' },
  { categoryId: 'cat-transport', limit: 80, period: 'month' },
  { categoryId: 'cat-entertainment', limit: 100, period: 'month' }
];

export const defaultDebts: Debt[] = [
  {
    id: 'debt-1',
    person: 'Эльдар М.',
    amount: 50,
    type: 'owe_me',
    dueDate: '2026-06-10',
    comment: 'Вернет за обед',
    isPaid: false
  },
  {
    id: 'debt-2',
    person: 'Арендатор (Залог)',
    amount: 300,
    type: 'i_owe',
    dueDate: '2026-06-01',
    comment: 'Залог за аренду жилья в Баку',
    isPaid: false
  }
];

export const defaultSavingGoals: SavingGoal[] = [
  {
    id: 'goal-1',
    name: 'Новый iPhone (Baku Electronics)',
    targetAmount: 2500,
    currentAmount: 1200,
    currency: '₼',
    deadline: '2026-09-01',
    icon: 'Laptop'
  },
  {
    id: 'goal-2',
    name: 'Отпуск в Шахдаге',
    targetAmount: 800,
    currentAmount: 300,
    currency: '₼',
    deadline: '2026-08-15',
    icon: 'Palmtree'
  }
];

export const defaultTransactions: Transaction[] = [
  // Income (Salary, freelancing)
  { id: 't-1', type: 'income', amount: 1800, accountId: 'acc-2', categoryId: 'cat-salary', date: '2026-05-10', comment: 'Основное жалование' },
  { id: 't-2', type: 'income', amount: 450, accountId: 'acc-1', categoryId: 'cat-freelance', date: '2026-05-15', comment: 'Дизайн сайта для клиента в Баку' },
  { id: 't-3', type: 'income', amount: 15, accountId: 'acc-4', categoryId: 'cat-invest', date: '2026-05-20', comment: 'Начисление процентов по USD вкладу' },
  // Expenses in May 2026
  { id: 't-4', type: 'expense', amount: 45, accountId: 'acc-2', categoryId: 'cat-food', date: '2026-05-22', comment: 'Супермаркет Bravo' },
  { id: 't-5', type: 'expense', amount: 4.5, accountId: 'acc-1', categoryId: 'cat-cafe', date: '2026-05-23', comment: 'Кофе в Coffee Moffie Baku' },
  { id: 't-6', type: 'expense', amount: 120, accountId: 'acc-2', categoryId: 'cat-shopping', date: '2026-05-18', comment: 'Купил одежду в Zara (Port Baku Mall)' },
  { id: 't-7', type: 'expense', amount: 3.2, accountId: 'acc-2', categoryId: 'cat-transport', date: '2026-05-21', comment: 'Поездка на такси Bolt' },
  { id: 't-8', type: 'expense', amount: 400, accountId: 'acc-2', categoryId: 'cat-rent', date: '2026-05-05', comment: 'Аренда квартиры в Баку за месяц' },
  { id: 't-9', type: 'expense', amount: 35, accountId: 'acc-2', categoryId: 'cat-entertainment', date: '2026-05-14', comment: 'Билет в CinemaPlus' },
  { id: 't-10', type: 'expense', amount: 12, accountId: 'acc-3', categoryId: 'cat-food', date: '2026-05-19', comment: 'Фрукты на Яшил Базаре' },
  { id: 't-11', type: 'expense', amount: 15, accountId: 'acc-2', categoryId: 'cat-comms', date: '2026-05-01', comment: 'Мобильный тариф Azercell' },
  { id: 't-12', type: 'expense', amount: 22, accountId: 'acc-1', categoryId: 'cat-health', date: '2026-05-12', comment: 'Аптека Zeferan' },
  // Transfers
  { id: 't-13', type: 'transfer', amount: 400, accountId: 'acc-2', toAccountId: 'acc-4', date: '2026-05-11', comment: 'Перевод в USD копилку' },
  { id: 't-14', type: 'transfer', amount: 100, accountId: 'acc-2', toAccountId: 'acc-1', date: '2026-05-16', comment: 'Снятие манатов в банкомате' }
];

export const defaultFinanceData: FinanceData = {
  accounts: defaultAccounts,
  categories: defaultCategories,
  transactions: defaultTransactions,
  budgets: defaultBudgets,
  debts: defaultDebts,
  savingGoals: defaultSavingGoals,
  currencySymbol: '₼'
};
