import { Router } from 'express';

export const stocksRouter = Router();

const STOCK_METADATA = {
  RELIANCE: { name: 'Reliance Industries', sector: 'Energy', marketCap: '₹10.2T', peRatio: '24.5' },
  TCS: { name: 'Tata Consultancy Services', sector: 'IT Services', marketCap: '₹12.5T', peRatio: '32.1' },
  HDFC: { name: 'HDFC Bank', sector: 'Banking', marketCap: '₹9.4T', peRatio: '18.2' },
  INFY: { name: 'Infosys', sector: 'IT Services', marketCap: '₹6.2T', peRatio: '28.4' },
  ICICI: { name: 'ICICI Bank', sector: 'Banking', marketCap: '₹7.1T', peRatio: '20.6' },
  BHARTIARTL: { name: 'Bharti Airtel', sector: 'Telecom', marketCap: '₹6.5T', peRatio: '55.2' },
  SBIN: { name: 'State Bank of India', sector: 'Banking', marketCap: '₹6.7T', peRatio: '10.5' },
  BAJFINANCE: { name: 'Bajaj Finance', sector: 'NBFC', marketCap: '₹4.1T', peRatio: '35.4' },
  WIPRO: { name: 'Wipro', sector: 'IT Services', marketCap: '₹2.5T', peRatio: '22.1' },
  ITC: { name: 'ITC Limited', sector: 'FMCG', marketCap: '₹5.1T', peRatio: '28.7' },
  LT: { name: 'Larsen & Toubro', sector: 'Engineering', marketCap: '₹4.5T', peRatio: '32.4' },
  ADANIENT: { name: 'Adani Enterprises', sector: 'Conglomerate', marketCap: '₹3.5T', peRatio: '102.1' },
  KOTAKBANK: { name: 'Kotak Mahindra Bank', sector: 'Banking', marketCap: '₹3.4T', peRatio: '22.4' },
  AXISBANK: { name: 'Axis Bank', sector: 'Banking', marketCap: '₹3.2T', peRatio: '14.5' },
  ASIANPAINT: { name: 'Asian Paints', sector: 'Consumer Goods', marketCap: '₹2.8T', peRatio: '65.4' },
  MARUTI: { name: 'Maruti Suzuki', sector: 'Automobile', marketCap: '₹3.6T', peRatio: '28.5' },
  SUNPHARMA: { name: 'Sun Pharma', sector: 'Healthcare', marketCap: '₹3.6T', peRatio: '35.2' },
  TITAN: { name: 'Titan Company', sector: 'Consumer Goods', marketCap: '₹3.2T', peRatio: '85.4' },
  ULTRACEMCO: { name: 'UltraTech Cement', sector: 'Construction', marketCap: '₹2.8T', peRatio: '38.2' },
  HCLTECH: { name: 'HCL Technologies', sector: 'IT Services', marketCap: '₹4.0T', peRatio: '25.4' },
};

stocksRouter.get('/', (req, res) => {
  const stocks = Object.keys(STOCK_METADATA).map(symbol => ({
    symbol,
    ...STOCK_METADATA[symbol],
    market: 'NSE',
    id: symbol.toLowerCase()
  }));
  res.json(stocks);
});
