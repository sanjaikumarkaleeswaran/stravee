import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0F0F0F] px-4 py-8">
      {/* Background glow effect */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-[#FF4D00] opacity-[0.04] blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[400px] h-[400px] rounded-full bg-[#FF4D00] opacity-[0.03] blur-[100px]" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="font-display text-4xl font-extrabold tracking-tight">
            <span className="text-[#F5F5F5]">Stride</span>
            <span className="text-[#FF4D00]">X</span>
          </h1>
          <p className="text-[#888888] mt-2 font-body text-sm">
            Track. Share. Compete.
          </p>
        </div>

        {/* Auth card */}
        <div className="bg-[#1A1A1A] border border-[#2C2C2C] rounded-xl p-6 sm:p-8 shadow-2xl">
          {children}
        </div>

        {/* Footer */}
        <p className="text-center text-[#888888] text-xs mt-6">
          © 2026 StrideX. All rights reserved.
        </p>
      </div>
    </div>
  );
}
