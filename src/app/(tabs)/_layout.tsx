import {Tabs} from 'expo-router';
import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';

import {useSignedInUser} from '@/features/auth/AuthProvider';
import {useSavedWordsSync} from '@/features/savedWords/hooks';
import {colors} from '@/theme/colors';
import styles from '@/theme/tabBar';

const ICON_SIZE = 24;

export default function TabsLayout() {
  const user = useSignedInUser();
  // Bring this account's saved words down from Firestore into SQLite.
  useSavedWordsSync(user.uid);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.componentBackground,
        tabBarInactiveTintColor: colors.dropdownPlaceholder,
        tabBarLabelStyle: {fontSize: 12},
        tabBarShowLabel: true,
        tabBarStyle: styles.tabBarStyle,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Search',
          tabBarIcon: ({color}) => (
            <MaterialDesignIcons
              name="magnify"
              size={ICON_SIZE}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          title: 'Saved',
          tabBarIcon: ({color}) => (
            <MaterialDesignIcons
              name="bookmark-multiple"
              size={ICON_SIZE}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({color}) => (
            <MaterialDesignIcons
              name="account"
              size={ICON_SIZE}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}
