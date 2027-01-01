<div align="center">
  <a href="https://react-hook-form.com" title="React Hook Form - Simple React forms validation">
    <img
      src="https://react-hook-form.com/images/react-hook-form-og.png"
      alt="React Hook Form Logo"
    />
  </a>
</div>

<p align="center">
  Performant, flexible and extensible forms with easy to use validation.
</p>

## React Hook Form Lenses

> [!WARNING]
> **`@hookform/lenses` is deprecated.**
>
> React Hook Form now provides a built-in [`select`](https://react-hook-form.com/docs/useform/select) API, available from **v7.95.0**.
>
> We recommend migrating to `select` for all new and existing projects.

The `select` API brings the type-safe, composable approach of Lenses directly into React Hook Form. You can scope form fields, reshape data structures, and build reusable form components without an additional dependency.

## Installation

```bash
npm install react-hook-form@latest
```

## Quickstart

```tsx
import { useForm, useFieldArray, type FormSelection } from 'react-hook-form';

type Person = {
  name: string;
  surname: string;
};

type FormValues = {
  firstName: string;
  lastName: string;
  children: Person[];
};

function FormComponent() {
  const { handleSubmit, select } = useForm<FormValues>({
    defaultValues: {
      children: [],
    },
  });

  return (
    <form onSubmit={handleSubmit(console.log)}>
      <PersonForm
        person={select({
          name: 'firstName',
          surname: 'lastName',
        })}
      />
      <ChildForm childrenSelection={select('children')} />
      <input type="submit" />
    </form>
  );
}

function ChildForm({
  childrenSelection,
}: {
  childrenSelection: FormSelection<Person[]>;
}) {
  const { fields, append } = useFieldArray({
    control: childrenSelection.control,
  });

  return (
    <>
      <button type="button" onClick={() => append({ name: '', surname: '' })}>
        Add child
      </button>
      {childrenSelection.map(fields, (field, person) => (
        <PersonForm key={field.id} person={person} />
      ))}
    </>
  );
}

function PersonForm({ person }: { person: FormSelection<Person> }) {
  return (
    <div>
      <StringInput field={person.select('name')} />
      <StringInput field={person.select('surname')} />
    </div>
  );
}

function StringInput({ field }: { field: FormSelection<string> }) {
  return <input {...field.register()} />;
}
```

## Migration Guide

Migrating from `@hookform/lenses` to `select` is straightforward. Most existing patterns have a direct equivalent in React Hook Form.

### API comparison

| `@hookform/lenses` | `react-hook-form` |
| --- | --- |
| `useLens({ control })` | `useForm().select` |
| `Lens<T>` | `FormSelection<T>` |
| `lens.focus('name')` | `select('name')` |
| `lens.reflect(...)` | `select({ ... })` |
| `lens.interop((ctrl, name) => ctrl.register(name))` | `field.register()` |
| `lens.map(fields, callback)` | `selection.map(fields, callback)` |
| `useFieldArray(lens.interop())` | `useFieldArray({ control: selection.control })` |

### 1. Update your imports

**Before**

```tsx
import { useForm } from 'react-hook-form';
import { Lens, useLens } from '@hookform/lenses';
import { useFieldArray } from '@hookform/lenses/rhf';
```

**After**

```tsx
import {
  useForm,
  useFieldArray,
  type FormSelection,
} from 'react-hook-form';
```

### 2. Replace `useLens` and `focus`

`select` is available directly from `useForm` and `useFormContext`.

**Before**

```tsx
const { control } = useForm<FormValues>();
const lens = useLens({ control });

const children = lens.focus('children');
```

**After**

```tsx
const { select } = useForm<FormValues>();

const children = select('children');
```

Selections are composable, so you can continue selecting nested fields.

```tsx
const user = select('user');
const address = user.select('address');
const city = address.select('city');
```

### 3. Replace `reflect` with `select`

Use an object map to reshape fields. Each key represents the name your component expects, and each value represents the original field path.

**Before**

```tsx
const person = lens.reflect(({ firstName, lastName }) => ({
  name: firstName,
  surname: lastName,
}));
```

**After**

```tsx
const person = select({
  name: 'firstName',
  surname: 'lastName',
});
```

The original form structure and submitted values remain unchanged.

### 4. Replace `Lens` with `FormSelection`

Reusable components can receive a `FormSelection<T>` with the same value type.

**Before**

```tsx
function StringInput({ lens }: { lens: Lens<string> }) {
  return <input {...lens.interop((ctrl, name) => ctrl.register(name))} />;
}
```

**After**

```tsx
function StringInput({ field }: { field: FormSelection<string> }) {
  return <input {...field.register()} />;
}
```

For object selections, you can register fields using relative names.

```tsx
function PersonForm({ person }: { person: FormSelection<Person> }) {
  return (
    <>
      <input {...person.register('name')} />
      <input {...person.register('surname')} />
    </>
  );
}
```

### 5. Migrate field arrays

Import `useFieldArray` directly from `react-hook-form` and pass the array selection's `control`.

**Before**

```tsx
const children = lens.focus('children');

const { fields, append } = useFieldArray(children.interop());

children.map(fields, (field, lens) => (
  <PersonForm key={field.id} lens={lens} />
));
```

**After**

```tsx
const children = select('children');

const { fields, append } = useFieldArray({
  control: children.control,
});

children.map(fields, (field, person) => (
  <PersonForm key={field.id} person={person} />
));
```

### 6. Remove the dependency

Once you have migrated all existing Lenses usage, remove the package.

```bash
npm uninstall @hookform/lenses
```

## Benefits of `select`

- **Built-in** — No additional dependency required.
- **Type-safe** — Field paths and values are inferred from your form type.
- **Composable** — Select nested fields and reshape form structures.
- **Reusable** — Share components across different form structures.
- **Cached** — Repeated selections return stable references.
- **Integrated** — Works directly with React Hook Form's existing hooks and methods.

## Reactivity

Calling `select` does not create a subscription. To subscribe to value or form state changes within a child component, use `useWatch` or `useFormState` with the selection's `control`.

```tsx
import { useWatch, type FormSelection } from 'react-hook-form';

function PersonPreview({ person }: { person: FormSelection<Person> }) {
  const name = useWatch({
    control: person.control,
    name: 'name',
  });

  return <p>{name}</p>;
}
```

## Documentation

For the complete API reference, examples, and advanced usage, visit the [React Hook Form `select` documentation](https://react-hook-form.com/docs/useform/select).

## Legacy Resources

- [Lenses Examples](https://github.com/react-hook-form/lenses/tree/main/examples/stories)
- [Known Compatibility Issues](https://github.com/react-hook-form/react-hook-form/issues/13009)
