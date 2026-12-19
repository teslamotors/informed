import React from 'react';
import { render, fireEvent, waitFor, act, screen } from '@testing-library/react';
import { Form } from '../src';
import { Input } from '../jest/components';

const deferred = () => {
  let resolve;
  const promise = new Promise(r => {
    resolve = r;
  });
  return { promise, resolve };
};

test('out-of-order async validations do not throw and the newest result wins', async () => {
  const pending = [];
  const asyncValidate = jest.fn(value => {
    const d = deferred();
    pending.push({ value, d });
    return d.promise;
  });

  const onSubmit = jest.fn();
  render(
    <Form onSubmit={onSubmit}>
      <Input name="user" label="user" validateOn="change" asyncValidate={asyncValidate} />
      <button type="submit">submit</button>
    </Form>
  );

  const input = screen.getByLabelText('user');
  await act(async () => {
    fireEvent.change(input, { target: { value: 'a' } });
  });
  await new Promise(r => setTimeout(r, 400));
  await act(async () => {
    fireEvent.change(input, { target: { value: 'ab' } });
  });
  await waitFor(() => expect(asyncValidate).toHaveBeenCalledTimes(2));

  // Newest request resolves first and is valid.
  await act(async () => {
    pending[1].d.resolve(undefined);
    await Promise.resolve();
  });
  // The older, superseded request resolves afterwards and reports an error.
  await act(async () => {
    pending[0].d.resolve('a is not allowed');
    await Promise.resolve();
  });
  await new Promise(r => setTimeout(r, 50));

  // The stale error must not block submission. Submitting starts a fresh
  // validation for the current value, which resolves as valid.
  await act(async () => {
    fireEvent.click(screen.getByText('submit'));
  });
  await waitFor(() => expect(asyncValidate.mock.calls.length).toBeGreaterThan(2));
  await act(async () => {
    pending[pending.length - 1].d.resolve(undefined);
    await Promise.resolve();
  });
  await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  expect(onSubmit.mock.calls[0][0].values).toEqual({ user: 'ab' });
});
