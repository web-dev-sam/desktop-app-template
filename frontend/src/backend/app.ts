import { type NameAndVersion, commands } from '../generated/bindings'
import { type Answer, call } from './call'

export type { NameAndVersion }

export const getNameAndVersion = (): Promise<Answer<NameAndVersion>> =>
  call(commands.getNameAndVersion())
