import { useLocalSearchParams } from "expo-router";

import { HoldingScreen } from "@/screens/holding/holding-screen";

export default function HoldingRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <HoldingScreen id={id} />;
}
