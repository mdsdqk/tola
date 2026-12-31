import { useLocalSearchParams } from "expo-router";

import { NewHoldingScreen } from "@/screens/holding-form/holding-form-screen";

export default function NewHoldingRoute() {
  const { owner } = useLocalSearchParams<{ owner?: string }>();
  return <NewHoldingScreen owner={owner} />;
}
