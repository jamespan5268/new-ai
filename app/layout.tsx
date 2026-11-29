import './globals.css';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: '台股 AI 研究儀表板', description: '台灣上市股票分析儀表板' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="zh-Hant"><body>{children}</body></html>;
}
