import {FC, useState} from 'react';
import {ActivityIndicator, Pressable, Text, View} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';

import {userLogout} from '../../api/FirebaseAuthUtils';
import {logout} from '../../store/slices/userSlice';
import type {RootState} from '../../store/store';
import {colors} from '../../theme/colors';
import {showErrorToast, showToast} from '../../utils/toast';

const UserProfile: FC = () => {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user.user);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await userLogout();
      dispatch(logout()); // the root layout's guard returns to the login screen
      showToast('Logged out');
    } catch {
      showErrorToast('Logout failed. Please try again.');
      setIsLoggingOut(false);
    }
  };

  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 24,
      }}>
      {user?.fullName ? (
        <Text style={{fontWeight: 'bold', fontSize: 20}}>{user.fullName}</Text>
      ) : null}
      <Text style={{fontWeight: 'bold', color: colors.primary, fontSize: 18}}>
        {user?.email}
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
