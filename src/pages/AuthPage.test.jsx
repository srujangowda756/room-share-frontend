import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext } from '../hooks/authContext';
import { AuthPage } from './AuthPage';

function renderAuthPage(contextOverrides = {}, props = {}) {
  const value = {
    user: null,
    setUser: vi.fn(),
    loading: false,
    error: null,
    clearError: vi.fn(),
    login: vi.fn().mockResolvedValue({ id: '1', name: 'Aarav' }),
    register: vi.fn().mockResolvedValue({ id: '1', name: 'Aarav' }),
    refreshUser: vi.fn(),
    logout: vi.fn(),
    ...contextOverrides,
  };

  return {
    ...value,
    ...render(
      <AuthContext.Provider value={value}>
        <AuthPage onAuthenticated={vi.fn()} {...props} />
      </AuthContext.Provider>,
    ),
  };
}

describe('AuthPage', () => {
  it('submits trimmed login credentials and invokes onAuthenticated', async () => {
    const onAuthenticated = vi.fn();
    const { login } = renderAuthPage({}, { onAuthenticated });

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: '  user@example.com  ' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'secretpass123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => {
      expect(login).toHaveBeenCalledWith({
        email: 'user@example.com',
        password: 'secretpass123',
      });
      expect(onAuthenticated).toHaveBeenCalledTimes(1);
    });
  });

  it('shows an error banner when login fails', async () => {
    const login = vi.fn().mockRejectedValue(new Error('Invalid credentials'));
    renderAuthPage({ login });

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'user@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'wrongpass' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid credentials');
  });

  it('switches to register tab and displays redirect notice when provided', () => {
    renderAuthPage({}, { redirectNotice: 'Sign in to view that page.' });
    expect(screen.getByText('Sign in to view that page.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Register' }));
    expect(screen.getByRole('heading', { name: 'Create account' })).toBeInTheDocument();
  });
});
