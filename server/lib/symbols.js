const CAP = 'Large Cap';

export const SYMBOL_MAP = {
  RELIANCE: 'RELIANCE.NS', TCS: 'TCS.NS', HDFC: 'HDFCBANK.NS',
  INFY: 'INFY.NS', ICICI: 'ICICIBANK.NS', BHARTIARTL: 'BHARTIARTL.NS',
  SBIN: 'SBIN.NS', BAJFINANCE: 'BAJFINANCE.NS', WIPRO: 'WIPRO.NS',
  ITC: 'ITC.NS', LT: 'LT.NS', ADANIENT: 'ADANIENT.NS',
  KOTAKBANK: 'KOTAKBANK.NS', AXISBANK: 'AXISBANK.NS', ASIANPAINT: 'ASIANPAINT.NS',
  MARUTI: 'MARUTI.NS', SUNPHARMA: 'SUNPHARMA.NS', TITAN: 'TITAN.NS',
  ULTRACEMCO: 'ULTRACEMCO.NS', HCLTECH: 'HCLTECH.NS',
  NIFTY50: '^NSEI', SENSEX: '^BSESN', BANKNIFTY: '^NSEBANK', NIFTYIT: '^CNXIT',
};

export const BASE_PRICES = {
  RELIANCE: 2845.20, TCS: 3420.75, HDFC: 1650.00,
  INFY: 1520.00, ICICI: 1050.25, BHARTIARTL: 1120.00,
  SBIN: 750.45, BAJFINANCE: 6800.00, WIPRO: 480.20,
  ITC: 410.50, LT: 3200.00, ADANIENT: 3100.00,
  KOTAKBANK: 1750.00, AXISBANK: 1050.00, ASIANPAINT: 2900.00,
  MARUTI: 11500.00, SUNPHARMA: 1500.00, TITAN: 3600.00,
  ULTRACEMCO: 9800.00, HCLTECH: 1450.00,
};

export const STOCK_METADATA = {
  RELIANCE: { name: 'Reliance Industries', sector: 'Energy', category: CAP, marketCap: '₹10.2T', peRatio: '24.5' },
  TCS: { name: 'Tata Consultancy Services', sector: 'IT Services', category: CAP, marketCap: '₹12.5T', peRatio: '32.1' },
  HDFC: { name: 'HDFC Bank', sector: 'Banking', category: CAP, marketCap: '₹9.4T', peRatio: '18.2' },
  INFY: { name: 'Infosys', sector: 'IT Services', category: CAP, marketCap: '₹6.2T', peRatio: '28.4' },
  ICICI: { name: 'ICICI Bank', sector: 'Banking', category: CAP, marketCap: '₹7.1T', peRatio: '20.6' },
  BHARTIARTL: { name: 'Bharti Airtel', sector: 'Telecom', category: CAP, marketCap: '₹6.5T', peRatio: '55.2' },
  SBIN: { name: 'State Bank of India', sector: 'Banking', category: CAP, marketCap: '₹6.7T', peRatio: '10.5' },
  BAJFINANCE: { name: 'Bajaj Finance', sector: 'NBFC', category: CAP, marketCap: '₹4.1T', peRatio: '35.4' },
  WIPRO: { name: 'Wipro', sector: 'IT Services', category: CAP, marketCap: '₹2.5T', peRatio: '22.1' },
  ITC: { name: 'ITC Limited', sector: 'FMCG', category: CAP, marketCap: '₹5.1T', peRatio: '28.7' },
  LT: { name: 'Larsen & Toubro', sector: 'Engineering', category: CAP, marketCap: '₹4.5T', peRatio: '32.4' },
  ADANIENT: { name: 'Adani Enterprises', sector: 'Conglomerate', category: CAP, marketCap: '₹3.5T', peRatio: '102.1' },
  KOTAKBANK: { name: 'Kotak Mahindra Bank', sector: 'Banking', category: CAP, marketCap: '₹3.4T', peRatio: '22.4' },
  AXISBANK: { name: 'Axis Bank', sector: 'Banking', category: CAP, marketCap: '₹3.2T', peRatio: '14.5' },
  ASIANPAINT: { name: 'Asian Paints', sector: 'Consumer Goods', category: CAP, marketCap: '₹2.8T', peRatio: '65.4' },
  MARUTI: { name: 'Maruti Suzuki', sector: 'Automobile', category: CAP, marketCap: '₹3.6T', peRatio: '28.5' },
  SUNPHARMA: { name: 'Sun Pharma', sector: 'Healthcare', category: CAP, marketCap: '₹3.6T', peRatio: '35.2' },
  TITAN: { name: 'Titan Company', sector: 'Consumer Goods', category: CAP, marketCap: '₹3.2T', peRatio: '85.4' },
  ULTRACEMCO: { name: 'UltraTech Cement', sector: 'Construction', category: CAP, marketCap: '₹2.8T', peRatio: '38.2' },
  HCLTECH: { name: 'HCL Technologies', sector: 'IT Services', category: CAP, marketCap: '₹4.0T', peRatio: '25.4' },
  NIFTY50: { name: 'Nifty 50', sector: 'Market Index', category: CAP, marketCap: '-', peRatio: '-' },
  SENSEX: { name: 'BSE Sensex', sector: 'Market Index', category: CAP, marketCap: '-', peRatio: '-' },
  BANKNIFTY: { name: 'Nifty Bank', sector: 'Sector Index', category: CAP, marketCap: '-', peRatio: '-' },
  NIFTYIT: { name: 'Nifty IT', sector: 'Sector Index', category: CAP, marketCap: '-', peRatio: '-' },
};
