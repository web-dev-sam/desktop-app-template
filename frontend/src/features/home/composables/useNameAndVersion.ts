import { useAsyncState } from '@vueuse/core'

import {
  type Answer,
  type NameAndVersion,
  getNameAndVersion,
} from '../../../backend'

export const useNameAndVersion = () =>
  useAsyncState<Answer<NameAndVersion> | undefined>(
    getNameAndVersion,
    undefined,
  ).state
