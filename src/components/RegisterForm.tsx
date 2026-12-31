import { useEffect, useState } from 'react'
import LinkExternal from './LinkExternal'
import Button from './Inputs/Button'
import Field from './Inputs/Field'
import type {
  RegisterFormFieldConfig,
  RegisterDocument,
  RegisterInput,
} from '../model'

export type RegisterFormProps = {
  docsToBeReviewed: RegisterDocument[]
  onRegister: (input: RegisterInput) => Promise<void>
}

type RegisterUserInput = Omit<RegisterInput, 'reviewStatus' | 'accessCde'>

function RegisterForm({ docsToBeReviewed, onRegister }: RegisterFormProps) {
  const [error, setError] = useState(null as Error | null)

  const userFieldsConfig: RegisterFormFieldConfig[] = [
    {
      type: 'text',
      name: 'firstName',
      label: 'First name',
      required: true,
    },
    {
      type: 'text',
      name: 'lastName',
      label: 'Last name',
      required: true,
    },
    {
      type: 'text',
      name: 'institution',
      label: 'Institution',
      required: true,
    },
    {
      type: 'select',
      name: 'role',
      label: 'Role',
      required: true,
      placeholder: 'Select your role...',
      options: [
        {
          value: 'physician',
          label: 'Physician',
        },
        {
          value: 'physician-assistant',
          label: 'Physician Assistant',
        },
        {
          value: 'nurse',
          label: 'Nurse',
        },
        {
          value: 'research-assistant',
          label: 'Research Assistant',
        },
        {
          value: 'other',
          label: 'Other',
        },
      ],
    },
    {
      type: 'text',
      name: 'roleOther',
      label: 'Type in your role',
      required: true,
    },
  ]
  const initialUser: RegisterUserInput = {
    firstName: '',
    lastName: '',
    institution: '',
    role: '',
    roleOther: '',
  }
  const [showRoleOther, setShowRoleOther] = useState(false)
  function handleUserChange(e: React.ChangeEvent<HTMLFormElement>) {
    if (e.target.name === 'role') setShowRoleOther(e.target.value === 'other')
  }

  const reviewStatusFieldsConfig: RegisterFormFieldConfig[] = []
  const initialReviewStatus: RegisterInput['reviewStatus'] = {}
  for (const { id, name, formatted, required, version } of docsToBeReviewed) {
    reviewStatusFieldsConfig.push({
      type: 'checkbox',
      name: `reviewStatus.${id}`,
      label: (
        <>
          I have read and agree to the{' '}
          <LinkExternal className="underline text-primary" to={formatted}>
            {name}
          </LinkExternal>
          {version ? ` (v${version})` : null}
        </>
      ),
      required,
    })

    initialReviewStatus[id] = false
  }

  const accessCodePattern =
    window.RUNTIME_CONFIG?.ACCESS_CODE || import.meta.env.REACT_APP_ACCESS_CODE
  let accessCodeFieldConfig: RegisterFormFieldConfig | undefined = undefined
  if (accessCodePattern)
    accessCodeFieldConfig = {
      type: 'text',
      name: 'accessCode',
      label: 'Access code',
      required: true,
      pattern: accessCodePattern,
    }
  const [accessCode, setAccessCode] = useState('')
  const [isAccessCodeInvalid, setIsAccessCodeInvalid] = useState(false)
  function handleAccessCodeChange(e: React.ChangeEvent<HTMLInputElement>) {
    setAccessCode(e.target.value)
    // the access code setting is a regular expression, not a literal value
    setIsAccessCodeInvalid(e.target.validity.patternMismatch)
  }

  const [isSubmitting, setIsSubmitting] = useState(false)
  useEffect(() => () => setIsSubmitting(false), [])
  function handleSubmit(e: React.SyntheticEvent) {
    e.preventDefault()
    setError(null)

    const user = { ...initialUser }
    const reviewStatus = { ...initialReviewStatus }
    const formData = new FormData(e.target as HTMLFormElement)
    for (const [k, v] of formData.entries())
      if (k !== 'accessCode')
        if (k.startsWith('reviewStatus')) {
          const id = Number(k.split('.')[1])
          reviewStatus[id] = v === 'on'
        } else {
          user[k as keyof RegisterUserInput] = v as string
        }

    setIsSubmitting(true)
    const { role, roleOther, ...rest } = user
    onRegister({
      reviewStatus,
      role: role === 'other' && roleOther !== undefined ? roleOther : role,
      ...rest,
    }).catch((err) => {
      setError(err instanceof Error ? err : new Error(String(err)))
      setIsSubmitting(false)
    })
  }

  return (
    <form onSubmit={handleSubmit} onChange={handleUserChange}>
      {error && (
        <div
          role="alert"
          className="rounded bg-red-50 border border-red-200 text-red-700 p-4 mb-4"
        >
          Something went wrong: {error.message} Please try again.
        </div>
      )}
      {userFieldsConfig.map(
        (fieldConfig) =>
          (fieldConfig.name !== 'roleOther' || showRoleOther) && (
            <div className="my-4" key={fieldConfig.name}>
              <Field config={fieldConfig} />
            </div>
          )
      )}
      {reviewStatusFieldsConfig.map((fieldConfig) => (
        <div className="my-4" key={fieldConfig.name}>
          <Field config={fieldConfig} />
        </div>
      ))}
      {accessCodeFieldConfig !== undefined && (
        <div className="my-4" key={accessCodeFieldConfig.name}>
          <Field
            config={accessCodeFieldConfig}
            value={accessCode}
            onChange={handleAccessCodeChange}
          />
          {isAccessCodeInvalid && (
            <div className="text-red-400 text-sm italic">
              Invalid access code!
            </div>
          )}
        </div>
      )}
      <div className="flex flex-wrap justify-center mt-8">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Registering...' : 'Register'}
        </Button>
      </div>
    </form>
  )
}

export default RegisterForm
