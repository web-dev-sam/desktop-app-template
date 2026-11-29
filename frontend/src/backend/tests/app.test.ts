import { describe, expect, test } from 'vitest'

import { mockIPC } from '@tauri-apps/api/mocks'

import { getNameAndVersion } from '../app'

describe('getNameAndVersion', () => {
  test('answers the name and version Rust sends', async () => {
    mockIPC(command =>
      command === 'get_name_and_version'
        ? { name: 'tempr', version: '0.1.0' }
        : undefined,
    )

    expect(await getNameAndVersion()).toEqual({
      ok: true,
      value: { name: 'tempr', version: '0.1.0' },
    })
  })

  test('turns a refusal into a sentence', async () => {
    mockIPC(() => Promise.reject({ kind: 'workerStopped' }))

    expect(await getNameAndVersion()).toEqual({
      ok: false,
      message: 'tempr stopped answering: restart it.',
    })
  })

  test('turns a failed IPC into a sentence', async () => {
    mockIPC(() => Promise.reject(new Error('no window')))

    expect(await getNameAndVersion()).toEqual({
      ok: false,
      message: 'tempr could not be reached: no window',
    })
  })
})
