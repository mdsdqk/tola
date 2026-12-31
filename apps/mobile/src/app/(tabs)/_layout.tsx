import { Tabs } from "expo-router/js-tabs";

import { useHoldings } from "@/data";
import { addGold } from "@/lib/add-gold";
import { feel } from "@/lib/feel";
import { useTheme } from "@/theme";
import { type IconName, TabBar } from "@/ui";

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: "index", title: "Dashboard", icon: "home" },
  { name: "holdings", title: "Holdings", icon: "list" },
  { name: "settings", title: "Settings", icon: "gear" },
];

export default function TabsLayout() {
  const { color } = useTheme();
  const held = useHoldings("held");

  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: color.bg } }}
      tabBar={({ state, emitter, navigateToTab }) => {
        const route = state.routes[state.index]?.name;
        // With nothing added yet, the page itself has the one thing to do.
        const add = held !== undefined && (held.length > 0 || route === "settings");
        return (
          <TabBar
            tabs={TABS.map(({ name, title, icon }) => {
              const tab = state.routes.find((item) => item.name === name);
              const current = route === name;
              return {
                key: name,
                title,
                icon,
                current,
                onPress: () => {
                  if (!tab) return;
                  const event = emitter.emit({ type: "tabPress", target: tab.key, canPreventDefault: true });
                  if (current || event.defaultPrevented) return;
                  feel.choose();
                  navigateToTab(tab.key);
                },
              };
            })}
            action={add ? { title: "Add gold", onPress: () => addGold() } : undefined}
          />
        );
      }}
    >
      {TABS.map(({ name, title }) => (
        <Tabs.Screen key={name} name={name} options={{ title }} />
      ))}
    </Tabs>
  );
}
