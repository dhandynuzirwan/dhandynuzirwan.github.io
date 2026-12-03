"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Lock } from "lucide-react";
import Logo from "../logo";

const Footer = () => {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="py-6 sm:py-14 flex items-center justify-center print:hidden">
      <div className="container">
        <div className="flex flex-col gap-6 items-center">
          <div className="relative flex items-center w-full">
            <div className="flex-grow h-px bg-slate-300 dark:bg-slate-800" />
            <div className="mx-4">
              <Logo />
            </div>
            <div className="flex-grow h-px bg-slate-300 dark:bg-slate-800" />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between w-full text-xs text-slate-500 gap-3">
            <p>&copy; {new Date().getFullYear()} Dhandy Nuzirwan. All rights reserved.</p>
            <Link
              href="/admin"
              className="flex items-center gap-1.5 text-slate-400 hover:text-primary transition-colors py-1 px-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900"
              title="Dashboard Database"
            >
              <Lock size={12} />
              <span>Admin Portal</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
