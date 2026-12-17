import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppErrorBoundary } from './AppErrorBoundary';

let shouldThrow = true;

function MaybeCrashingChild() {
  if (shouldThrow) throw new Error('boom');
  return <div>Recovered content</div>;
}

describe('AppErrorBoundary', () => {
  afterEach(() => {
    shouldThrow = true;
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('renders the children when there is no error', () => {
    shouldThrow = false;
    render(
      <AppErrorBoundary>
        <MaybeCrashingChild />
      </AppErrorBoundary>
    );

    expect(screen.getByText('Recovered content')).toBeInTheDocument();
  });

  it('shows a friendly recovery screen and retries rendering', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <AppErrorBoundary>
        <MaybeCrashingChild />
      </AppErrorBoundary>
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload app' })).toBeInTheDocument();
    expect(consoleError).toHaveBeenCalled();

    shouldThrow = false;
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(screen.getByText('Recovered content')).toBeInTheDocument();
  });

  it('uses the saved Burmese language for the recovery screen', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    localStorage.setItem('suu-buu:lang:v1', 'my');

    render(
      <AppErrorBoundary>
        <MaybeCrashingChild />
      </AppErrorBoundary>
    );

    expect(screen.getByText('တစ်ခုခု မှားယွင်းသွားပါသည်')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'အက်ပ်ပြန်ဖွင့်ရန်' })).toBeInTheDocument();
  });
});
