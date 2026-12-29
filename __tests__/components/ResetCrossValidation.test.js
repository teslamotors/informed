import React, { act } from 'react';
import { render, fireEvent } from '@testing-library/react';
import { Form, Input } from '../../jest/components';

describe('Cross-field validation after reset', () => {
  it.each([
    [true, true],
    [true, false],
    [false, true],
    [false, false]
  ])(
    'resetOnlyOnscreen=%s, confirmationFirst=%s',
    (onlyOnscreen, confirmationFirst) => {
      const api = React.createRef();

      const password = (
        <Input key="password" name="password" label="Password" />
      );

      const confirmation = (
        <Input
          key="confirm"
          name="confirm"
          label="Confirm"
          validateOnMount
          validate={(value, values) =>
            value !== values.password ? 'Mismatch' : undefined
          }
        />
      );

      const { getByLabelText } = render(
        <Form
          formApiRef={api}
          resetOnlyOnscreen={onlyOnscreen}
          initialValues={{
            password: 'Original',
            confirm: 'Original'
          }}
        >
          {confirmationFirst
            ? [confirmation, password]
            : [password, confirmation]}
        </Form>
      );

      fireEvent.change(getByLabelText('Password'), {
        target: { value: 'Edited' }
      });

      fireEvent.change(getByLabelText('Confirm'), {
        target: { value: 'Different' }
      });

      act(() => {
        api.current.reset();
      });

      expect(getByLabelText('Password').value).toBe('Original');
      expect(getByLabelText('Confirm').value).toBe('Original');
      expect(api.current.getError('confirm')).toBeUndefined();
    }
  );
});
