import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createRepair,
  getRepairs,
  saveCheckoutReturnReport,
  updateRepair,
} from "../api/repairs.api";

export function useRepairs() {
  return useQuery({
    queryKey: ["repair"],
    queryFn: getRepairs,
  });
}

export function useCreateRepair() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createRepair,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["repair"] }),
        queryClient.invalidateQueries({ queryKey: ["boats"] }),
        queryClient.invalidateQueries({ queryKey: ["available-boats"] }),
        queryClient.invalidateQueries({ queryKey: ["active-boat-checkouts"] }),
      ]),
  });
}

export function useSaveCheckoutReturnReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: saveCheckoutReturnReport,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["repair"] }),
        queryClient.invalidateQueries({ queryKey: ["boats"] }),
        queryClient.invalidateQueries({ queryKey: ["available-boats"] }),
        queryClient.invalidateQueries({ queryKey: ["active-boat-checkouts"] }),
      ]),
  });
}

export function useUpdateRepair() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateRepair,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["repair"] }),
        queryClient.invalidateQueries({ queryKey: ["boats"] }),
        queryClient.invalidateQueries({ queryKey: ["available-boats"] }),
        queryClient.invalidateQueries({ queryKey: ["active-boat-checkouts"] }),
      ]),
  });
}

