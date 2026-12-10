import React from "react";

const VARIANTS = {
    savanna: "bg-[#d96b27]/10 text-[#d96b27] border-[#d96b27]/20",
    breaking: "bg-red-600 text-white border-red-600 font-bold tracking-wider animate-pulse",
    dark: "bg-[#111827] text-white border-[#111827]",
    muted: "bg-gray-100 text-gray-700 border-gray-200"
};

export const Badge = ({ children, variant = "savanna", className = "" }) => {
    return (
        <span
            className={`inline-flex items-center px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider border rounded-xs ${VARIANTS[variant] || VARIANTS.savanna} ${className}`}
        >
            {children}
        </span>
    );
};

export default Badge;
