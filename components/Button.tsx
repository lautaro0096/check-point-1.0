import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'safety';
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  isLoading,
  disabled,
  ...props 
}) => {
  
  // Base: Looks like a piece of tape or label stuck on paper
  const baseStyles = "font-hand font-bold relative inline-flex items-center justify-center transition-transform active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed select-none shadow-tape";
  
  // Slight rotation randomization to make it look "stuck on by hand"
  // We can't random in pure class strings easily without hydration issues, so we stick to fixed slight tilts
  
  const variants = {
    // Green Marker on Masking Tape
    primary: "bg-[#d4edda] text-[#155724] border-l-4 border-[#c3e6cb] -rotate-1 hover:rotate-0",
    
    // Blue Pen / Neutral Label
    secondary: "bg-[#e2e3e5] text-[#383d41] border-l-4 border-[#d6d8db] rotate-1 hover:rotate-0",
    
    // Red Marker / Warning Label
    danger: "bg-[#f8d7da] text-[#721c24] border-l-4 border-[#f5c6cb] rotate-1 hover:rotate-0",
    
    // Yellow Dymo Label / Safety
    safety: "bg-[#fff3cd] text-[#856404] border-l-4 border-[#ffeeba] -rotate-1 hover:rotate-0",

    // Ghost: Just handwriting
    ghost: "bg-transparent text-slate-600 border-none shadow-none hover:text-slate-900 underline decoration-wavy decoration-slate-300"
  };

  const sizes = {
    sm: "px-2 py-1 text-sm",
    md: "px-4 py-2 text-base",
    lg: "px-6 py-3 text-lg",
    xl: "px-8 py-4 text-xl w-full",
    "2xl": "p-6 text-2xl w-full h-full flex-col gap-2"
  };

  return (
    <button 
      type="button" 
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {/* Tape texture overlay effect */}
      {variant !== 'ghost' && (
        <span className="absolute inset-0 bg-white opacity-10 pointer-events-none"></span>
      )}
      
      {isLoading ? (
        <span className="flex items-center gap-2">
           <span className="animate-spin text-xl">↺</span>
           <span>Escribiendo...</span>
        </span>
      ) : children}
    </button>
  );
};