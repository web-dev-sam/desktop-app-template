import { type AppInfo, commands } from '../generated/bindings'
import { type Answer, call } from './call'

export type { AppInfo }

/** tempr's name and version, as Rust knows them. */
export const appInfo = (): Promise<Answer<AppInfo>> => call(commands.appInfo())
