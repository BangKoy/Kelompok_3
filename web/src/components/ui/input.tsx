import * as React from "react";
import { cn } from "@/lib/format";

type FieldState = "default" | "valid" | "error";

const STATE_CLASSES: Record<FieldState, string> = {
  default:
    "border-slate-200 focus:border-[#EA580C] focus:ring-2 focus:ring-orange-500/20",
  valid:
    "border-[#16A34A] focus:border-[#16A34A] focus:ring-2 focus:ring-emerald-500/20",
  error:
    "border-[#DC2626] focus:border-[#DC2626] focus:ring-2 focus:ring-red-500/20",
};

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  state?: FieldState;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, state = "default", ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          "h-10 w-full rounded-xl border bg-white px-3 text-sm text-[#0F172A] placeholder:text-slate-400 outline-none transition-colors disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400",
          STATE_CLASSES[state],
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  state?: FieldState;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, state = "default", ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          "w-full rounded-xl border bg-white px-3 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 outline-none transition-colors disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400",
          STATE_CLASSES[state],
          className
        )}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";
