export type ActivityCreateRequest = {
  year: number;
  month: number; // 1-12
  fechaInicio?: string | null; // LocalDate: "YYYY-MM-DD"
  fechaFin?: string | null;
  dia?: string | null;
  actividad?: string | null;
  responsable?: string | null;
  desarrollo?: string | null;
  lugar?: string | null;
  costo?: string | number | null; // BigDecimal (enviar string es seguro)
  orderIndex: number;
};

export type ActivityUpdateRequest = {
  fechaInicio?: string | null;
  fechaFin?: string | null;
  dia?: string | null;
  actividad?: string | null;
  responsable?: string | null;
  desarrollo?: string | null;
  lugar?: string | null;
  costo?: string | number | null;
  orderIndex?: number | null;
};

export type ActivityResponse = {
  id: number;
  year: number;
  month: number;
  fechaInicio: string | null;
  fechaFin: string | null;
  fechaDisplay: string;
  dia: string | null;
  actividad: string | null;
  responsable: string | null;
  desarrollo: string | null;
  lugar: string | null;
  costo: string | number | null;
  orderIndex: number | null;
};
