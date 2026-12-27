import React from 'react';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Form, Radio, RadioGroup } from '../../src';

describe('RadioGroup', () => {
  it('applies className to the fieldset without changing radio selection', async () => {
    const formApiRef = {};
    const radioForm = className => (
      <Form formApiRef={formApiRef} initialValues={{ contact: 'email' }}>
        <RadioGroup name="contact" label="Contact method" className={className}>
          <Radio label="Email" value="email" />
          <Radio label="Phone" value="phone" />
        </RadioGroup>
      </Form>
    );

    const { getByRole, rerender } = render(radioForm('contact-options'));
    const fieldset = getByRole('group', { name: 'Contact method' });
    const phone = getByRole('radio', { name: 'Phone' });
    expect(fieldset).toHaveClass('contact-options');
    expect(phone).not.toHaveClass('contact-options');

    await userEvent.click(phone);
    expect(phone).toBeChecked();
    expect(formApiRef.current.getFormState().values.contact).toBe('phone');

    rerender(radioForm('contact-options-updated'));
    expect(fieldset).toHaveClass('contact-options-updated');
    expect(fieldset).not.toHaveClass('contact-options');
    expect(phone).toBeChecked();
  });
});
