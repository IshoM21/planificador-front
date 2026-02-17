import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { activitiesApi } from "./api";
import type { ActivityCreateRequest, ActivityUpdateRequest } from "../shared/types/activity";

export const qk = {
  month: (year: number, month: number) => ["activities", year, month] as const,
  year: (year: number) => ["activities-year", year] as const,
};

export function useActivitiesByMonth(year: number, month: number) {
  return useQuery({
    queryKey: qk.month(year, month),
    queryFn: () => activitiesApi.listByMonth(year, month),
  });
}

export function useCreateActivity(year: number, month: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ActivityCreateRequest) => activitiesApi.create(payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: qk.month(year, month) });
      await qc.invalidateQueries({ queryKey: qk.year(year) });
    },
  });
}

export function useUpdateActivity(year: number, month: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: ActivityUpdateRequest }) =>
      activitiesApi.update(id, payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: qk.month(year, month) });
      await qc.invalidateQueries({ queryKey: qk.year(year) });
    },
  });
}

export function useDeleteActivity(year: number, month: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => activitiesApi.remove(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: qk.month(year, month) });
      await qc.invalidateQueries({ queryKey: qk.year(year) });
    },
  });
}
