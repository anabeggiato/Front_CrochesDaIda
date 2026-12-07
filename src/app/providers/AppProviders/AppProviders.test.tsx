import { render, screen } from '@testing-library/react';
import { AppProviders } from './AppProviders';

jest.mock('@/app/router/router', () => ({ router: {} }));
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  RouterProvider: () => <div>Router attached</div>,
}));

describe('AppProviders', () => {
  it('composes the global providers around the router', () => {
    render(<AppProviders />);
    expect(screen.getByText('Router attached')).toBeInTheDocument();
  });
});
