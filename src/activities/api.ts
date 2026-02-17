import { http } from "../app/http";
import type { ActivityCreateRequest, ActivityResponse, ActivityUpdateRequest } from "../shared/types/activity";

export const activitiesApi = {
  listByMonth: async (year: number, month: number) => {
    const { data } = await http.get<ActivityResponse[]>(`/api/months/${year}/${month}/activities`);
    return data;
  },

  listByYear: async (year: number) => {
    const { data } = await http.get<ActivityResponse[]>(`/api/months/${year}/activities`);
    return data;
  },

  create: async (payload: ActivityCreateRequest) => {
    const { data } = await http.post<ActivityResponse>(`/api/activities`, payload);
    return data;
  },

  update: async (id: number, payload: ActivityUpdateRequest) => {
    const { data } = await http.put<ActivityResponse>(`/api/activities/${id}`, payload);
    return data;
  },

  remove: async (id: number) => {
    await http.delete(`/api/activities/${id}`);
  },

  downloadMonthPdf: async (year: number, month: number) => {
    const res = await http.get<ArrayBuffer>(`/api/months/${year}/${month}/pdf`, {
      responseType: "arraybuffer",
    });
    return res.data;
  },

  downloadYearPdf: async (year: number) => {
    const res = await http.get<ArrayBuffer>(`/api/years/${year}/pdf`, {
      responseType: "arraybuffer",
    });
    return res.data;
  },
};
