import type { ReactNode } from "react";

export default function ScreenShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="relative min-h-screen">
      <div className="mx-auto w-full max-w-5xl px-4 pb-28 pt-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight gradient-text">{title}</h1>
        </div>
        {children}
      </div>
    </div>
  );
}
