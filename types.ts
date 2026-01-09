
export interface Member {
  id: string;
  name: string;
  phone: string;
  joinedAt: string;
  note?: string;
}

export interface Deposit {
  id: string;
  memberId: string;
  amount: number;
  date: string;
  month: string;
}

export interface MarketEntry {
  id: string;
  items: string;
  amount: number;
  date: string;
  isCredit: boolean; // true for Baki Bazar, false for Cash
}

export interface MealEntry {
  id: string;
  memberId: string;
  count: number;
  date: string;
}

export interface MessConfig {
  name: string;
  currentMonth: string;
  initialBalance: number;
}

export interface MessData {
  config: MessConfig;
  members: Member[];
  deposits: Deposit[];
  markets: MarketEntry[];
  meals: MealEntry[];
}
