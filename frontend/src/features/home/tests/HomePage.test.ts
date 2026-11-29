import { describe, expect, test } from 'vitest'

import { mockIPC } from '@tauri-apps/api/mocks'
import { render, screen } from '@testing-library/vue'

import HomePage from '../HomePage.vue'

describe('HomePage', () => {
  test('shows tempr and its version from Rust', async () => {
    mockIPC(command =>
      command === 'get_name_and_version'
        ? { name: 'tempr', version: '0.1.0' }
        : undefined,
    )
    render(HomePage)

    expect(screen.getByRole('heading', { name: 'tempr' })).toBeTruthy()
    expect(await screen.findByText('Version 0.1.0')).toBeTruthy()
  })

  test('shows that it is asking while Rust has not answered', () => {
    mockIPC(() => new Promise(() => {}))
    render(HomePage)

    expect(
      screen.getByRole('status', { name: 'Asking for the version' }),
    ).toBeTruthy()
  })

  test("shows Rust's refusal as a sentence", async () => {
    mockIPC(() => Promise.reject({ kind: 'workerStopped' }))
    render(HomePage)

    expect((await screen.findByRole('alert')).textContent?.trim()).toBe(
      'tempr stopped answering: restart it.',
    )
  })
})
