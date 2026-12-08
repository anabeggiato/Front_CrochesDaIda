import { fireEvent, render, screen } from '@testing-library/react';
import { SaleWizardDialog } from './SaleWizardDialog';
import { useCreateSale, useSaleProducts, useSalesChannels } from '@/features/sales/hooks/useSales';
import { HttpError } from '@/api/client';

jest.mock('@/features/sales/hooks/useSales', () => ({
  useCreateSale: jest.fn(),
  useSaleProducts: jest.fn(),
  useSalesChannels: jest.fn(),
}));

describe('SaleWizardDialog', () => {
  beforeEach(() => {
    jest.mocked(useSalesChannels).mockReturnValue({
      data: [
        { id: '00000000-0000-4000-8000-000000000001', name: 'Instagram', isActive: true },
        { id: '00000000-0000-4000-8000-000000000002', name: 'Inativo', isActive: false },
      ] as never,
      isPending: false,
    } as never);
    jest.mocked(useSaleProducts).mockReturnValue({ data: [], isPending: false } as never);
    jest
      .mocked(useCreateSale)
      .mockReturnValue({ mutateAsync: jest.fn(), isPending: false } as never);
  });

  it('offers active channels and preserves header values when returning from the next step', async () => {
    render(<SaleWizardDialog onClose={jest.fn()} onSuccess={jest.fn()} />);
    expect(screen.getByRole('option', { name: 'Instagram' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Inativo' })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Canal de venda'), {
      target: { value: '00000000-0000-4000-8000-000000000001' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(await screen.findByText('Etapa 2 de 3 · Itens')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Voltar' }));
    expect(screen.getByLabelText('Canal de venda')).toHaveValue(
      '00000000-0000-4000-8000-000000000001',
    );
  });

  it('shows current price and stock, calculates the line total, and sends no unit price', async () => {
    const mutateAsync = jest.fn().mockResolvedValue({ id: 'sale', totalAmount: 18 });
    jest.mocked(useCreateSale).mockReturnValue({ mutateAsync, isPending: false } as never);
    jest.mocked(useSaleProducts).mockReturnValue({
      data: [
        {
          id: '00000000-0000-4000-8000-000000000003',
          name: 'Bolsa',
          price: 20,
          stockQuantity: 3,
          isAvailable: true,
        },
      ] as never,
      isPending: false,
    } as never);
    const onSuccess = jest.fn();
    render(<SaleWizardDialog onClose={jest.fn()} onSuccess={onSuccess} />);
    fireEvent.change(screen.getByLabelText('Canal de venda'), {
      target: { value: '00000000-0000-4000-8000-000000000001' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    await screen.findByText('Etapa 2 de 3 · Itens');
    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: '00000000-0000-4000-8000-000000000003' },
    });
    fireEvent.change(screen.getByLabelText('Desconto do item 1'), { target: { value: '2,00' } });
    expect(screen.getByLabelText('Preço unitário 1')).toHaveValue('R$ 20,00');
    expect(screen.getByText(/Estoque: 3/)).toBeInTheDocument();
    expect(screen.getByLabelText('Total líquido do item 1')).toHaveValue('R$ 18,00');
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    await screen.findByText('Etapa 3 de 3 · Revisão');
    fireEvent.click(screen.getByRole('button', { name: 'Registrar venda' }));
    await screen.findByText('Os valores finais são calculados pelo servidor ao salvar.');
    expect(mutateAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        items: [
          {
            productId: '00000000-0000-4000-8000-000000000003',
            quantity: 1,
            discountAmount: 2,
          },
        ],
      }),
    );
    expect(mutateAsync.mock.calls[0][0].items[0]).not.toHaveProperty('unitPrice');
    expect(onSuccess).toHaveBeenCalledWith({ id: 'sale', totalAmount: 18 });
  });

  it('keeps the form open on a 409 so the item quantity can be corrected', async () => {
    const mutateAsync = jest
      .fn()
      .mockRejectedValue(new HttpError(409, 'Estoque insuficiente para Bolsa.'));
    jest.mocked(useCreateSale).mockReturnValue({ mutateAsync, isPending: false } as never);
    jest.mocked(useSaleProducts).mockReturnValue({
      data: [
        {
          id: '00000000-0000-4000-8000-000000000003',
          name: 'Bolsa',
          price: 20,
          stockQuantity: 3,
          isAvailable: true,
        },
      ] as never,
      isPending: false,
    } as never);
    render(<SaleWizardDialog onClose={jest.fn()} onSuccess={jest.fn()} />);
    fireEvent.change(screen.getByLabelText('Canal de venda'), {
      target: { value: '00000000-0000-4000-8000-000000000001' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    await screen.findByText('Etapa 2 de 3 · Itens');
    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: '00000000-0000-4000-8000-000000000003' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    await screen.findByText('Etapa 3 de 3 · Revisão');
    fireEvent.click(screen.getByRole('button', { name: 'Registrar venda' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Estoque insuficiente para Bolsa');
    expect(screen.getByText('Etapa 2 de 3 · Itens')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveValue('00000000-0000-4000-8000-000000000003');
  });
});
