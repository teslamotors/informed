import React, { act } from 'react';
import { render, fireEvent } from '@testing-library/react';
import { Form, Input } from '../../jest/components';

describe('resetOnlyOnscreen', () => {
  it('preserves edited values when resetValues is false', () => {
    const formApiRef = React.createRef();

    const { getByRole } = render(
      <Form
        formApiRef={formApiRef}
        resetOnlyOnscreen
        initialValues={{ name: 'Original' }}>
        <Input name="name" />
      </Form>
    );

    const input = getByRole('textbox');

    fireEvent.change(input, {
      target: { value: 'Edited' }
    });

    expect(input.value).toBe('Edited');

    act(() => {
      formApiRef.current.reset({ resetValues: false });
    });

    expect(input.value).toBe('Edited');
  });
});
