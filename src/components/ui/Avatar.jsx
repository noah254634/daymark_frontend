import React from "react";

export const Avatar = ({ src, alt = "Author", name = "", size = "md", className = "" }) => {
    const sizeClasses = {
        sm: "w-7 h-7 text-xs",
        md: "w-9 h-9 text-sm",
        lg: "w-12 h-12 text-base",
        xl: "w-16 h-16 text-lg"
    }[size] || "w-9 h-9 text-sm";

    const initials = name
        ? name
            .split(" ")
            .map((n) => n[0])
            .slice(0, 2)
            .join("")
            .toUpperCase()
        : "?";

    if (src) {
        return (
            <img
                src={src}
                alt={alt}
                className={`${sizeClasses} rounded-full object-cover border border-black/10 shrink-0 ${className}`}
            />
        );
    }

    return (
        <div
            className={`${sizeClasses} rounded-full bg-[#111827] text-white flex items-center justify-center font-semibold shrink-0 ${className}`}
        >
            {initials}
        </div>
    );
};

export default Avatar;
