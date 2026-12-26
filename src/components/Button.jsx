import { forwardRef } from 'react';

const variants = {
  primary: 'bg-accent text-on-solid hover:bg-accent-hover',
  danger: 'bg-danger text-on-solid hover:bg-danger-hover',
  quiet: 'border border-field-border hover:bg-field-border/20',
  quietDanger: 'border border-danger-text text-danger-text hover:bg-danger-text/10',
};

const Button = forwardRef(function Button({ variant = 'quiet', className = '', ...props }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      className={`min-h-11 min-w-11 shrink-0 rounded px-3 transition-colors duration-150 ${variants[variant]} ${className}`}
      {...props}
    />
  );
});

export default Button;
