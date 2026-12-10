import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { Contact } from '../sections/Closing';
import { Playground } from '../pages/Playground';

afterEach(cleanup);

it.each([
  ['  ', 'qa@example.org', 'Regression check', 'Add your name'],
  ['QA', 'invalid-email', 'Regression check', 'Add an email address'],
  ['QA', 'qa@example.org', '  ', 'Tell me a little about what you need'],
] as const)('validates the contact draft for %s / %s / %s', (name, email, body, feedback) => {
  render(<Contact />);
  fireEvent.change(screen.getByLabelText('Your name'), { target: { value: name } });
  fireEvent.change(screen.getByLabelText('Your email'), { target: { value: email } });
  const message = screen.getByLabelText('Message');
  fireEvent.change(message, { target: { value: body } });
  fireEvent.click(screen.getByRole('button', { name: /Open email draft/ }));
  expect(screen.getByRole('status')).toHaveTextContent(feedback);
  expect(message).toHaveValue(body);
});

it('opens a linked lab and keeps selection and focus together while cycling with keys', () => {
  location.hash = 'geometry';
  render(<Playground />);
  for (const [key, title] of [
    ['ArrowRight', 'Shader laboratory'],
    ['End', 'Material studies'],
    ['ArrowRight', 'Particle intelligence'],
    ['ArrowLeft', 'Material studies'],
    ['Home', 'Particle intelligence'],
  ]) {
    fireEvent.keyDown(screen.getByRole('tab', { selected: true }), { key });
    const next = screen.getByRole('tab', { selected: true });
    expect(next).toHaveTextContent(title!);
    expect(next).toHaveFocus();
    expect(screen.getAllByRole('tab').filter((tab) => tab.tabIndex === 0)).toEqual([next]);
  }
});
