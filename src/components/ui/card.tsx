import React from 'react';
import { cn } from '../../lib/utils/cn';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  large?: boolean;
  inset?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className,
  hover = false,
  large = false,
  inset = false,
  ...props
}) => (
  <div
    className={cn(
      'overflow-hidden rounded-2xl border border-[#E4EAE5] bg-white text-[#1F3027] shadow-[0_8px_28px_rgba(30,55,40,0.06)] transition-all duration-200',
      large && 'rounded-3xl',
      inset && 'bg-[#F7F9F7] shadow-none',
      hover && 'hover:-translate-y-0.5 hover:border-[#C9D8CD] hover:shadow-[0_14px_34px_rgba(30,55,40,0.10)]',
      className
    )}
    {...props}
  >
    {children}
  </div>
);

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, className, ...props }) => (
  <div className={cn('flex items-center justify-between gap-3 p-4 sm:p-5', className)} {...props}>{children}</div>
);

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({ children, className, ...props }) => (
  <h3 className={cn('text-base font-bold tracking-tight text-[#20382A] sm:text-lg', className)} {...props}>{children}</h3>
);

export const CardDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({ children, className, ...props }) => (
  <p className={cn('mt-1 text-xs leading-6 text-[#64766A] sm:text-sm', className)} {...props}>{children}</p>
);

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, className, ...props }) => (
  <div className={cn('px-4 pb-4 sm:px-5 sm:pb-5', className)} {...props}>{children}</div>
);

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, className, ...props }) => (
  <div className={cn('flex items-center justify-between gap-3 border-t border-[#EDF1ED] px-4 py-3 sm:px-5', className)} {...props}>{children}</div>
);
