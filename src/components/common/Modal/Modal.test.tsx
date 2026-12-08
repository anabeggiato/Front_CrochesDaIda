import { fireEvent, render, screen } from '@testing-library/react';
import { Modal } from './Modal';

describe('Modal', () => {
  it('labels the dialog, focuses close, and closes with Escape', () => {
    const onClose = jest.fn();
    render(
      <Modal title="Editar produto" subtitle="Etapa 1 de 3" onClose={onClose}>
        <button type="button">Continuar</button>
      </Modal>,
    );

    expect(screen.getByRole('dialog', { name: 'Editar produto' })).toHaveAttribute(
      'aria-modal',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Fechar' })).toHaveFocus();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('keeps keyboard focus inside the dialog', () => {
    render(
      <Modal title="Novo produto" onClose={jest.fn()}>
        <button type="button">Concluir</button>
      </Modal>,
    );
    const close = screen.getByRole('button', { name: 'Fechar' });
    const submit = screen.getByRole('button', { name: 'Concluir' });
    submit.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(close).toHaveFocus();
  });
});
