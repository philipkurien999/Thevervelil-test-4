import type { ReactNode } from 'react'

interface ButtonProps {
  children: ReactNode
  type?: 'button' | 'submit' | 'reset'
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  loading?: boolean
  className?: string
  onClick?: () => void
}

export function Button({ 
  children, 
  type = 'button', 
  variant = 'primary', 
  size = 'md',
  disabled = false,
  loading = false,
  className = '',
  onClick 
}: ButtonProps) {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0a0f1a]'
  
  const variants = {
    primary: 'bg-[#d4af37] text-[#0a0f1a] hover:bg-[#e8c85a] focus:ring-[#d4af37]',
    secondary: 'bg-[#141d2b] text-[#e8e8e8] hover:bg-[#1e2d3d] focus:ring-[#2d5a8a]',
    outline: 'border border-[#2d5a8a] text-[#2d5a8a] hover:bg-[#2d5a8a]/10 focus:ring-[#2d5a8a]',
    ghost: 'text-[#9ca3af] hover:text-[#e8e8e8] hover:bg-[#141d2b] focus:ring-[#2d5a8a]'
  }

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base'
  }

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${disabled || loading ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
    >
      {loading && (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      )}
      {children}
    </button>
  )
}

interface InputProps {
  label?: string
  type?: string
  name?: string
  value: string
  placeholder?: string
  required?: boolean
  error?: string
  className?: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
}

export function Input({ label, type = 'text', name, value, placeholder, required, error, className, onChange }: InputProps) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={name} className="block text-sm font-medium text-[#9ca3af] mb-1.5">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <input
        type={type}
        id={name}
        name={name}
        value={value}
        placeholder={placeholder}
        required={required}
        onChange={onChange}
        className={`w-full px-4 py-2.5 bg-[#141d2b] border rounded-lg text-[#e8e8e8] placeholder-[#6b7280] focus:outline-none focus:ring-2 focus:ring-[#2d5a8a] transition-colors ${
          error ? 'border-red-500' : 'border-[#2d3a4d]'
        }`}
      />
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  )
}

interface SelectProps {
  label?: string
  name?: string
  value: string
  options: { value: string; label: string }[]
  placeholder?: string
  required?: boolean
  error?: string
  className?: string
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void
  disabled?: boolean
}

export function Select({ label, name, value, options, placeholder, required, error, className, onChange, disabled }: SelectProps) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={name} className="block text-sm font-medium text-[#9ca3af] mb-1.5">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <select
        id={name}
        name={name}
        value={value}
        required={required}
        disabled={disabled}
        onChange={onChange}
        className={`w-full px-4 py-2.5 bg-[#141d2b] border rounded-lg text-[#e8e8e8] focus:outline-none focus:ring-2 focus:ring-[#2d5a8a] transition-colors appearance-none ${
          error ? 'border-red-500' : 'border-[#2d3a4d]'
        }`}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  )
}

interface TextareaProps {
  label: string
  name: string
  value: string
  placeholder?: string
  required?: boolean
  error?: string
  className?: string
  rows?: number
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
}

export function Textarea({ label, name, value, placeholder, required, error, className, rows = 3, onChange }: TextareaProps) {
  return (
    <div className={className}>
      <label htmlFor={name} className="block text-sm font-medium text-[#9ca3af] mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <textarea
        id={name}
        name={name}
        value={value}
        placeholder={placeholder}
        required={required}
        rows={rows}
        onChange={onChange}
        className={`w-full px-4 py-2.5 bg-[#141d2b] border rounded-lg text-[#e8e8e8] placeholder-[#6b7280] focus:outline-none focus:ring-2 focus:ring-[#2d5a8a] transition-colors resize-none ${
          error ? 'border-red-500' : 'border-[#2d3a4d]'
        }`}
      />
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  )
}

interface CardProps {
  children: ReactNode
  className?: string
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <div className={`bg-[#141d2b] border border-[#2d3a4d] rounded-xl p-6 ${className}`}>
      {children}
    </div>
  )
}
