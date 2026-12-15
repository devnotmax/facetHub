import { useEffect, useState, type FormEvent } from 'react';
import { loginRequestSchema, type AuthUser } from '@facet/shared';
import { X, LogIn, UserPlus, Mail, Lock, ArrowRight } from 'lucide-react';
import { ApiError } from '@/services/api';
import { login } from '@/services/auth';
import { AuthInput } from './AuthInput';
import { AuthLabel } from './AuthLabel';
import { Check, Circle } from 'lucide-react';

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (user: AuthUser) => void;
  mode: 'login' | 'signup';
}

export function LoginModal({ open, onClose, onSuccess, mode }: LoginModalProps) {
  const [activeMode, setActiveMode] = useState<'login' | 'signup'>(mode);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const passwordRequirements = [
    {
      label: 'Al menos 8 caracteres',
      met: password.length >= 8,
    },
    {
      label: 'Al menos una letra mayúscula',
      met: /[A-Z]/.test(password),
    },
    {
      label: 'Al menos una letra minúscula',
      met: /[a-z]/.test(password),
    },
    {
      label: 'Al menos un número',
      met: /\d/.test(password),
    },
  ];

  const isPasswordValid = passwordRequirements.every((req) => req.met);
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
  }>({});

  useEffect(() => {
    if (open) {
      setActiveMode(mode);
      setError(null);
      setFieldErrors({});
    }
  }, [open, mode]);

  if (!open) return null;

  const isLogin = activeMode === 'login';

  function handleModeChange(newMode: 'login' | 'signup') {
    setActiveMode(newMode);
    setError(null);
    setFieldErrors({});
    setEmail('');
    setPassword('');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isPasswordValid) {
      setFieldErrors((prev) => ({
        ...prev,
        password: 'La contraseña no cumple con todos los requisitos.',
      }));

      return;
    }

    setError(null);
    setFieldErrors({});

    if (isLogin) {
      const parsed = loginRequestSchema.safeParse({ email, password });
      if (!parsed.success) {
        const nextErrors: { email?: string; password?: string } = {};
        for (const issue of parsed.error.issues) {
          const field = issue.path[0];
          if (field === 'email' && !nextErrors.email) nextErrors.email = issue.message;
          if (field === 'password' && !nextErrors.password) nextErrors.password = issue.message;
        }
        setFieldErrors(nextErrors);
        return;
      }

      setSubmitting(true);
      try {
        const user = await login(parsed.data);

        setEmail('');
        setPassword('');
        setFieldErrors({});
        onSuccess(user);
      } catch (err) {
        if (err instanceof ApiError && err.fieldErrors) {
          setFieldErrors({
            email: err.fieldErrors.email,
            password: err.fieldErrors.password,
          });
        } else {
          setError(err instanceof Error ? err.message : 'Ocurrió un error inesperado.');
        }
      } finally {
        setSubmitting(false);
      }
    } else {
      // TODO: Conectar vista de registro con register() de @/services/auth
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-md"
    >
      <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-border bg-surface p-6 shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-sm font-medium text-primary">
              {isLogin ? '¡Qué bueno verte de nuevo!' : '¡Sumate a la comunidad de FacetHub!'}
            </span>
            <h2 id="login-modal-title" className="mt-1.5 text-2xl font-bold text-foreground">
              {isLogin ? 'Iniciá sesión' : 'Crear una cuenta'}
            </h2>

            <p className="mt-1 text-sm text-foreground-muted">
              {isLogin
                ? 'Ingresá para continuar con tus materias y recursos.'
                : 'Unite para guardar materias y compartir material.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="rounded-lg p-1.5 text-foreground-muted hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        {/* Mode Toggle */}
        <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-muted p-1.5">
          <button
            type="button"
            onClick={() => handleModeChange('login')}
            aria-pressed={isLogin}
            className={`flex h-10 items-center justify-center gap-2 rounded-lg text-sm font-medium transition ${
              isLogin
                ? 'bg-surface text-foreground shadow-sm'
                : 'text-foreground-muted hover:text-foreground'
            }`}
          >
            <LogIn className="size-4" />
            Iniciar sesión
          </button>

          <button
            type="button"
            onClick={() => handleModeChange('signup')}
            aria-pressed={!isLogin}
            className={`flex h-10 items-center justify-center gap-2 rounded-lg text-sm font-medium transition ${
              !isLogin
                ? 'bg-surface text-foreground shadow-sm'
                : 'text-foreground-muted hover:text-foreground'
            }`}
          >
            <UserPlus className="size-4" />
            Registrarse
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          {/* Login View */}
          {isLogin && (
            <div className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <AuthLabel htmlFor="login-email" className="mt-0 mb-0">
                  Correo electrónico
                </AuthLabel>
                <AuthInput
                  mode="login"
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(value) => {
                    setEmail(value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }
                  }}
                  placeholder="nombre@ejemplo.com"
                  icon={<Mail size={16} />}
                  error={fieldErrors.email}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <AuthLabel htmlFor="login-password" className="mt-0 mb-0">
                    Contraseña
                  </AuthLabel>
                  <a
                    href="#"
                    onClick={(e) => e.preventDefault()}
                    className="text-xs font-medium text-primary transition hover:text-primary-hover"
                  >
                    ¿Olvidaste tu contraseña?
                  </a>
                </div>
                <AuthInput
                  mode="login"
                  id="login-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(value) => {
                    setPassword(value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: undefined }));
                    }
                  }}
                  placeholder="Mínimo 8 caracteres"
                  icon={<Lock size={16} />}
                  error={fieldErrors.password}
                />
              </div>
            </div>
          )}

          {/* Signup View */}
          {!isLogin && (
            <div className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <AuthLabel htmlFor="signup-name" className="mt-0 mb-0">
                  Nombre y apellido
                </AuthLabel>
                <AuthInput
                  mode="signup"
                  id="signup-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(value) => {
                    setName(value);
                    if (fieldErrors.name) {
                      setFieldErrors((prev) => ({ ...prev, name: undefined }));
                    }
                  }}
                  placeholder="Tu nombre"
                  icon={<UserPlus size={16} />}
                  error={fieldErrors.name}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <AuthLabel htmlFor="signup-email" className="mt-0 mb-0">
                  Correo electrónico
                </AuthLabel>
                <AuthInput
                  mode="signup"
                  id="signup-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(value) => {
                    setEmail(value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }
                  }}
                  placeholder="nombre@ejemplo.com"
                  icon={<Mail size={16} />}
                  error={fieldErrors.email}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <AuthLabel htmlFor="signup-password" className="mt-0 mb-0">
                  Contraseña
                </AuthLabel>

                <AuthInput
                  mode="signup"
                  id="signup-password"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={password}
                  onChange={(value) => {
                    setPassword(value);

                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        password: undefined,
                      }));
                    }
                  }}
                  placeholder="Creá una contraseña"
                  icon={<Lock size={16} />}
                  error={fieldErrors.password}
                />

                {/* Password requirements */}
                <div className="mt-1 space-y-2">
                  <p className="text-xs font-medium text-foreground-muted">
                    Tu contraseña debe contener:
                  </p>

                  <div className="grid grid-cols-1 gap-2">
                    {passwordRequirements.map((requirement) => (
                      <div
                        key={requirement.label}
                        className={`flex items-center gap-2 text-xs transition-colors ${
                          requirement.met ? 'text-success' : 'text-foreground-muted'
                        }`}
                      >
                        {requirement.met ? (
                          <Check size={14} strokeWidth={2.5} />
                        ) : (
                          <Circle size={14} />
                        )}

                        <span>{requirement.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div role="alert" className="px-3 py-2 text-sm text-danger">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="pt-2 space-y-3">
            <button
              type="submit"
              disabled={submitting}
              className="flex h-11 w-full items-center justify-center gap-3 rounded-xl bg-primary px-5 text-sm font-medium text-on-primary transition hover:bg-primary-hover disabled:opacity-60"
            >
              {submitting ? 'Procesando...' : isLogin ? 'Ingresar a FacetHub' : 'Crear mi cuenta'}
              {submitting ? null : <ArrowRight size={16} />}
            </button>

            <div className="relative flex items-center py-1">
              <div className="flex-1 border-t border-border" />
              <span className="px-3 text-xs font-medium text-foreground-faint">o</span>
              <div className="flex-1 border-t border-border" />
            </div>

            <button
              type="button"
              className="flex h-11 w-full items-center justify-center gap-3 rounded-xl border border-border bg-background px-5 text-sm font-medium text-foreground transition hover:bg-muted"
            >
              <svg className="size-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              <span>Continuar con Google</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
