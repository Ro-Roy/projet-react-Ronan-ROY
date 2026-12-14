import { useEffect, useRef, useState } from 'react'
import { errorMessage } from '../api/client'

type State<T> = { data?: T; error?: string; loading: boolean }

export function useRemote<T>(load: () => Promise<T>) {
  const [revision, setRevision] = useState(0)
  const [result, setResult] = useState<{ load: typeof load; revision: number; state: State<T> }>()
  const reload = () => setRevision((value) => value + 1)

  useEffect(() => {
    let current = true
    load().then(
      (data) => { if (current) setResult({ load, revision, state: { data, loading: false } }) },
      (error: unknown) => {
        if (current) setResult({ load, revision, state: { error: errorMessage(error), loading: false } })
      },
    )
    return () => { current = false }
  }, [load, revision])

  const state = result?.load === load && result.revision === revision ? result.state : { loading: true }
  return { ...state, reload }
}

export function useAction() {
  const running = useRef(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string>()
  const [success, setSuccess] = useState<string>()

  async function run<T>(action: () => Promise<T>, done?: (result: T) => void, message?: string) {
    if (running.current) return
    running.current = true
    setPending(true)
    setError(undefined)
    setSuccess(undefined)
    try {
      const result = await action()
      done?.(result)
      setSuccess(message)
    } catch (error) {
      setError(errorMessage(error))
    } finally {
      running.current = false
      setPending(false)
    }
  }

  return { run, pending, error, success }
}
