import * as yup from 'yup';

export const createAccountFormValidationSchema = yup.object().shape({
  fullName: yup
    .string()
    .required('Full Name is required')
    .matches(/^[a-zA-Z\s]+$/, 'Full Name must only contain letters and spaces'), // Only allow letters and spaces,
  email: yup
    .string()
    .required('Email Address is required')
    .test(
      'starts-with-lowercase',
      'Email must start with a lowercase letter',
      value => (value ? /^[a-z]/.test(value) : true), // Check if it starts with a lowercase letter
    )
    .test(
      'contains-at',
      'Email must contain "@"',
      value => (value ? /@/.test(value) : true), // Check if it contains the "@" symbol
    )
    .test(
      'valid-email-format',
      'Invalid email format',
      value =>
        value
          ? /^[a-z][a-z0-9._%+-]*@[a-z0-9.-]+\.[a-z]{2,}$/.test(value)
          : true, // Full email format validation as a fallback
    ),

  password: yup
    .string()
    .required('Password is required')
    .min(8, 'Password must contain at least 8 characters'), // Changed from 4 to 8 to match the message
  confirmPassword: yup
    .string()
    .required('Password confirmation is required')
    .oneOf([yup.ref('password'), ''], 'The password is not matched'), // Check if it matches the password
});
