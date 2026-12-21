import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import {
  buildMailtoUrl,
  decodeEmailAddress,
  formatObfuscatedText,
} from '@/core/emailObfuscation';
import { ContactPage } from '@/features/contact/ContactPage';

describe('Unit 5f: Send a Raven (Contact, Obfuscation, Validation)', () => {
  it('assembles email strictly at runtime without plain exposure helpers leaking', () => {
    const parts = { user: 'hello', domain: 'example', tld: 'dev' };
    expect(decodeEmailAddress(parts)).toBe('hello@example.dev');
    expect(formatObfuscatedText(parts)).toBe('hello [at] example [dot] dev');
    expect(buildMailtoUrl(parts, 'Project Inquiry')).toBe(
      'mailto:hello@example.dev?subject=Project+Inquiry',
    );
  });

  it('validates form fields with aria-describedby and rejects premature submission', async () => {
    const { container } = render(
      <MemoryRouter>
        <ContactPage minDwellMs={5000} />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: /send a raven/i }),
    ).toBeInTheDocument();

    const submitBtn = screen.getByRole('button', { name: /send raven/i });
    fireEvent.click(submitBtn);

    expect(screen.getByText(/please enter your name/i)).toBeInTheDocument();
    expect(screen.getByText(/please enter a valid email/i)).toBeInTheDocument();
    expect(screen.getByText(/please include a message/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/your name/i), {
      target: { value: 'Recruiter Name' },
    });
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'recruiter@company.com' },
    });
    fireEvent.change(screen.getByLabelText(/message/i), {
      target: { value: 'Interested in discussing an engineering role.' },
    });
    fireEvent.click(submitBtn);

    expect(
      screen.getByText(/please take a brief moment before sending/i),
    ).toBeInTheDocument();

    const audit = await axe.run(container);
    expect(audit.violations).toEqual([]);
  });
});
