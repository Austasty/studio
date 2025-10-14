
'use client';

import Header from '@/components/header';

export default function VideoScriptLayout({ children }: { children: React.ReactNode }) {

  return (
    <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-grow pt-14">{children}</main>
    </div>
  );
}
