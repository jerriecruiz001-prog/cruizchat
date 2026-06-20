import React from 'react';
import { AuthShowcase } from '../components/auth/AuthShowcase';
import { LoginForm } from '../components/auth/LoginForm';

const LoginPage: React.FC = () => (
  <AuthShowcase mode="login">
    <LoginForm />
  </AuthShowcase>
);

export default LoginPage;
