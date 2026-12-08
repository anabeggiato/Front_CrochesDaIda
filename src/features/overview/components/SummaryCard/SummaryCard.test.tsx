import { render, screen } from '@testing-library/react';
import { SummaryCard } from './SummaryCard';

describe('SummaryCard', () => {
  it('presents its label and value', () => {
    render(<SummaryCard label="Faturamento total" value="R$ 87,50" />);

    expect(screen.getByRole('heading', { name: 'Faturamento total' })).toBeInTheDocument();
    expect(screen.getByText('R$ 87,50')).toBeInTheDocument();
  });
});
