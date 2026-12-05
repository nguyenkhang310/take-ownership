import { AlertCircle } from './icons'
import { forwardRef, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes, useId } from 'react'
import { cx } from './ui'

export const inputClass = (invalid?: boolean) =>
  cx(
    'w-full rounded-xl bg-canvas px-4 text-[15px] text-midnight placeholder:text-faint outline-none transition',
    'hover:bg-rail/70 focus:bg-white focus:ring-2 focus:ring-cerulean',
    'disabled:cursor-not-allowed disabled:text-faint disabled:hover:bg-canvas',
    invalid && 'bg-raspberry-soft/70 ring-2 ring-raspberry hover:bg-raspberry-soft focus:ring-raspberry',
  )

export function FieldShell({
  label,
  error,
  hint,
  required,
  htmlFor,
  children,
}: {
  label: string
  error?: string
  hint?: ReactNode
  required?: boolean
  htmlFor?: string
  children: ReactNode
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-2 block text-[14px] font-medium">
        {label}
        {required && <span className="ml-0.5 text-raspberry-ink">*</span>}
      </label>
      {children}
      {error ? (
        <p id={htmlFor ? `${htmlFor}-error` : undefined} className="mt-2 flex items-center gap-1.5 text-[13px] font-medium text-raspberry-ink" role="alert">
          <AlertCircle className="size-3.5 shrink-0" />
          {error}
        </p>
      ) : (
        hint && <p className="mt-2 text-[13px] text-muted">{hint}</p>
      )}
    </div>
  )
}

type InputFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
  hint?: ReactNode
  suffix?: ReactNode
}

export const InputField = forwardRef<HTMLInputElement, InputFieldProps>(function InputField(
  { label, error, hint, required, suffix, className, id, ...rest },
  ref,
) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <FieldShell label={label} error={error} hint={hint} required={required} htmlFor={fieldId}>
      <div className="relative">
        <input
          ref={ref}
          id={fieldId}
          aria-invalid={!!error}
          aria-describedby={error ? `${fieldId}-error` : undefined}
          className={cx(inputClass(!!error), 'h-12', !!suffix && 'pr-12', className)}
          {...rest}
        />
        {suffix && (
          <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-[14px] text-muted">{suffix}</span>
        )}
      </div>
    </FieldShell>
  )
})

type TextareaFieldProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; error?: string; hint?: ReactNode }

export const TextareaField = forwardRef<HTMLTextAreaElement, TextareaFieldProps>(function TextareaField(
  { label, error, hint, required, className, id, ...rest },
  ref,
) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <FieldShell label={label} error={error} hint={hint} required={required} htmlFor={fieldId}>
      <textarea
        ref={ref}
        id={fieldId}
        aria-invalid={!!error}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        className={cx(inputClass(!!error), 'min-h-[104px] resize-y py-3 leading-relaxed', className)}
        {...rest}
      />
    </FieldShell>
  )
})
