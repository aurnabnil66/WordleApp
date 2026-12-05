interface ICustomSearchBoxProps {
  mode?: 'flat' | 'outlined';
  label: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  activeBorderColor?: string;
  onSubmitEditing?: () => void;
}

export default ICustomSearchBoxProps;
