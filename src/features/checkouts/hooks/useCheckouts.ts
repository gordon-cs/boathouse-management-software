import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getActiveRowerCheckout,
  createAdditionalRower,
  createCheckout,
  deleteAdditionalRower,
  getAdditionalRowers,
  getCheckouts,
  returnCheckoutToRacks,
  updateAdditionalRower,
  updateCheckout,
} from "../api/checkouts.api";

export function useActiveRowerCheckout(userId: string | undefined) {
  return useQuery({
    queryKey: ["active-rower-checkout", userId],
    queryFn: () => getActiveRowerCheckout(userId!),
    enabled: Boolean(userId),
  });
}

export function useCheckouts() {
  return useQuery({
    queryKey: ["check_out"],
    queryFn: getCheckouts,
  });
}

export function useAdditionalRowers() {
  return useQuery({
    queryKey: ["additional_rower"],
    queryFn: getAdditionalRowers,
  });
}

export function useCreateCheckout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCheckout,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["check_out"] }),
        queryClient.invalidateQueries({ queryKey: ["additional_rower"] }),
        queryClient.invalidateQueries({ queryKey: ["active-rower-checkout"] }),
        queryClient.invalidateQueries({ queryKey: ["available-boats"] }),
      ]),
  });
}

export function useUpdateCheckout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateCheckout,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["check_out"] }),
        queryClient.invalidateQueries({ queryKey: ["additional_rower"] }),
        queryClient.invalidateQueries({ queryKey: ["active-rower-checkout"] }),
        queryClient.invalidateQueries({ queryKey: ["available-boats"] }),
      ]),
  });
}

export function useReturnCheckoutToRacks() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: returnCheckoutToRacks,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["check_out"] }),
        queryClient.invalidateQueries({ queryKey: ["active-rower-checkout"] }),
        queryClient.invalidateQueries({
          queryKey: ["active-boat-checkouts"],
        }),
        queryClient.invalidateQueries({ queryKey: ["available-boats"] }),
      ]),
  });
}

export function useCreateAdditionalRower() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAdditionalRower,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["additional_rower"] }),
        queryClient.invalidateQueries({
          queryKey: ["active-rower-checkout"],
        }),
        queryClient.invalidateQueries({ queryKey: ["active-boat-checkouts"] }),
      ]),
  });
}

export function useUpdateAdditionalRower() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateAdditionalRower,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["additional_rower"] }),
        queryClient.invalidateQueries({
          queryKey: ["active-rower-checkout"],
        }),
      ]),
  });
}

export function useDeleteAdditionalRower() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAdditionalRower,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["additional_rower"] }),
  });
}
