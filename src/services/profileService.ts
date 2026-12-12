import type { PublicUser } from '../types'
import { authService } from './authService'

export const profileService = {
  update(userId: string, patch: { name: string; bio: string; avatarTone: number }): PublicUser {
    return authService.updateUser(userId, { name: patch.name.trim(), bio: patch.bio.trim(), avatarTone: patch.avatarTone })
  },
}
