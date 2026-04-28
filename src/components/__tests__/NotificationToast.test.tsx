import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import { NotificationToast } from '../NotificationToast';
import { ToastProvider } from '../../services/ToastContext';
import { useToast } from '../../services/ToastContext';

// Helper component to trigger toasts
function ToastTrigger() {
  const { showSuccess, showError, showInfo, showWarning } = useToast();
  
  return (
    <div>
      <button onClick={() => showSuccess('Success', 'Operation completed')}>
        Show Success
      </button>
      <button onClick={() => showError('Error', 'Something went wrong')}>
        Show Error
      </button>
      <button onClick={() => showInfo('Info', 'Here is some information')}>
        Show Info
      </button>
      <button onClick={() => showWarning('Warning', 'Please be careful')}>
        Show Warning
      </button>
    </div>
  );
}

describe('NotificationToast', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should render success toast when triggered', async () => {
    const { getByText } = render(
      <ToastProvider>
        <ToastTrigger />
        <NotificationToast />
      </ToastProvider>
    );

    const button = getByText('Show Success');
    act(() => {
      button.click();
    });

    await waitFor(() => {
      expect(screen.getByText('Success')).toBeInTheDocument();
      expect(screen.getByText('Operation completed')).toBeInTheDocument();
    });
  });

  it('should render error toast when triggered', async () => {
    const { getByText } = render(
      <ToastProvider>
        <ToastTrigger />
        <NotificationToast />
      </ToastProvider>
    );

    const button = getByText('Show Error');
    act(() => {
      button.click();
    });

    await waitFor(() => {
      expect(screen.getByText('Error')).toBeInTheDocument();
      expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    });
  });

  it('should auto-dismiss toast after 5 seconds', async () => {
    const { getByText } = render(
      <ToastProvider>
        <ToastTrigger />
        <NotificationToast />
      </ToastProvider>
    );

    const button = getByText('Show Info');
    act(() => {
      button.click();
    });

    await waitFor(() => {
      expect(screen.getByText('Info')).toBeInTheDocument();
    });

    // Fast-forward time by 5 seconds
    act(() => {
      vi.advanceTimersByTime(5000);
    });

    await waitFor(() => {
      expect(screen.queryByText('Info')).not.toBeInTheDocument();
    });
  });

  it('should display multiple toasts in queue', async () => {
    const { getByText } = render(
      <ToastProvider>
        <ToastTrigger />
        <NotificationToast />
      </ToastProvider>
    );

    act(() => {
      getByText('Show Success').click();
      getByText('Show Error').click();
      getByText('Show Info').click();
    });

    await waitFor(() => {
      expect(screen.getByText('Success')).toBeInTheDocument();
      expect(screen.getByText('Error')).toBeInTheDocument();
      expect(screen.getByText('Info')).toBeInTheDocument();
    });
  });

  it('should allow manual dismissal of toast', async () => {
    const { getByText, container } = render(
      <ToastProvider>
        <ToastTrigger />
        <NotificationToast />
      </ToastProvider>
    );

    act(() => {
      getByText('Show Warning').click();
    });

    await waitFor(() => {
      expect(screen.getByText('Warning')).toBeInTheDocument();
    });

    // Find and click the close button
    const closeButton = container.querySelector('button[class*="hover:text-on-surface"]');
    if (closeButton) {
      act(() => {
        (closeButton as HTMLButtonElement).click();
      });
    }

    await waitFor(() => {
      expect(screen.queryByText('Warning')).not.toBeInTheDocument();
    });
  });
});
