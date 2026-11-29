import { NextResponse } from 'next/server';
import { fallbackStocks, guessIndustry } from '@/lib/data';
export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    const urls = ['https://openapi.twse.com.tw/v1/exchangeReport/STOCK_DAY_ALL','https://openapi.twse.com.tw/v1/exchangeReport/BWIBBU_ALL'];
    let raw:any[]=[];
    for(const url of urls){
      try { const res=await fetch(url,{headers:{'User-Agent':'Mozilla/5.0'},cache:'no-store',signal:AbortSignal.timeout(10000)}); if(res.ok){const arr=await res.json();if(Array.isArray(arr)&&arr.length){raw=arr;break;}} } catch {}
    }
    if(!raw.length) return NextResponse.json({stocks:fallbackStocks,source:'fallback',warning:'TWSE 股票清單暫時無法連線，使用備援清單。'});
    const stocks=raw.map(x=>({code:String(x.Code||x.code||x.證券代號||''),name:String(x.Name||x.name||x.證券名稱||''),industry:guessIndustry(String(x.Code||x.code||''),String(x.Name||x.name||''))})).filter(s=>/^[0-9]{4,6}$/.test(s.code)&&s.name).sort((a,b)=>a.code.localeCompare(b.code));
    if(!stocks.length)return NextResponse.json({stocks:fallbackStocks,source:'fallback',warning:'資料格式變動，使用備援清單。'});
    return NextResponse.json({stocks,source:'TWSE',warning:null});
  } catch(e:any){return NextResponse.json({stocks:fallbackStocks,source:'fallback',warning:e?.message||'股票清單載入失敗，使用備援清單。'});}
}
