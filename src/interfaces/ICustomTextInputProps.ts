import type {TextInputProps} from 'react-native';

interface ICustomTextInputProps {
  mode?: 'flat' | 'outlined';
  label: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  showAffix?: boolean;
  affixText?: string;
  showIcon?: boolean;
  onIconPress?: () => void;
  isError?: boolean;
  errorText?: string;
  activeBorderColor?: string;
  keyboardType?: TextInputProps['keyboardType'];
  autoCapitalize?: TextInputProps['autoCapitalize'];
  autoComplete?: TextInputProps['autoComplete'];
  textContentType?: TextInputProps['textContentType'];
}

export default ICustomTextInputProps;
