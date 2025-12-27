import { jsx as _jsx } from "react/jsx-runtime";
import { Slot } from "@radix-ui/react-slot";
import { forwardRef } from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils";
const buttonStyles = cva("inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 disabled:cursor-not-allowed", {
    variants: {
        variant: {
            solid: "bg-amber-500 text-slate-900 hover:bg-amber-400 focus-visible:outline-amber-300",
            ghost: "text-slate-100 hover:bg-slate-800 focus-visible:outline-slate-300",
            outline: "border border-slate-500 text-slate-100 hover:bg-slate-800 focus-visible:outline-amber-300",
            danger: "bg-danger text-white hover:bg-rose-700 focus-visible:outline-rose-700",
        },
        size: {
            sm: "h-8 px-3",
            md: "h-10 px-4",
            lg: "h-11 px-5 text-base",
        },
    },
    defaultVariants: {
        variant: "solid",
        size: "md",
    },
});
export const Button = forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return _jsx(Comp, { ref: ref, className: cn(buttonStyles({ variant, size, className })), ...props });
});
Button.displayName = "Button";
