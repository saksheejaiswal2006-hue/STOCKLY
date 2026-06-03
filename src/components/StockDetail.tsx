import React, { useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Star, TrendingUp, Maximize2, Settings2, Share2, Bell } from 'lucide-react';
import { createChart, ColorType, IChartApi, ISeriesApi, CandlestickData, LineData, CandlestickSeries, LineSeries, HistogramSeries, HistogramData } from 'lightweight-charts';
import { Stock } from '../types';
import { cn } from '../lib/utils';
import { OrderSheet } from './OrderSheet';
import { AIPredictionCard } from './AIPrediction';
import { usePrice } from '../services/PriceContext';
import { CreateAlertModal } from './CreateAlertModal';
import { CHART_TIMEFRAMES, STOCK_STAT_CARDS, STOCK_TAGS } from '../constants';

export function StockDetail({ stock, onBack }: { stock: Stock, onBack: () => void }) {
  const [showOrder, setShowOrder] = React.useState<'BUY' | 'SELL' | null>(null);
  const [showCreateAlert, setShowCreateAlert] = React.useState(false);
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);
  const emaSeriesRef = useRef<ISeriesApi<'Line'> | null>(null);

  const [timeframe, setTimeframe] = React.useState('1D');
  const [legendData, setLegendData] = React.useState<{ open: number, high: number, low: number, close: number } | null>(null);
  const [currentCandles, setCurrentCandles] = React.useState<CandlestickData[]>([]);

  const { getPrice, connected, lastUpdate } = usePrice();
  const currentPrice = getPrice(stock.symbol) ?? stock.price;

  const basePrice = stock.previousClose || stock.price;
  const rawChange = currentPrice - basePrice;
  const changePercent = basePrice > 0 ? (rawChange / basePrice) * 100 : 0;

  const priceChange = {
    change: Number(rawChange.toFixed(2)),
    changePercent: Number(changePercent.toFixed(2)),
  };

  const dayStats = useMemo(() => {
    if (currentCandles.length === 0) return null;
    const opens = currentCandles.filter(c => c.open > 0);
    if (opens.length === 0) return null;
    const vol = currentCandles.map(c => (c as any).volume).filter((v: any) => v != null);
    return {
      open: opens[0].open,
      high: Math.max(...currentCandles.map(c => c.high)),
      low: Math.min(...currentCandles.map(c => c.low)),
      close: currentCandles[currentCandles.length - 1].close,
      volume: vol.length > 0 ? vol.reduce((a: number, b: number) => a + b, 0) : null,
    };
  }, [currentCandles]);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      layout: { background: { type: ColorType.Solid, color: 'transparent' }, textColor: '#939393', fontFamily: 'JetBrains Mono' },
      grid: { vertLines: { color: 'rgba(27, 27, 27, 0.5)' }, horzLines: { color: 'rgba(27, 27, 27, 0.5)' } },
      crosshair: {
        mode: 0,
        vertLine: { color: 'rgba(0, 255, 65, 0.5)', width: 1, style: 3, labelBackgroundColor: '#00FF41', labelVisible: true },
        horzLine: { color: 'rgba(0, 255, 65, 0.5)', width: 1, style: 3, labelBackgroundColor: '#00FF41', labelVisible: true },
      },
      timeScale: { borderColor: '#1B1B1B', timeVisible: true, secondsVisible: false, borderVisible: false },
      rightPriceScale: { borderColor: '#1B1B1B', scaleMargins: { top: 0.1, bottom: 0.25 }, borderVisible: false, alignLabels: true },
      handleScale: { axisPressedMouseMove: true, pinch: true, mouseWheel: true },
      handleScroll: { mouseWheel: true, pressedMouseMove: true }
    });

    const vSeries = chart.addSeries(HistogramSeries, { color: '#26a69a', priceFormat: { type: 'volume' }, priceScaleId: '' });
    vSeries.priceScale().applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });

    const cSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#00FF41', downColor: '#FF3B30', borderVisible: false,
      wickUpColor: '#00FF41', wickDownColor: '#FF3B30', priceLineVisible: true,
      lastValueVisible: true, priceLineWidth: 1, priceLineColor: 'rgba(0, 255, 65, 0.5)', priceLineStyle: 2,
    });

    const eSeries = chart.addSeries(LineSeries, { color: '#FF00FF', lineWidth: 2, priceLineVisible: false, lastValueVisible: true, title: 'EMA 9' });

    chartRef.current = chart;
    candleSeriesRef.current = cSeries;
    volumeSeriesRef.current = vSeries;
    emaSeriesRef.current = eSeries;

    chart.subscribeCrosshairMove(param => {
      if (param.point === undefined || !param.time || param.point.x < 0 || param.point.x > chartContainerRef.current!.clientWidth || param.point.y < 0 || param.point.y > chartContainerRef.current!.clientHeight) {
        setLegendData(null);
      } else {
        const data = param.seriesData.get(cSeries);
        if (data) setLegendData(data as any);
      }
    });

    const handleResize = () => { if (chartContainerRef.current) chart.applyOptions({ width: chartContainerRef.current.clientWidth }); };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, []);

  useEffect(() => {
    if (!candleSeriesRef.current || !volumeSeriesRef.current || !emaSeriesRef.current) return;
    let isMounted = true;

    const fetchRealChart = async () => {
      try {
        const host = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
        const apiUrl = import.meta.env.VITE_API_URL || `http://${host}:4000`;

        let targetSymbol = stock.symbol;
        if (targetSymbol === 'NIFTY50') targetSymbol = '^NSEI';
        if (targetSymbol === 'SENSEX') targetSymbol = '^BSESN';
        if (targetSymbol === 'BANKNIFTY') targetSymbol = '^NSEBANK';
        if (targetSymbol === 'NIFTYIT') targetSymbol = '^CNXIT';

        const res = await fetch(`${apiUrl}/api/stocks/${targetSymbol}/chart?timeframe=${timeframe}`);
        const data = await res.json();

        if (data && isMounted) {
          let rawData = (data.quotes || []).filter((q: any) => q.open && q.high && q.low && q.close);

          const uniqueCandles: any[] = [];
          const seenTimes = new Set();
          for (const q of rawData) {
            const timeSeconds = Math.floor(new Date(q.date).getTime() / 1000);
            if (!seenTimes.has(timeSeconds)) {
              seenTimes.add(timeSeconds);
              uniqueCandles.push({
                time: timeSeconds as any,
                open: q.open,
                high: q.high,
                low: q.low,
                close: q.close,
                volume: q.volume
              });
            }
          }
          uniqueCandles.sort((a, b) => a.time - b.time);

          const volume = uniqueCandles.map((q: any) => ({
            time: q.time,
            value: q.volume,
            color: q.close >= q.open ? 'rgba(0, 255, 65, 0.3)' : 'rgba(255, 59, 48, 0.3)'
          }));

          if (uniqueCandles.length > 0) {
            candleSeriesRef.current?.setData(uniqueCandles);
            volumeSeriesRef.current?.setData(volume);
            setCurrentCandles(uniqueCandles);

            const emaData = uniqueCandles.map((c: any, i: number) => {
              if (i < 9) return null;
              const slice = uniqueCandles.slice(i - 9, i);
              const avg = slice.reduce((sum: number, curr: any) => sum + curr.close, 0) / 9;
              return { time: c.time, value: avg };
            }).filter(Boolean);

            emaSeriesRef.current?.setData(emaData as LineData[]);

            if (chartRef.current) {
              chartRef.current.timeScale().fitContent();
            }
          }
        }
      } catch (e) {
        console.error('Failed to fetch real chart data:', e);
      }
    };

    fetchRealChart();
    return () => { isMounted = false; };
  }, [timeframe, stock.symbol]);

  const formatVolume = (v: number | null | undefined): string => {
    if (v == null) return '--';
    if (v >= 1e7) return (v / 1e7).toFixed(1) + 'Cr';
    if (v >= 1e5) return (v / 1e5).toFixed(1) + 'L';
    if (v >= 1e3) return (v / 1e3).toFixed(1) + 'K';
    return v.toString();
  };

  return (
    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.02 }} className="min-h-screen bg-background pb-32">
      <header className="fixed top-0 w-full z-50 glass-header flex justify-between items-center px-4 h-16 border-b border-outline/20">
        <button onClick={onBack} className="text-on-surface-variant hover:text-white p-2 flex items-center gap-1 transition-all"><ArrowLeft className="w-6 h-6" /></button>
        <div className="flex flex-col items-center">
          <span className="font-mono font-bold tracking-[0.2em] text-sm text-primary glow-green uppercase">{stock.symbol}</span>
          <span className="text-[8px] text-on-surface-variant uppercase tracking-widest font-mono font-bold">NSE · {stock.sector || 'Equity'}</span>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => setShowCreateAlert(true)} className="text-on-surface-variant hover:text-primary p-2 transition-colors"><Bell className="w-5 h-5" /></button>
          <button className="text-on-surface-variant hover:text-white p-2"><Share2 className="w-5 h-5" /></button>
          <button className="text-on-surface-variant hover:text-white p-2"><Star className="w-5 h-5" /></button>
        </div>
      </header>

      <main className="pt-20 px-4 max-w-4xl mx-auto space-y-6">
        <section className="space-y-1">
          <div className="flex items-baseline gap-2">
            <h1 className="text-4xl font-bold tracking-tighter">₹{currentPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</h1>
            <div className="flex items-center gap-1 font-mono text-sm">
              <span className={cn("font-bold", priceChange.change >= 0 ? "text-primary" : "text-error")}>
                {priceChange.change >= 0 ? '+' : ''}{priceChange.change}
              </span>
              <span className={cn("px-1.5 py-0.5 rounded text-[10px] font-bold", priceChange.change >= 0 ? "bg-primary/10 text-primary" : "bg-error/10 text-error")}>
                ({priceChange.changePercent}%)
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4 text-[10px] uppercase font-mono text-on-surface-variant tracking-widest font-bold">
            <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" /> {connected ? 'Live' : 'Offline'}</span>
            <span>Vol: {formatVolume(dayStats?.volume ?? undefined)}</span>
            {lastUpdate && <span className="text-[9px]">Updated: {lastUpdate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>}
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex justify-between items-center text-[10px] font-mono px-1">
             <div className={cn("flex flex-wrap gap-x-4 gap-y-1 transition-all duration-300", legendData ? "opacity-100 translate-x-0" : "opacity-30 -translate-x-1")}>
                <div className="flex gap-1"><span className="text-on-surface-variant/40">O</span><span className="text-on-surface font-bold">₹{legendData?.open.toFixed(2) || '0.00'}</span></div>
                <div className="flex gap-1"><span className="text-primary/60">H</span><span className="text-on-surface font-bold">₹{legendData?.high.toFixed(2) || '0.00'}</span></div>
                <div className="flex gap-1"><span className="text-error/60">L</span><span className="text-on-surface font-bold">₹{legendData?.low.toFixed(2) || '0.00'}</span></div>
                <div className="flex gap-1">
                  <span className="text-on-surface-variant/40">C</span>
                  <span className={cn("font-bold", legendData && legendData.close >= legendData.open ? "text-primary" : "text-error")}>
                    ₹{legendData?.close.toFixed(2) || '0.00'}
                  </span>
                </div>
             </div>
             <div className="hidden sm:flex items-center gap-2 text-on-surface-variant/30"><span className="animate-pulse">●</span> LIVE FEED</div>
          </div>

          <div className="bg-surface-container-low border border-outline/30 rounded-3xl overflow-hidden flex flex-col relative shadow-2xl">
            <div className="flex justify-between items-center p-3 border-b border-outline/10 bg-surface-container-low/50 backdrop-blur-md">
              <div className="flex gap-1">
                {CHART_TIMEFRAMES.map(tf => (
                  <button
                    key={tf}
                    onClick={() => setTimeframe(tf)}
                    className={cn(
                      "px-3 py-1.5 font-mono text-[9px] transition-all rounded-xl uppercase font-black tracking-widest border",
                      timeframe === tf ? "bg-primary text-black border-primary shadow-[0_0_15px_rgba(0,255,65,0.3)]" : "text-on-surface-variant hover:text-on-surface border-transparent"
                    )}
                  >
                    {tf}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                 <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-outline/20 bg-surface-container text-[9px] font-mono font-black text-on-surface-variant uppercase tracking-widest">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary glow-green" /> EMA 9
                 </div>
              </div>
            </div>

            <div className="relative group">
              <div ref={chartContainerRef} className="w-full h-[360px]" />
              <div className="absolute top-4 right-4 pointer-events-none opacity-[0.03] select-none">
                 <span className="text-6xl font-black font-mono tracking-tighter uppercase">{stock.symbol}</span>
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-background/40 to-transparent pointer-events-none" />
            </div>
          </div>
        </section>

        <AIPredictionCard symbol={stock.symbol} priceData={currentCandles} />

        <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {STOCK_STAT_CARDS.map((stat, i) => {
            const statValue = stat.label === 'Open'
              ? dayStats ? '₹' + dayStats.open.toFixed(2) : '--'
              : stat.label === 'High'
              ? dayStats ? '₹' + dayStats.high.toFixed(2) : '--'
              : stat.label === 'Low'
              ? dayStats ? '₹' + dayStats.low.toFixed(2) : '--'
              : stat.label === 'Volume'
              ? dayStats?.volume != null ? formatVolume(dayStats.volume) : (stock.volume || '--')
              : stat.label === 'Mkt Cap'
              ? (stock.marketCap || '--')
              : stat.label === 'P/E Ratio'
              ? (stock.peRatio || '--')
              : '';
            return (
            <div key={i} className={cn("card-surface p-4 flex flex-col gap-1 border-outline/20 bg-surface-container-low/50", stat.colSpan === 2 && "col-span-2")}>
              <span className="text-[9px] font-mono text-on-surface-variant uppercase tracking-widest font-bold">{stat.label}</span>
              <span className="font-mono text-lg text-on-surface tracking-tighter font-bold" style={{ color: stat.color }}>{statValue}</span>
            </div>
          );})}
        </section>

        <section className="card-surface p-6 space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-widest font-mono text-on-surface">About {stock.name}</h3>
          <p className="text-xs text-on-surface-variant leading-relaxed font-medium">
            {stock.name} ({stock.symbol}) is listed on the NSE and belongs to the {stock.sector || 'equity'} sector. Market data is streamed in real-time from Yahoo Finance. Use the chart above to analyze price trends across different timeframes.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
              {(stock.sector ? [stock.sector, 'NSE', 'Equity'] : STOCK_TAGS).map(tag => (
               <span key={tag} className="px-2 py-1 bg-surface-container rounded-lg text-[9px] font-mono text-on-surface-variant border border-outline/20 font-bold uppercase">#{tag}</span>
             ))}
          </div>
        </section>
      </main>

      <div className="fixed bottom-0 left-0 w-full z-[100] border-t border-outline/20 bg-background/80 backdrop-blur-3xl px-4 py-4 pb-safe flex gap-4">
        <button onClick={() => setShowOrder('SELL')} className="flex-1 bg-error/10 text-error border border-error/30 font-mono font-black uppercase tracking-[0.25em] py-4 rounded-2xl hover:bg-error/20 transition-all active:scale-95 text-xs shadow-[0_0_20px_rgba(255,59,48,0.1)]">SELL</button>
        <button onClick={() => setShowOrder('BUY')} className="flex-1 bg-primary text-black font-mono font-black uppercase tracking-[0.25em] py-4 rounded-2xl hover:bg-primary/90 transition-all active:scale-95 text-xs shadow-[0_0_20px_rgba(0,255,65,0.2)] glow-green">BUY</button>
      </div>

      <AnimatePresence>
        {showOrder && <OrderSheet stock={stock} type={showOrder} onClose={() => setShowOrder(null)} currentPrice={currentPrice} />}
        {showCreateAlert && <CreateAlertModal stock={stock} currentPrice={currentPrice} onClose={() => setShowCreateAlert(false)} />}
      </AnimatePresence>
    </motion.div>
  );
}
