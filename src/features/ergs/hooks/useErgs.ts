import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createErg,
  getErgs,
  retireErg,
  updateErg,
} from "../api/ergs.api";

export function useErgs(enabled = true) {
  return useQuery({
    queryKey: ["ergs"],
    queryFn: getErgs,
    enabled,
  });
}

export function useCreateErg() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createErg,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["ergs"] }),
  });
}

export function useUpdateErg() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateErg,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["ergs"] }),
  });
}

export function useRetireErg() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: retireErg,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["ergs"] }),
  });
}
