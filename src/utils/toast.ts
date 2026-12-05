import {toast} from 'sonner-native';

// Cross-platform replacement for the old Android-only ToastAndroid helper.
export const showToast = (message: string): void => {
  toast(message);
};

export const showSuccessToast = (message: string): void => {
  toast.success(message);
};

export const showErrorToast = (message: string): void => {
  toast.error(message);
};
