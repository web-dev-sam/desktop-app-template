import type { AppError } from '../generated/bindings'

export type Answer<Value> =
  | { ok: true; value: Value }
  | { ok: false; message: string }

// tauri-specta exports no name for what a generated command resolves to.
type Generated<Value> =
  | { status: 'ok'; data: Value }
  | { status: 'error'; error: AppError }

const describeRefusal = (error: AppError): string => {
  switch (error.kind) {
    case 'workerStopped':
      return 'tempr stopped answering: restart it.'
    default:
      return error.kind satisfies never
  }
}

export const call = async <Value>(
  command: Promise<Generated<Value>>,
): Promise<Answer<Value>> => {
  try {
    const result = await command
    return result.status === 'ok'
      ? { ok: true, value: result.data }
      : { ok: false, message: describeRefusal(result.error) }
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error)
    return { ok: false, message: `tempr could not be reached: ${reason}` }
  }
}
