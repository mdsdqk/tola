import { useLocalSearchParams } from "expo-router";

import { EditHoldingScreen } from "@/screens/holding-form/holding-form-screen";

export default function EditHoldingRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <EditHoldingScreen id={id} />;
}
