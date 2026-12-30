import type { TenantCategory } from "@/lib/tenant-api";

export const CATEGORY_LABELS: Record<TenantCategory, string> = {
  festas: "Festas",
  esportes: "Esportes",
  comunidades: "Comunidades",
  corporativo: "Corporativo",
};

export const HUB_CATEGORIES = Object.keys(CATEGORY_LABELS) as TenantCategory[];
