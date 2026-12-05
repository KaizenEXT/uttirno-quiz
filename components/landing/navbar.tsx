import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { TiChevronRight } from "react-icons/ti";
import { content } from "@/constants/content";
import ThemeLogo from "@/components/theme-logo";
import ThemeToggle from "@/components/theme-toggle";
import ExamRulesDialog from "@/components/exam-rules-dialog";

const Navbar = () => {
  return (
    <header className="w-full backdrop-blur-md fixed top-0 left-0 z-50">
      <div className="w-full max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link
          href="/"
          aria-label="Go to home"
        >
          <ThemeLogo alt="উত্তীর্ণ" className="h-9 xl:h-10" />
        </Link>

        {/* Right CTA */}
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <ExamRulesDialog>
            <Button
              variant="default"
              className="rounded-full px-4 py-2 font-bengali"
            >
              {content.nav_cta}
              <span><TiChevronRight /></span>
            </Button>
          </ExamRulesDialog>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
