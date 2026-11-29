import { useAsyncState } from '@vueuse/core'

import { type Answer, type AppInfo, appInfo } from '../../backend'

/** Rust's answer about tempr itself; `undefined` while it is on its way. */
export const useAppInfo = () =>
  useAsyncState<Answer<AppInfo> | undefined>(appInfo, undefined).state
