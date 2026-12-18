import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import { Form } from '../src';
import { Input } from '../jest/components';

const submit = (props, value) => {
  let submitted = null;
  render(
    <Form
      onSubmit={({ values }) => {
        submitted = values;
      }}
    >
      <Input field="f" label="f" {...props} />
      <button type="submit">submit</button>
    </Form>
  );
  const input = screen.getByLabelText('f');
  fireEvent.change(input, { target: { value } });
  fireEvent.click(screen.getByText('submit'));
  return {
    submitted,
    errorText: document.querySelector('small')?.textContent
  };
};

describe('maxLength on a number field', () => {
  it('blocks the submit and shows the error', () => {
    const { submitted, errorText } = submit(
      { type: 'number', maxLength: 5 },
      '1234567890'
    );
    expect(submitted).toBe(null);
    expect(errorText).toBe('This field should NOT be more than 5 characters');
  });

  it('still accepts a number within maxLength', () => {
    const { submitted, errorText } = submit(
      { type: 'number', maxLength: 5 },
      '12345'
    );
    expect(submitted).toEqual({ f: 12345 });
    expect(errorText).toBeUndefined();
  });

  it('blocks a number shorter than minLength', () => {
    const { submitted, errorText } = submit(
      { type: 'number', minLength: 5 },
      '123'
    );
    expect(submitted).toBe(null);
    expect(errorText).toBe('This field should NOT be shorter than 5 characters');
  });
});
