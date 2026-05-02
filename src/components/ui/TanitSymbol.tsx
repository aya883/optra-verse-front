import * as React from "react";
import { cn } from "@/lib/utils";

interface TanitSymbolProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
}

export default function TanitSymbol({ className, ...props }: TanitSymbolProps) {
  return (
    <svg
      viewBox="0 0 100 130"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("inline-block", className)}
      aria-label="Tanit symbol"
      {...props}
    >
      {/* Head — circle */}
      <circle cx="50" cy="20" r="13" stroke="currentColor" strokeWidth="5" />
      {/* Neck */}
      <line x1="50" y1="33" x2="50" y2="52" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      {/* Arms — horizontal bar */}
      <line x1="14" y1="52" x2="86" y2="52" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      {/* Body — triangle */}
      <polygon points="50,118 14,52 86,52" fill="currentColor" opacity="0.85" />
    </svg>
  );
}
