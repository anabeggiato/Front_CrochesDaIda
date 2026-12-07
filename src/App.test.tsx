import { render, screen } from '@testing-library/react';
import { App } from '@/App';

describe('infraestrutura inicial', () => {
  it('renderiza a página mínima do projeto', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Frontend inicializado' })).toBeInTheDocument();
  });
});
