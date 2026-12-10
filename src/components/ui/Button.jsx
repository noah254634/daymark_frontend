import React from "react";

const VARIANTS = {
    primary: "bg-[#111827] text-white hover:bg-black active:scale-[0.98]",
    savanna: "bg-[#d96b27] text-white hover:bg-[#b85418] active:scale-[0.98]",
    outline: "border border-[#111827]/20 text-[#111827] hover:bg-black/5 active:scale-[0.98]",
    ghost: "text-[#111827] hover:bg-black/5",
    danger: "bg-red-600 text-white hover:bg-red-700"
};

const SIZES = {
    sm: "px-3 py-1.5 text-xs font-medium rounded-sm",
    md: "px-4 py-2 text-sm font-medium rounded-sm",
    lg: "px-6 py-3 text-base font-medium rounded-sm"
};

export const Button = ({
    children,
    variant = "primary",
    size = "md",
    className = "",
    disabled = false,
    ...props
}) => {
    return (
        <button
            disabled={disabled}
            className={`inline-flex items-center justify-center transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
};

export default Button;
