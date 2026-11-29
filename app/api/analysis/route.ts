import { NextResponse } from 'next/server';
import { guessIndustry, fallbackStocks } from '@/lib/data';

export const dynamic = 'force-dynamic';

type PricePoint = {
  date: string;
  open: number | null;
  high: number | null;
  low: number | null;
  close: number | null;
  volume: number;
};

const round2 = (value: number) => Number(value.toFixed(2));

function calculateBollinger(closes: number[], period = 20) {
  return closes.map((_, index) => {
    if (index < period - 1) return { middle: null, upper: null, lower: null };
    const window = closes.slice(index - period + 1, index + 1);
    const mean = window.reduce((sum, value) => sum + value, 0) / period;
    const variance = window.reduce((sum, value) => sum + (value - mean) ** 2, 0) / period;
    const sd = Math.sqrt(variance);
    return { middle: round2(mean), upper: round2(mean + 2 * sd), lower: round2(mean - 2 * sd) };
  });
}


export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const code = params.get('code') || '2330';
  const name = params.get('name') || fallbackStocks.find((stock) => stock.code === code)?.name || code;

  try {
    const symbol = `${code}.TW`;
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=6mo&interval=1d&events=div%2Csplits`;
    const response = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0' }, cache: 'no-store', signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(`Yahoo Finance 回應 HTTP ${response.status}`);

    const payload = await response.json();
    const result = payload?.chart?.result?.[0];
    if (!result) throw new Error(payload?.chart?.error?.description || '股價資料格式不正確');

    const timestamps: number[] = result.timestamp || [];
    const quote = result.indicators?.quote?.[0] || {};
    const prices: PricePoint[] = timestamps.map((timestamp, index) => ({
      date: new Date(timestamp * 1000).toISOString().slice(0, 10),
      open: quote.open?.[index] ?? null,
      high: quote.high?.[index] ?? null,
      low: quote.low?.[index] ?? null,
      close: quote.close?.[index] ?? null,
      volume: quote.volume?.[index] ?? 0,
    })).filter((point) => point.close !== null);

    const closes = prices.map((point) => Number(point.close));
    const bollinger = calculateBollinger(closes);
    const latest = prices.at(-1);
    const previous = prices.at(-2);
    const changePct = latest && previous && previous.close
      ? ((Number(latest.close) - Number(previous.close)) / Number(previous.close)) * 100
      : 0;
    const industry = guessIndustry(code, name);

    let revenues: { month: string; revenue: number }[] = [];
    let revenueWarning = '月營收來源暫時無法取得或欄位格式不符。';
    const revenueEndpoints = [
      'https://openapi.twse.com.tw/v1/opendata/t187ap05_L',
      'https://openapi.twse.com.tw/v1/opendata/t187ap05',
    ];
    for (const endpoint of revenueEndpoints) {
      try {
        const revenueResponse = await fetch(endpoint, {
          headers: { 'User-Agent': 'Mozilla/5.0' }, cache: 'no-store', signal: AbortSignal.timeout(7000),
        });
        if (!revenueResponse.ok) continue;
        const rows = await revenueResponse.json();
        if (!Array.isArray(rows)) continue;
        const matchedRows = rows.filter((row: any) => String(row['公司代號'] || row.Code || row['公司碼'] || '') === code);
        if (!matchedRows.length) continue;
        revenues = matchedRows.map((row: any) => ({
          month: String(row['營業收入-月份'] || row['年月'] || row['資料年月'] || row.month || ''),
          revenue: Number(String(row['營業收入-當月營收'] || row['當月營收'] || row.revenue || '').replace(/,/g, '')),
        })).filter((row: { month: string; revenue: number }) => row.month && Number.isFinite(row.revenue)).slice(-6);
        if (revenues.length) { revenueWarning = ''; break; }
      } catch {
        // Attempt the next data endpoint if this one fails.
      }
    }

    const revenueGrowth = revenues.map((row, index) => {
      if (index === 0) return null;
      const previousRevenue = revenues[index - 1].revenue;
      return previousRevenue ? ((row.revenue - previousRevenue) / previousRevenue) * 100 : null;
    });

    const peers = fallbackStocks.filter((stock) => stock.code !== code && stock.industry === industry)
      .slice(0, 6).map((stock) => ({ code: stock.code, name: stock.name, industry: stock.industry }));
    const fundamentals = {
      eps: null, grossMargin: null, source: '尚未整合標準化財報 API',
      warning: 'EPS 與毛利率欄位目前未取得可靠的最新財報數值，避免顯示猜測數字。請以公開資訊觀測站財報為準。',
    };

    return NextResponse.json({
      code, name, industry, prices, bollinger, latest, changePct: round2(changePct), revenues,
      revenueGrowth, peers, fundamentals, revenueWarning,
      source: { price: 'Yahoo Finance chart API', revenue: revenues.length ? 'TWSE OpenAPI' : 'TWSE OpenAPI (unavailable)' },
    }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error: any) {
    return NextResponse.json({
      error: error?.message || '股價分析資料取得失敗',
      detail: '請稍後重試；若持續失敗，可能是來源 API 暫時中斷或股票代號未被支援。',
    }, { status: 502 });
  }
}
