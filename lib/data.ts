export type Stock = { code: string; name: string; industry?: string };
export const fallbackStocks: Stock[] = [
  {code:'2330',name:'台積電',industry:'半導體'}, {code:'2454',name:'聯發科',industry:'半導體'}, {code:'2317',name:'鴻海',industry:'電子製造'},
  {code:'2308',name:'台達電',industry:'電子製造'}, {code:'2382',name:'廣達',industry:'電子製造'}, {code:'2412',name:'中華電',industry:'電信'},
  {code:'2891',name:'中信金',industry:'金融'}, {code:'2882',name:'國泰金',industry:'金融'}, {code:'2881',name:'富邦金',industry:'金融'},
  {code:'2603',name:'長榮',industry:'航運'}, {code:'2609',name:'陽明',industry:'航運'}, {code:'2002',name:'中鋼',industry:'鋼鐵'},
  {code:'1301',name:'台塑',industry:'塑化'}, {code:'1216',name:'統一',industry:'食品'}, {code:'2912',name:'統一超',industry:'零售'},
  {code:'3008',name:'大立光',industry:'光學'}, {code:'2345',name:'智邦',industry:'網通'}, {code:'3231',name:'緯創',industry:'電子製造'},
  {code:'2376',name:'技嘉',industry:'電腦'}, {code:'2357',name:'華碩',industry:'電腦'}, {code:'2886',name:'兆豐金',industry:'金融'},
  {code:'5871',name:'中租-KY',industry:'金融'}, {code:'1101',name:'台泥',industry:'水泥'}, {code:'6505',name:'台塑化',industry:'塑化'},
  {code:'2207',name:'和泰車',industry:'汽車'}, {code:'1590',name:'亞德客-KY',industry:'工業'}, {code:'6669',name:'緯穎',industry:'電子製造'}
];
export function guessIndustry(code:string,name:string):string {
 const item=fallbackStocks.find(s=>s.code===code); if(item?.industry)return item.industry;
 const map:[RegExp,string][]=[[/(金|銀|證|券|投信|投顧)/,'金融'],[/半導體|晶|芯|矽|電子/,'半導體'],[/電信|通訊|網路/,'電信網通'],[/航運|海運|航空/,'航運'],[/塑|化|油/,'塑化能源'],[/鋼|鐵|金屬/,'金屬'],[/電腦|伺服器|資訊/,'電腦電子'],[/食品|飲料|餐飲/,'食品消費'],[/車|汽|機車/,'汽車'],[/建|營造|房屋/,'營建']];
 return map.find(([r])=>r.test(name))?.[1] || '綜合';
}
