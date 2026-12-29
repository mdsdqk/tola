import { useLocalSearchParams } from "expo-router";

import { SaleScreen } from "@/screens/sale/sale-screen";

export default function SaleRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <SaleScreen id={id} />;
}
