import { fireEvent, render, screen } from '@testing-library/react';
import { DateRangeFilter } from './DateRangeFilter';

describe('DateRangeFilter', () => {
  it('labels and reports both date values', () => {
    const onStartDateChange = jest.fn();
    const onEndDateChange = jest.fn();
    render(
      <DateRangeFilter
        endDate="2026-12-07"
        onEndDateChange={onEndDateChange}
        onStartDateChange={onStartDateChange}
        startDate="2026-12-01"
      />,
    );

    expect(screen.getByLabelText('Data inicial')).toHaveValue('2026-12-01');
    expect(screen.getByLabelText('Data final')).toHaveValue('2026-12-07');
    fireEvent.change(screen.getByLabelText('Data inicial'), { target: { value: '2026-12-02' } });
    fireEvent.change(screen.getByLabelText('Data final'), { target: { value: '2026-12-06' } });
    expect(onStartDateChange).toHaveBeenCalledWith('2026-12-02');
    expect(onEndDateChange).toHaveBeenCalledWith('2026-12-06');
  });
});
