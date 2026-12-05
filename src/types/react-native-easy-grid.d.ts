// react-native-easy-grid (last released 2019) types extend `ViewProperties`,
// which React Native has since removed, and predate React 18 dropping implicit
// `children`. Patch the props the screens use back in. The library itself is
// plain JS on top of View; it is slated for removal in the UI pass.
import type {ReactNode} from 'react';
import type {StyleProp, ViewStyle} from 'react-native';

declare module 'react-native-easy-grid' {
  interface RowProps {
    children?: ReactNode;
    style?: StyleProp<ViewStyle>;
  }
  interface ColProps {
    children?: ReactNode;
    style?: StyleProp<ViewStyle>;
  }
}
