import {FC} from 'react';
import {ActivityIndicator, Pressable, Text, View} from 'react-native';
import {useMutation, useQueryClient} from '@tanstack/react-query';

import {useSignedInUser} from '../../features/auth/AuthProvider';
import {signOutUser} from '../../features/auth/authApi';
import {colors} from '../../theme/colors';
import {showErrorToast, showToast} from '../../utils/toast';

const UserProfile: FC = () => {
  const user = useSignedInUser();
  const queryClient = useQueryClient();

  // The root layout's guard returns to the login screen once signed out.
  const logout = useMutation({
    mutationFn: signOutUser,
    onSuccess: () => {
      queryClient.clear();
      showToast('Logged out');
    },
    onError: () => showErrorToast('Logout failed. Please try again.'),
  });
  const isLoggingOut = logout.isPending;
  const handleLogout = () => logout.mutate();

  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 24,
      }}>
      {user.displayName ? (
        <Text style={{fontWeight: 'bold', fontSize: 20}}>
          {user.displayName}
        </Text>
      ) : null}
      <Text style={{fontWeight: 'bold', color: colors.primary, fontSize: 18}}>
        {user.email}
      </Text>
      <Pressable
        onPress={handleLogout}
        disabled={isLoggingOut}
        accessibilityRole="button"
        accessibilityLabel="Log out"
        hitSlop={12}
        style={({pressed}) => ({
          minHeight: 44,
          paddingHorizontal: 24,
          justifyContent: 'center',
          opacity: pressed ? 0.6 : 1,
        })}>
        {isLoggingOut ? (
          <ActivityIndicator color={colors.error} />
        ) : (
          <Text style={{fontWeight: 'bold', color: colors.error, fontSize: 18}}>
            Logout
          </Text>
        )}
      </Pressable>
    </View>
  );
};

export default UserProfile;
