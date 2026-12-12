import { createContext, useContext } from 'react';
import { CURRENCIES, formatPrice } from '../utils/currency';

const CurrencyContext = createContext(null);

export function CurrencyProvider({ children }) {
  const currency = 'INR';
  const format = (amountInINR) => formatPrice(amountInINR);

  return (
    <CurrencyContext.Provider value={{ currency, format, currencies: CURRENCIES }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error('useCurrency must be used within CurrencyProvider');
  return ctx;
}
