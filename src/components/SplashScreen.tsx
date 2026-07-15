import { useEffect, useState } from "react";

export function SplashScreen({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const exitTimer = setTimeout(() => setExiting(true), 1700);
    const removeTimer = setTimeout(() => setVisible(false), 2200);
    return () => {
      clearTimeout(exitTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  if (!visible) return <>{children}</>;

  return (
    <>
      <div
        className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white transition-opacity duration-500 ${
          exiting ? "opacity-0" : "opacity-100"
        }`}
      >
        {/* Glow */}
        <div className="absolute w-48 h-48 rounded-full bg-amber-400/20 blur-3xl animate-splash-glow" />

        {/* Logo */}
        <img
          src="/DESI_EGGS_.PNG"
          alt="Desi Eggs"
          className="relative w-28 h-28 sm:w-32 sm:h-32 md:w-36 md:h-36 object-contain animate-splash-logo"
        />

        {/* Name */}
        <h1 className="relative mt-6 text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight animate-splash-text">
          Desi Eggs
        </h1>

        {/* Tagline */}
        <p className="relative mt-2 text-sm sm:text-base text-slate-500 font-medium animate-splash-text">
          Egg Distribution Management System
        </p>
      </div>
      {children}
    </>
  );
}
