import { useForm } from 'react-hook-form';
import { type Lens, useLens } from '@hookform/lenses';
import { useFieldArray } from '@hookform/lenses/rhf';
import { act, renderHook } from '@testing-library/react';
import { expectTypeOf } from 'vitest';

test('reflect can create a new lens from a field array item', () => {
  const { result } = renderHook(() => {
    const form = useForm<{ a: string[] }>();
    const lens = useLens({ control: form.control });
    return lens;
  });

  expectTypeOf(result.current.reflect((l) => ({ b: l.a.focus('0') }))).toEqualTypeOf<Lens<{ b: string }>>();
});

test('reflect can work with array', () => {
  const { result } = renderHook(() => {
    const form = useForm<{ items: { value: string }[] }>({ defaultValues: { items: [{ value: 'one' }, { value: 'two' }] } });

    const lens = useLens({ control: form.control })
      .focus('items')
      .reflect((l) => [{ another: l.value }]);

    const arr = useFieldArray(lens.interop());

    return { form, lens, arr };
  });

  expectTypeOf(result.current.lens).toEqualTypeOf<Lens<{ another: string }[]>>();

  const [one, two] = result.current.lens.map(result.current.arr.fields, (_, l) => l.focus('another').interop());

  expect(one).toEqual({
    name: 'items.0.value',
    control: result.current.form.control,
  });
  expect(two).toEqual({
    name: 'items.1.value',
    control: result.current.form.control,
  });
});

test('reflect preserves the generated field keys across array operations', () => {
  const { result } = renderHook(() => {
    const form = useForm<{ items: { value: string }[] }>({ defaultValues: { items: [{ value: 'one' }, { value: 'two' }] } });
    const lens = useLens({ control: form.control })
      .focus('items')
      .reflect((l) => [{ another: l.value }]);
    return { form, arr: useFieldArray(lens.interop()) };
  });

  expectTypeOf(result.current.arr.fields).items.toMatchTypeOf<{ another: string; id: string }>();
  const [first, second] = result.current.arr.fields;
  expect(first).toEqual({ another: 'one', id: expect.any(String) });
  expect(second).toEqual({ another: 'two', id: expect.any(String) });
  expect(first!.id).not.toBe(second!.id);

  act(() => result.current.arr.move(0, 1));
  expect(result.current.arr.fields).toEqual([second, first]);

  act(() => result.current.arr.append({ another: 'three' }));
  expect(result.current.arr.fields).toEqual([second, first, { another: 'three', id: expect.any(String) }]);
  expect(new Set(result.current.arr.fields.map((field) => field.id)).size).toBe(3);
  expect(result.current.form.getValues()).toEqual({ items: [{ value: 'two' }, { value: 'one' }, { value: 'three' }] });
});

test('reflect preserves a custom field key without replacing the source id', () => {
  const { result } = renderHook(() => {
    const form = useForm<{ items: { id: string; value: string }[] }>({
      defaultValues: { items: [{ id: 'external-id', value: 'one' }] },
    });
    const lens = useLens({ control: form.control })
      .focus('items')
      .reflect((l) => [{ sourceId: l.id, another: l.value }]);
    return { form, arr: useFieldArray({ ...lens.interop<'rowKey'>(), keyName: 'rowKey' }) };
  });

  expectTypeOf(result.current.arr.fields).items.toMatchTypeOf<{ sourceId: string; another: string; rowKey: string }>();
  expect(result.current.arr.fields[0]).toEqual({ sourceId: 'external-id', another: 'one', rowKey: expect.any(String) });
  expect(result.current.form.getValues()).toEqual({ items: [{ id: 'external-id', value: 'one' }] });
});
