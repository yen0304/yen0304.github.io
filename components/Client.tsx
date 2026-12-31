"use client";

export function PrintButton() {
  return <button className="btn quiet" onClick={() => window.print()}>列印或存成 PDF</button>;
}
