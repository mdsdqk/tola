import { Tabs } from "expo-router/js-tabs";
import { useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { fonts, useTheme } from "@/theme";
import { Icon, type IconName, Txt } from "@/ui";

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: "index", title: "Dashboard", icon: "home" },
  { name: "holdings", title: "Holdings", icon: "list" },
  { name: "settings", title: "Settings", icon: "gear" },
];

export default function TabsLayout() {
  const { color } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: color.bg },
        tabBarShowLabel: true,
        tabBarLabelPosition: "below-icon",
        // Room for the icon and a label at the phone's text size.
        tabBarStyle: {
          height: 43 + 21 * fontScale + bottom,
          backgroundColor: color.bg,
          borderTopColor: color.border,
        },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ focused }) => <Icon name={tab.icon} color={focused ? "accent" : "textMuted"} />,
            tabBarLabel: ({ focused }) => (
              <Txt
                variant="caption"
                color={focused ? "accent" : "textMuted"}
                numberOfLines={1}
                style={focused && { fontFamily: fonts.semibold }}
              >
                {tab.title}
              </Txt>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
