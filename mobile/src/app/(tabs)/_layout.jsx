import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../../components/Icon.jsx';
import { colors, fonts } from '../../theme.js';

const tabs = [
  { name: 'index', title: 'Today', icon: 'today' },
  { name: 'path', title: 'Study path', icon: 'path' },
  { name: 'together', title: 'Together', icon: 'together' },
  { name: 'exam', title: 'Exam', icon: 'exam' },
];

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.page },
        tabBarActiveTintColor: colors.me,
        tabBarInactiveTintColor: colors.softInk,
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 19 },
        tabBarStyle: { height: 62 + insets.bottom, paddingTop: 4, backgroundColor: colors.card, borderTopColor: colors.line },
        tabBarHideOnKeyboard: true,
      }}
    >
      {tabs.map(({ name, title, icon }) => (
        <Tabs.Screen key={name} name={name} options={{ title, tabBarIcon: ({ color }) => <Icon name={icon} color={color} /> }} />
      ))}
    </Tabs>
  );
}
