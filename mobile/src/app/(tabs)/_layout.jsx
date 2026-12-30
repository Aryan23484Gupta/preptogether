import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../../components/Icon.jsx';
import { TAB_BAR_HEIGHT, tabs } from '../../components/tabs.js';
import { Guide } from '../../components/Guide.jsx';
import { useStudy } from '../../context/StudyContext.jsx';
import { colors, fonts } from '../../theme.js';

export default function TabsLayout() {
  const { isGuideOpen } = useStudy();
  const insets = useSafeAreaInsets();
  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false,
          sceneStyle: { backgroundColor: colors.page },
          tabBarActiveTintColor: colors.me,
          tabBarInactiveTintColor: colors.softInk,
          tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 19 },
          tabBarActiveBackgroundColor: colors.meTint,
          tabBarItemStyle: { marginHorizontal: 4, marginVertical: 5, borderRadius: 16, overflow: 'hidden' },
          tabBarStyle: { height: TAB_BAR_HEIGHT + insets.bottom, backgroundColor: colors.card, borderTopColor: colors.line },
          tabBarHideOnKeyboard: true,
        }}
      >
        {tabs.map(({ name, title, icon }) => (
          <Tabs.Screen key={name} name={name} options={{ title, tabBarIcon: ({ color }) => <Icon name={icon} color={color} /> }} />
        ))}
      </Tabs>
      {isGuideOpen && <Guide />}
    </>
  );
}
