import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Modal } from '@/components/common/Modal';
import type { Category, Collection, CreateProduct, Product, UpdateProduct } from '@/features/products/types/products';
import { createProductSchema } from '@/features/products/types/products';
import { useCreateProduct, useUpdateProduct } from '@/features/products/hooks/useProducts';

const stepNames = ['Dados', 'Medidas e preço', 'Venda e estoque'];
const stepFields: (keyof CreateProduct)[][] = [
  ['name', 'description', 'categoryId', 'collectionId'],
  ['height', 'width', 'weight', 'price'],
  ['isAvailable', 'stockQuantity'],
] as const;

type Props = {
  product?: Product;
  categories: Category[];
  collections: Collection[];
  onClose: () => void;
  onSaved: () => void;
};

export function ProductFormDialog({ product, categories, collections, onClose, onSaved }: Props) {
  const isEditing = Boolean(product);
  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();
  const [step, setStep] = useState(1);
  const [errorMessage, setErrorMessage] = useState('');
  const form = useForm<CreateProduct>({
    resolver: zodResolver(createProductSchema),
    defaultValues: {
      name: product?.name ?? '',
      description: product?.description ?? '',
      height: product?.height,
      width: product?.width,
      weight: product?.weight,
      price: product?.price,
      isAvailable: product?.isAvailable ?? true,
      collectionId: product?.collectionId ?? '',
      categoryId: product?.categoryId ?? '',
      stockQuantity: product?.stockQuantity ?? 0,
    },
  });
  const isAvailable = useWatch({ control: form.control, name: 'isAvailable' });
  const isPending = createMutation.isPending || updateMutation.isPending;

  async function continueStep() {
    const fields = stepFields[step - 1];
    if (await form.trigger(fields)) setStep((current) => current + 1);
  }

  async function submit(values: CreateProduct) {
    setErrorMessage('');
    try {
      if (product) {
        const payload: UpdateProduct = {
          name: values.name,
          description: values.description,
          height: values.height,
          width: values.width,
          weight: values.weight,
          price: values.price,
          isAvailable: values.isAvailable,
          collectionId: values.collectionId,
          categoryId: values.categoryId,
        };
        await updateMutation.mutateAsync({ id: product.id, payload });
      } else {
        await createMutation.mutateAsync(values);
      }
      onSaved();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Não foi possível salvar o produto.',
      );
    }
  }

  const subtitle = `Etapa ${step} de 3 · ${stepNames[step - 1]}`;
  const fields = form.formState.errors;

  return (
    <Modal
      onClose={onClose}
      title={isEditing ? 'Editar produto' : 'Novo produto'}
      subtitle={subtitle}
      wide
    >
      <div
        aria-label={`Etapa ${step} de 3`}
        aria-valuemax={3}
        aria-valuemin={1}
        aria-valuenow={step}
        className="mb-5 grid grid-cols-3 gap-2"
        role="progressbar"
      >
        {stepNames.map((name, index) => (
          <span
            aria-hidden="true"
            className={`h-1.5 rounded-full ${index + 1 <= step ? 'bg-[var(--primary)]' : 'bg-[var(--border)]'}`}
            key={name}
          />
        ))}
      </div>
      {errorMessage && (
        <p className="mb-4 rounded-xl bg-[var(--danger-bg)] p-3 text-sm text-[#8a2a2a]" role="alert">
          {errorMessage}
        </p>
      )}

      <form className="space-y-4" noValidate onSubmit={form.handleSubmit(submit)}>
        {step === 1 && (
          <div className="space-y-4">
            <Field label="Nome" error={fields.name?.message}>
              <input className="form-control" {...form.register('name')} />
            </Field>
            <Field label="Descrição" hint="Opcional" error={fields.description?.message}>
              <textarea className="form-control min-h-20 resize-y" {...form.register('description')} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Categoria" error={fields.categoryId?.message}>
                <select className="form-control" {...form.register('categoryId')}>
                  <option value="">Selecionar</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Coleção" error={fields.collectionId?.message}>
                <select className="form-control" {...form.register('collectionId')}>
                  <option value="">Selecionar</option>
                  {collections.map((collection) => (
                    <option key={collection.id} value={collection.id}>
                      {collection.name}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Altura (cm)" hint="Maior que zero" error={fields.height?.message}>
                <input
                  className="form-control"
                  min="0.01"
                  step="any"
                  type="number"
                  {...form.register('height', { valueAsNumber: true })}
                />
              </Field>
              <Field label="Largura (cm)" hint="Maior que zero" error={fields.width?.message}>
                <input
                  className="form-control"
                  min="0.01"
                  step="any"
                  type="number"
                  {...form.register('width', { valueAsNumber: true })}
                />
              </Field>
              <Field label="Peso (g)" hint="Maior que zero" error={fields.weight?.message}>
                <input
                  className="form-control"
                  min="0.01"
                  step="any"
                  type="number"
                  {...form.register('weight', { valueAsNumber: true })}
                />
              </Field>
            </div>
            <Field label="Preço" hint="Maior que zero · usado nas novas vendas" error={fields.price?.message}>
              <div className="flex min-h-11 items-center rounded-xl border border-[#ddd3e2] bg-white focus-within:ring-2 focus-within:ring-[var(--primary)]">
                <span className="pl-3 text-sm font-normal text-[var(--text)]">R$</span>
                <input
                  className="min-h-11 min-w-0 flex-1 rounded-xl bg-transparent px-2 text-sm font-normal text-[var(--text)] outline-none"
                  inputMode="decimal"
                  min="0.01"
                  step="0.01"
                  type="number"
                  {...form.register('price', { valueAsNumber: true })}
                />
              </div>
            </Field>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4">
              <span>
                <span className="block text-sm font-semibold">Disponível para venda</span>
                <span className="block text-xs text-[var(--text-muted)]">
                  {isAvailable
                    ? 'Disponível em novas vendas'
                    : 'Desligado: não aceito em novas vendas'}
                </span>
              </span>
              <span className="relative inline-flex h-[26px] w-11 shrink-0">
                <input
                  aria-label="Disponível para venda"
                  className="peer sr-only"
                  type="checkbox"
                  {...form.register('isAvailable')}
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full bg-[#d6d6d6] transition-colors after:absolute after:left-1 after:top-1 after:size-[18px] after:rounded-full after:bg-white after:transition-transform peer-checked:bg-[var(--primary)] peer-checked:after:translate-x-[18px] peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--primary)] peer-focus-visible:ring-offset-2"
                />
              </span>
            </label>
            {!isEditing && (
              <Field
                label="Estoque inicial"
                hint="Só no cadastro. Depois use Ajustar estoque."
                error={fields.stockQuantity?.message}
              >
                <input
                  className="form-control"
                  min="0"
                  step="1"
                  type="number"
                  {...form.register('stockQuantity', { valueAsNumber: true })}
                />
              </Field>
            )}
          </div>
        )}

        <footer className="flex items-center justify-between pt-2">
          {step === 1 ? (
            <button
              className="min-h-11 rounded-xl border border-[#ddd3e2] px-5 font-semibold text-[var(--primary-dark)]"
              onClick={onClose}
              type="button"
            >
              Cancelar
            </button>
          ) : (
            <button
              className="min-h-11 rounded-xl border border-[#ddd3e2] px-5 font-semibold text-[var(--primary-dark)]"
              onClick={() => setStep((current) => current - 1)}
              type="button"
            >
              Voltar
            </button>
          )}
          {step < 3 ? (
            <button
              className="min-h-11 rounded-[14px] bg-[var(--primary)] px-5 font-semibold text-white"
              onClick={() => void continueStep()}
              type="button"
            >
              Continuar
            </button>
          ) : (
            <button
              className="min-h-11 rounded-[14px] bg-[var(--primary)] px-5 font-semibold text-white disabled:opacity-50"
              disabled={isPending}
              type="submit"
            >
              {isPending ? 'Salvando…' : isEditing ? 'Salvar alterações' : 'Criar produto'}
            </button>
          )}
        </footer>
      </form>
    </Modal>
  );
}

function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-xs font-semibold text-[var(--text-muted)]">
      {label}
      {children}
      {hint && <small className="mt-1 block text-xs font-normal">{hint}</small>}
      <small className="block min-h-4 text-[#8a2a2a]">{error}</small>
    </label>
  );
}
