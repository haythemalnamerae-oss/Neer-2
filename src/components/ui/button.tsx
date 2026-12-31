import React from 'react';
import { cn } from '../../lib/utils/cn';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'success' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  className,
  variant = 'primary',
  size = 'md',
  icon,
  disabled,
  type = 'button',
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center gap-2 rounded-xl border font-semibold tracking-normal transition-all duration-200 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C58A9F] disabled:cursor-not-allowed disabled:opacity-50 active:translate-y-px';
  const variants = {
    primary: 'border-transparent bg-[#2A443B] text-white shadow-sm hover:bg-[#355747]',
    secondary: 'border-[#D8E2DB] bg-white text-[#294638] hover:bg-[#F3F7F4]',
    outline: 'border-[#C8D5CC] bg-transparent text-[#355747] hover:bg-[#EFF4F0]',
    danger: 'border-transparent bg-[#FCEDEC] text-[#963E3B] hover:bg-[#F8DEDC]',
    success: 'border-transparent bg-[#E5F4EC] text-[#216343] hover:bg-[#D5EBDD]',
    ghost: 'border-transparent bg-transparent text-[#456452] hover:bg-[#EDF3EF]',
  };
  const sizes = {
    sm: 'min-h-9 px-3.5 py-2 text-xs',
    md: 'min-h-11 px-4 py-2.5 text-sm',
    lg: 'min-h-12 px-5 py-3 text-sm sm:text-base',
  };

  return (
    <button
      type={type}
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      disabled={disabled}
      {...props}
    >
      {icon && <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center [&>svg]:h-4 [&>svg]:w-4">{icon}</span>}
      {children}
    </button>
  );
};
