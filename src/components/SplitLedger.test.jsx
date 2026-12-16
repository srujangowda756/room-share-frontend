import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SplitLedger } from './SplitLedger';

describe('SplitLedger', () => {
  it('renders occupancy, per-flatmate total, and override pills', () => {
    render(
      <SplitLedger
        maxFlatmates={3}
        currentPeople={2}
        rentTotal={42000}
        rentShare={15000}
        rentIsOverride
        groceryTotal={9000}
        groceryShare={3000}
        cleaningType="maid"
        cleaningTotal={2400}
        cleaningShare={800}
        cookingType="cook"
        cookingTotal={6000}
        cookingShare={2000}
        residentCityCounts={{ Pune: 1, Jaipur: 1 }}
      />,
    );

    expect(screen.getByText('1 vacancy open')).toBeInTheDocument();
    expect(screen.getByText('Custom share')).toBeInTheDocument();
    expect(screen.getAllByText('Equal split')).toHaveLength(3);
    expect(screen.getByText('Pune: 1')).toBeInTheDocument();
    expect(screen.getByText('₹20,800')).toBeInTheDocument();
  });
});
