import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Modal } from '@/components/common/Modal';
import { useCreateCollection, useUpdateCollection } from '@/features/collections/hooks/useCollections';
import type { Collection, CollectionPayload } from '@/features/collections/types/collections';
import { collectionPayloadSchema } from '@/features/collections/types/collections';
import { slugifyCollectionName } from '@/features/collections/utils/slugifyCollectionName';

type Props = {
  collection?: Collection;
  onClose: () => void;
  onSaved: () => void;
};

export function CollectionFormDialog({ collection, onClose, onSaved }: Props) {
  const createMutation = useCreateCollection();
  const updateMutation = useUpdateCollection();
  const [errorMessage, setErrorMessage] = useState('');
  const [slugEdited, setSlugEdited] = useState(false);
  const previousName = useRef(collection?.name ?? '');
  const form = useForm<CollectionPayload>({
    resolver: zodResolver(collectionPayloadSchema),
    defaultValues: {
      name: collection?.name ?? '',
      slug: collection?.slug ?? '',
      description: collection?.description ?? '',
      isActive: collection?.isActive ?? true,
    },
  });
  const name = useWatch({ control: form.control, name: 'name' });
  const isPending = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    if (name !== previousName.current && !slugEdited) {
      form.setValue('slug', slugifyCollectionName(name), { shouldValidate: true });
    }
    previousName.current = name;
  }, [form, name, slugEdited]);

  async function submit(values: CollectionPayload) {
    setErrorMessage('');
    try {
      if (collection) await updateMutation.mutateAsync({ id: collection.id, payload: values });
      else await createMutation.mutateAsync(values);
      onSaved();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Não foi possível salvar a coleção.');
    }
  }

  return (
    <Modal onClose={onClose} title={collection ? 'Editar coleção' : 'Nova coleção'} subtitle={collection ? 'Atualização' : 'Cadastro'}>
      {errorMessage && <p className="mb-4 rounded-xl bg-[var(--danger-bg)] p-3 text-sm text-[#8a2a2a]" role="alert">{errorMessage}</p>}
      <form className="space-y-4" noValidate onSubmit={form.handleSubmit(submit)}>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--text-muted)]" htmlFor="collection-name">Nome</label>
          <input className="form-control" id="collection-name" {...form.register('name')} />
          {form.formState.errors.name?.message && <small className="mt-1 block text-xs text-[#8a2a2a]" role="alert">{form.formState.errors.name.message}</small>}
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--text-muted)]" htmlFor="collection-slug">Slug</label>
          <input
            className="form-control"
            id="collection-slug"
            {...form.register('slug', {
              onChange: () => setSlugEdited(true),
            })}
          />
          <small className="mt-1 block text-xs text-[var(--text-muted)]">Sugerido a partir do nome; confirme ou edite.</small>
          {form.formState.errors.slug?.message && <small className="mt-1 block text-xs text-[#8a2a2a]" role="alert">{form.formState.errors.slug.message}</small>}
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--text-muted)]" htmlFor="collection-description">Descrição</label>
          <textarea className="form-control min-h-20 resize-y" id="collection-description" {...form.register('description')} />
          <small className="mt-1 block text-xs text-[var(--text-muted)]">Opcional</small>
        </div>
        <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4">
          <span>
            <span className="block text-sm font-semibold">Ativa</span>
            <span className="block text-xs text-[var(--text-muted)]">Indica se a coleção está em uso</span>
          </span>
          <span className="relative inline-flex h-[26px] w-11 shrink-0">
            <input aria-label="Ativa" className="peer sr-only" type="checkbox" {...form.register('isActive')} />
            <span className="absolute inset-0 rounded-full bg-[#d8c9dc] transition peer-checked:bg-[var(--primary)] peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--primary)]" />
            <span className="absolute top-1 left-1 h-[18px] w-[18px] rounded-full bg-white transition peer-checked:translate-x-[18px]" />
          </span>
        </label>
        <footer className="flex items-center justify-between gap-3 pt-1">
          <button className="min-h-11 rounded-[14px] border border-[#ddd3e2] bg-white px-5 text-sm font-semibold text-[var(--primary-dark)]" disabled={isPending} onClick={onClose} type="button">Cancelar</button>
          <button className="min-h-11 rounded-[14px] bg-[var(--primary)] px-5 text-sm font-semibold text-white disabled:opacity-60" disabled={isPending} type="submit">{isPending ? 'Salvando…' : 'Salvar'}</button>
        </footer>
      </form>
    </Modal>
  );
}
