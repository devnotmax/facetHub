import { useState, type ReactNode } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface AuthInputProps {
  mode?: 'login' | 'signup';
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  icon?: ReactNode;
  type?: React.HTMLInputTypeAttribute;
  id?: string;
  required?: boolean;
  autoComplete?: string;
  error?: string | null;
}

export const AuthInput = ({
  mode: _mode,
  value,
  onChange,
  placeholder,
  disabled,
  icon,
  type = 'text',
  id,
  required,
  autoComplete,
  error,
}: AuthInputProps) => {
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const hasError = Boolean(error);

  return (
    <div className="w-full">
      <div className="relative">
        {icon && (
          <div className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-foreground-muted">
            {icon}
          </div>
        )}

        <input
          id={id}
          type={isPassword && showPassword ? 'text' : type}
          required={required}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={hasError}
          aria-describedby={hasError ? `${id}-error` : undefined}
          className={`h-12 w-full rounded-lg border bg-background pr-11 text-sm text-foreground outline-none transition placeholder:text-foreground-faint focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50 ${
            icon ? 'pl-11' : 'pl-4'
          } ${
            hasError
              ? 'border-danger focus:border-danger focus:ring-danger/20'
              : 'border-border focus:border-primary focus:ring-primary/20'
          }`}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            disabled={disabled}
            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            className="absolute inset-y-0 right-3.5 flex items-center text-foreground-muted transition hover:text-foreground disabled:cursor-not-allowed"
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        )}
      </div>

      {hasError && <p className="mt-1 text-sm text-danger">{error}</p>}
    </div>
  );
};
