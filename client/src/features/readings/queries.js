import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { readingsApi } from '../../api/endpoints'
import { SLOT_BY_KEY } from '../../lib/constants'

/** Query keys in one place so invalidation can never miss a cache. */
export const keys = {
  day: (date) => ['readings', 'day', date],
  history: (params) => ['readings', 'history', params],
  report: (date) => ['reports', 'summary', date],
  trend: (month) => ['reports', 'trend', month],
}

export const useDayReadings = (date, { enabled = true } = {}) =>
  useQuery({ queryKey: keys.day(date), queryFn: () => readingsApi.forDay(date), enabled: Boolean(date) && enabled })

export const useHistory = (params) =>
  useQuery({ queryKey: keys.history(params), queryFn: () => readingsApi.page(params), placeholderData: keepPreviousData })

/** Any change to readings can change every list and report, so refresh them all. */
function useInvalidateAll() {
  const qc = useQueryClient()
  return () => Promise.all([qc.invalidateQueries({ queryKey: ['readings'] }), qc.invalidateQueries({ queryKey: ['reports'] })])
}

export function useSaveReading() {
  const invalidate = useInvalidateAll()
  return useMutation({
    mutationFn: ({ id, values }) => (id ? readingsApi.update(id, values) : readingsApi.create(values)),
    onSuccess: (reading, { id }) => {
      toast.success(`${SLOT_BY_KEY[reading.slot].label} reading ${id ? 'updated' : 'saved'}`, {
        description: `${reading.value} mg/dl`,
      })
      return invalidate()
    },
  })
}

/** Delete immediately, with an Undo action that restores the same reading. */
export function useDeleteReading() {
  const invalidate = useInvalidateAll()
  return useMutation({
    mutationFn: (reading) => readingsApi.remove(reading.id),
    onSuccess: (_res, reading) => {
      toast(`${SLOT_BY_KEY[reading.slot].label} reading deleted`, {
        action: {
          label: 'Undo',
          onClick: () =>
            readingsApi
              .create({ date: reading.date, slot: reading.slot, value: reading.value })
              .then(invalidate)
              .catch((err) => toast.error(err.message)),
        },
      })
      return invalidate()
    },
    onError: (err) => toast.error(err.message),
  })
}
