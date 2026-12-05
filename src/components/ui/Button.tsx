import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'default' | 'primary' | 'ghost' | 'danger';
export type ButtonSize = 'md' | 'sm';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconOnly?: boolean;
  children: ReactNode;
}

export function Button({
  variant = 'default',
  size = 'md',
  iconOnly = false,
  className = '',
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  const variantClass = variant === 'default' ? '' : `btn-${variant}`;
  const sizeClass = size === 'sm' ? 'btn-sm' : '';
  const iconClass = iconOnly ? 'btn-icon' : '';

  return (
    <button
      type={type}
      className={`btn ${variantClass} ${sizeClass} ${iconClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
