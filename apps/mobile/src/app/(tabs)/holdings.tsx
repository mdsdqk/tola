import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback } from "react";

import { HoldingsScreen } from "@/screens/holdings/holdings-screen";

export default function HoldingsRoute() {
  const router = useRouter();
  const { memberId, kind, status } = useLocalSearchParams<{
    memberId?: string | string[];
    kind?: string | string[];
    status?: string | string[];
  }>();

  const onParamsConsumed = useCallback(() => {
    router.setParams({ memberId: "", kind: "", status: "" });
  }, [router]);

  return <HoldingsScreen memberId={memberId} kind={kind} status={status} onParamsConsumed={onParamsConsumed} />;
}
