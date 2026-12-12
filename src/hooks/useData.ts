import { useSyncExternalStore } from 'react'
import { storageService } from '../services/storageService'

/** Memicu render ulang ketika data LocalStorage berubah. Panggil di komponen yang membaca service. */
export function useData(): number {
  return useSyncExternalStore(storageService.subscribe, storageService.getVersion)
}
