
export type AppView = 'LOGIN' | 'REGISTER' | 'DASHBOARD' | 'QR_PAYMENT' | 'SEND_MONEY' | 'RECEIVE_MONEY' | 'INVEST' | 'SUPPORT' | 'DEPOSIT' | 'WITHDRAW';

export interface User {
  fullName: string;
  email: string;
  phoneNumber: string;
  balance: number;
  investedBalance: number;
}

export interface Investment {
  stockSymbol: string;
  amount: number;
  lastUpdate: number;
}

export interface Transaction {
  id: string;
  type: 'SEND' | 'RECEIVE' | 'DEPOSIT' | 'INVEST' | 'DIVEST' | 'WITHDRAW';
  amount: number;
  recipient: string;
  date: string;
  status?: 'PENDING' | 'COMPLETED' | 'REJECTED';
  details?: string;
}

export interface Stock {
  name: string;
  symbol: string;
  logo: string;
  price: string;
  change: string;
  isUp: boolean;
}
