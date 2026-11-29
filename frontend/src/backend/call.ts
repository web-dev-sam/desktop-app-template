/** The door to Rust: `call` waits for a generated command and reads a refusal as a sentence for the
 *  person. */
import type { AppError } from '../generated/bindings'

/** A command's result, or why there is none, as one sentence to show. */
export type Answer<T> = { ok: true; value: T } | { ok: false; message: string }

/** What a generated command resolves to (tauri-specta exports no name for it). */
type Generated<T> =
  | { status: 'ok'; data: T }
  | { status: 'error'; error: AppError }

/** One sentence per refusal; a new `AppError` kind fails the typecheck here until it has one. */
const describe = (error: AppError): string => {
  switch (error.kind) {
    case 'workerStopped':
      return 'tempr stopped answering: restart it.'
    default:
      return error.kind satisfies never
  }
}

/** Waits for `command`. A refusal, or a failure of the IPC itself (which the generated code throws),
 *  becomes a sentence. */
export const call = async <T>(
  command: Promise<Generated<T>>,
): Promise<Answer<T>> => {
  try {
    const result = await command
    return result.status === 'ok'
      ? { ok: true, value: result.data }
      : { ok: false, message: describe(result.error) }
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error)
    return { ok: false, message: `tempr could not be reached: ${reason}` }
  }
}
