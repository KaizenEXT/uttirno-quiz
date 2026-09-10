"use client";

import { useEffect, useState } from "react";
import { PiCaretDoubleUp } from "react-icons/pi";

export default function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const updateVisibility = () => {
      setIsVisible(window.scrollY > 150);
    };

    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });

    return () => window.removeEventListener("scroll", updateVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!isVisible) {
    return null;
  }

  return (
    <button
      type="button"
      aria-label="Scroll to top"
      title="Scroll to top"
      onClick={scrollToTop}
      className="fixed bottom-5 left-1/2 z-50 flex size-11 -translate-x-1/2 items-center justify-center rounded-full border border-border bg-primary text-primary-foreground shadow-lg transition hover:bg-primary/80 focus-visible:ring-3 focus-visible:ring-ring/50 sm:bottom-6"
    >
      <PiCaretDoubleUp aria-hidden="true" className="size-5" />
    </button>
  );
}