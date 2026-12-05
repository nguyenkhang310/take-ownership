import { useQuery } from '@tanstack/react-query'
import { api } from '../api'

/** Delivery policy copy comes from metadata; this hook never calculates a fee. */
export function useShippingPolicy() {
  const { data } = useQuery({ queryKey: ['meta'], queryFn: api.getMeta, staleTime: 60_000 })
  return data?.shipping
}
