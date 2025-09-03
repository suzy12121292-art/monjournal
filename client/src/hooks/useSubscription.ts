import { useQuery } from "@tanstack/react-query";

interface SubscriptionData {
  subscriptionStatus: string;
  isPremium: boolean;
}

export function useSubscription() {
  const { data, isLoading } = useQuery<SubscriptionData>({
    queryKey: ["/api/subscription"],
    retry: false,
  });

  return {
    subscriptionStatus: data?.subscriptionStatus || "free",
    isPremium: data?.isPremium || false,
    isLoading,
  };
}