import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { RedeemCode, UserProfile, UserRole } from '../backend';

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// User Role Queries
export function useGetCallerUserRole() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<UserRole>({
    queryKey: ['currentUserRole'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isCallerAdmin'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });
}

// Redeem Code Queries (User)
export function useGetUserRedemptionHistory() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<RedeemCode[]>({
    queryKey: ['userRedemptionHistory'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getUserRedemptionHistory();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useRedeemCode() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (code: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.redeemCode(code);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userRedemptionHistory'] });
      queryClient.invalidateQueries({ queryKey: ['allRedeemCodes'] });
    },
  });
}

// Redeem Code Queries (Admin)
export function useGetAllRedeemCodes() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<RedeemCode[]>({
    queryKey: ['allRedeemCodes'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAllRedeemCodes();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useAddRedeemCode() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (code: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addRedeemCode(code);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allRedeemCodes'] });
    },
  });
}

export function useUpdateRedeemCode() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (codeDetails: RedeemCode) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateRedeemCode(codeDetails);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allRedeemCodes'] });
    },
  });
}

export function useDeleteRedeemCode() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (code: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteRedeemCode(code);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allRedeemCodes'] });
    },
  });
}
