import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from "react";
import { cn } from "../../lib/utils";
export const Input = forwardRef(function Input({ className, ...props }, ref) {
    return (_jsx("input", { ref: ref, className: cn("block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200", className), ...props }));
});
