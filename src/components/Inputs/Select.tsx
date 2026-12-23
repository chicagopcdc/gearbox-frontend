import type React from 'react'
import type { MatchFormFieldOption } from '../../model'

type SelectProps = {
  label?: string | React.ReactNode
  name?: string
  options: MatchFormFieldOption[]
  placeholder?: string
  disabled?: boolean
  required?: boolean
  readOnly?: boolean
  value?: any
  onChange?: React.ChangeEventHandler<HTMLSelectElement>
}

function getDescription(options: MatchFormFieldOption[], currentValue: any) {
  for (const { value, description } of options)
    if (value === currentValue) return description
}

function Select({
  label,
  name,
  options,
  placeholder,
  value,
  disabled = false,
  readOnly,
  onChange,
  ...attrs
}: SelectProps) {
  const description = getDescription(options, value)

  const baseClassName = 'flex flex-col'
  const disabledClassName = `${baseClassName} text-gray-400`
  const className = disabled ? disabledClassName : baseClassName

  const baseInputClassName =
    'rounded-none border border-solid border-black p-1 w-full'
  const disabledInputClassName = `${baseInputClassName} cursor-not-allowed bg-gray-200 border-gray-400`
  const selectAttrs = {
    ...attrs,
    className:
      disabled || readOnly ? disabledInputClassName : baseInputClassName,
    disabled,
    id: name,
    name,
    // allow controlled select to "clear"
    value: onChange === undefined || value !== undefined ? value : '',
    style: { minWidth: '200px' },
  }
  return (
    <div className={className}>
      {label && (
        <label className="mb-1" htmlFor={name || ''}>
          {label}
        </label>
      )}
      <select
        {...selectAttrs}
        onChange={(e) => {
          if (onChange) {
            const valueAsNumber = Number(e.target.value)
            const isValidNumber =
              e.target.value.trim() !== '' && Number.isFinite(valueAsNumber)
            onChange({
              target: {
                name,
                value: isValidNumber ? valueAsNumber : e.target.value,
                options: e.target.options,
                selectedIndex: e.target.selectedIndex,
              },
            } as React.ChangeEvent<HTMLSelectElement>)
          }
        }}
      >
        {placeholder && (
          <option value="" hidden>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {description && (
        <div className="text-gray-400 text-sm italic pt-1">{description}</div>
      )}
    </div>
  )
}

export default Select
