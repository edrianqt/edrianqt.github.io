import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { Contact } from '../sections/Closing';
import { Playground } from '../pages/Playground';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it.each([
  [200, '{}', false],
  [200, '<html>OK</html>', false],
  [200, '{"success":false}', false],
  [503, '{"success":true}', false],
  [200, '{"success":"true"}', true],
  [200, '{"success":true}', true],
] as const)('checks contact acknowledgement %i %s', async (code, body, confirmed) => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(body, { status: code })));
  render(<Contact />);
  fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'QA' } });
  fireEvent.change(screen.getByLabelText('Your email'), { target: { value: 'qa@example.org' } });
  const message = screen.getByLabelText('Message');
  fireEvent.change(message, { target: { value: 'Regression check' } });
  fireEvent.click(screen.getByRole('button', { name: /Send message/ }));
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(confirmed ? /Sent\./ : /email .* directly/));
  expect(message).toHaveValue(confirmed ? '' : 'Regression check');
});

it('opens a linked lab and keeps selection and focus together while cycling with keys', () => {
  location.hash = 'geometry';
  render(<Playground />);
  for (const [key, title] of [
    ['ArrowRight', 'Shader laboratory'], ['End', 'Material studies'],
    ['ArrowRight', 'Particle intelligence'], ['ArrowLeft', 'Material studies'], ['Home', 'Particle intelligence'],
  ]) {
    fireEvent.keyDown(screen.getByRole('tab', { selected: true }), { key });
    const next = screen.getByRole('tab', { selected: true });
    expect(next).toHaveTextContent(title!);
    expect(next).toHaveFocus();
    expect(screen.getAllByRole('tab').filter(tab => tab.tabIndex === 0)).toEqual([next]);
  }
});
