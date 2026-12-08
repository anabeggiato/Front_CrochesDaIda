import { fireEvent, render, screen } from '@testing-library/react';
import { SalesDialog } from './SalesDialog';

describe('SalesDialog', () => {
  it('provides a labelled modal, moves focus to close and closes on Escape', () => {
    const close = jest.fn();
    render(
      <SalesDialog onClose={close} title="Detalhe">
        Conteúdo
      </SalesDialog>,
    );
    expect(screen.getByRole('dialog', { name: 'Detalhe' })).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('button', { name: 'Fechar' })).toHaveFocus();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(close).toHaveBeenCalledTimes(1);
  });

  it('keeps keyboard focus inside the dialog', () => {
    render(
      <SalesDialog onClose={jest.fn()} title="Detalhe">
        <button type="button">Ação</button>
      </SalesDialog>,
    );
    const close = screen.getByRole('button', { name: 'Fechar' });
    const action = screen.getByRole('button', { name: 'Ação' });
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(action).toHaveFocus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(close).toHaveFocus();
  });
});
