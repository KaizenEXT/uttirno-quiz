import type { Metadata } from "next";
import React from 'react'

export const metadata: Metadata = {
  alternates: { canonical: "/result" },
  robots: { index: false, follow: false },
};

const ResultPage = () => {
  return (
    <div>ResultPage</div>
  )
}

export default ResultPage