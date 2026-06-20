import React from 'react';
import { AuthShowcase } from '../components/auth/AuthShowcase';
import { RegisterForm } from '../components/auth/RegisterForm';

const RegisterPage: React.FC = () => (
  <AuthShowcase mode="register">
    <RegisterForm />
  </AuthShowcase>
);

export default RegisterPage;
