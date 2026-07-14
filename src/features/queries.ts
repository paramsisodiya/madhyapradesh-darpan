import { useQuery } from "@tanstack/react-query";
import { fetchActiveCities, fetchAllCities } from "@/features/cities/api";
import {
  fetchEditions,
  fetchTodaysEditions,
  fetchEditionByCityDate,
  fetchAdminEditions,
  type EditionFilters,
} from "@/features/editions/api";
import { fetchSiteSettings } from "@/features/settings/api";
import { fetchSubmissions } from "@/features/contact/api";

export function useActiveCities() {
  return useQuery({ queryKey: ["cities", "active"], queryFn: fetchActiveCities });
}

export function useAllCities() {
  return useQuery({ queryKey: ["cities", "all"], queryFn: fetchAllCities });
}

export function useTodaysEditions() {
  return useQuery({ queryKey: ["editions", "today"], queryFn: fetchTodaysEditions });
}

export function useEditions(filters: EditionFilters) {
  return useQuery({
    queryKey: ["editions", "list", filters],
    queryFn: () => fetchEditions(filters),
  });
}

export function useEditionByCityDate(citySlug: string, date: string) {
  return useQuery({
    queryKey: ["editions", "viewer", citySlug, date],
    queryFn: () => fetchEditionByCityDate(citySlug, date),
    enabled: !!citySlug && !!date,
  });
}

export function useSiteSettings() {
  return useQuery({ queryKey: ["site-settings"], queryFn: fetchSiteSettings });
}

export function useAdminEditions() {
  return useQuery({ queryKey: ["editions", "admin"], queryFn: () => fetchAdminEditions() });
}

export function useSubmissions() {
  return useQuery({ queryKey: ["contact-submissions"], queryFn: fetchSubmissions });
}
