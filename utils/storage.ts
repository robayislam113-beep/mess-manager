
import { MessData } from '../types';

const STORAGE_KEY = 'mess_master_pro_data';

const DEFAULT_DATA: MessData = {
  config: {
    name: 'My Awesome Mess',
    currentMonth: new Date().toLocaleString('default', { month: 'long', year: 'numeric' }),
    initialBalance: 0,
  },
  members: [],
  deposits: [],
  markets: [],
  meals: [],
};

export const loadData = (): MessData => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return DEFAULT_DATA;
  try {
    return JSON.parse(stored);
  } catch {
    return DEFAULT_DATA;
  }
};

export const saveData = (data: MessData) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const resetData = (carryForwardBalance: number = 0): MessData => {
  const freshData: MessData = {
    ...DEFAULT_DATA,
    config: {
      ...DEFAULT_DATA.config,
      initialBalance: carryForwardBalance,
      currentMonth: new Date().toLocaleString('default', { month: 'long', year: 'numeric' }),
    },
    // We keep members but clear their monthly transactions
    members: loadData().members,
    deposits: [],
    markets: [],
    meals: [],
  };
  saveData(freshData);
  return freshData;
};
