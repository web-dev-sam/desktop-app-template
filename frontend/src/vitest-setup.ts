import { afterEach } from 'vitest'

import { clearMocks } from '@tauri-apps/api/mocks'
import { cleanup } from '@testing-library/vue'

afterEach(() => {
  cleanup()
  clearMocks()
})
