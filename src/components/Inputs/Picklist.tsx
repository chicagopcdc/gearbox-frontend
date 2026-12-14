import type { MatchFormFieldOption } from '../../model'
import MultiSelect from './MultiSelect'

type PicklistChangeEvent = {
  target: {
    name: string
    value: number[]
  }
}

type PicklistProps = {
  label?: string
  name: string
  options: MatchFormFieldOption[]
  value?: number[]
  disabled?: boolean
  className?: string
  onChange?(event: PicklistChangeEvent): void
}

function Picklist({
  label,
  name,
  options,
  value,
  disabled,
  className,
  onChange,
}: PicklistProps) {
  const selectedValueIds = new Set(
    (Array.isArray(value) ? value : []).map(Number)
  )

  const selectedOptions = options.filter((option) =>
    selectedValueIds.has(Number(option.value))
  )

  const handleChange = (nextOptions: MatchFormFieldOption[]) => {
    // Every newly selected option may exclude another; the last one selected wins.
    const newlySelected = nextOptions.filter(
      (option) => !selectedValueIds.has(Number(option.value))
    )
    let resolvedOptions = nextOptions
    for (const option of newlySelected) {
      const exclusiveRuleId = option.exclusive_rule_id
      if (exclusiveRuleId === undefined) continue
      resolvedOptions = resolvedOptions.filter(
        (o) =>
          Number(o.value) !== Number(exclusiveRuleId) ||
          newlySelected.indexOf(o) > newlySelected.indexOf(option)
      )
    }

    onChange?.({
      target: {
        name,
        value: resolvedOptions.map((option) => Number(option.value)),
      },
    })
  }

  return (
    <MultiSelect
      label={label}
      name={name}
      options={options}
      value={selectedOptions}
      disabled={disabled}
      className={className}
      onChange={handleChange}
      isCreatable={false}
      hasSelectAll={false}
      closeOnChangedValue={false}
    />
  )
}

export default Picklist
