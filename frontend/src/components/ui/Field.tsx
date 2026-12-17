import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import { cn } from '../../lib/utils';

interface FieldProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

export const Field = ({
  label,
  htmlFor,
  hint,
  error,
  required,
  className,
  children,
}: FieldProps) => (
  <div className={cn('field', className)}>
    <label className="field-label" htmlFor={htmlFor}>
      {label}
      {required && <span className="field-required">*</span>}
    </label>
    {children}
    {error ? <p className="field-error">{error}</p> : hint ? <p className="field-hint">{hint}</p> : null}
  </div>
);

type InputProps = InputHTMLAttributes<HTMLInputElement>;
export const Input = ({ className, ...props }: InputProps) => (
  <input className={cn('input', className)} {...props} />
);

type SelectProps = SelectHTMLAttributes<HTMLSelectElement>;
export const Select = ({ className, children, ...props }: SelectProps) => (
  <select className={cn('input select', className)} {...props}>
    {children}
  </select>
);

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;
export const Textarea = ({ className, ...props }: TextareaProps) => (
  <textarea className={cn('input textarea', className)} {...props} />
);
