import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from "react";
import { cn } from "../../lib/utils";
export const Select = forwardRef(function Select({ className, children, ...props }, ref) {
    return (_jsx("select", { ref: ref, className: cn("block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200", className), ...props, children: children }));
});
