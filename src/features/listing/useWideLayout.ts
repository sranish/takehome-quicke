import { useMediaQuery } from '@/hooks/useMediaQuery'

export function useWideLayout(): boolean {
  return useMediaQuery('(width >= 900px)')
}
