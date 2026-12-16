import { describe, expect, it } from 'vitest';
import { buildSpacePayload, emptySpaceForm, spaceToForm } from './spaceForm';

describe('spaceForm', () => {
  it('clamps max_flatmates and current_people and filters empty resident rows', () => {
    const form = {
      ...emptySpaceForm(),
      city: ' Bengaluru ',
      area: ' Indiranagar ',
      move_in_date: '2026-12-20',
      max_flatmates: '3',
      current_people: '8',
      rent_total: '45000',
      residents: [
        { _key: 'r1', city: ' Pune ', gender: 'male' },
        { _key: 'r2', city: '   ', gender: '' },
      ],
    };

    const payload = buildSpacePayload(form);
    expect(payload.city).toBe('Bengaluru');
    expect(payload.area).toBe('Indiranagar');
    expect(payload.max_flatmates).toBe(3);
    expect(payload.current_people).toBe(3);
    expect(payload.rent_total).toBe(45000);
    expect(payload.residents).toEqual([{ city: 'Pune', gender: 'male' }]);
  });

  it('converts API space objects back into form state', () => {
    const form = spaceToForm({
      city: 'Pune',
      area: 'Baner',
      move_in_date: '2027-01-01',
      max_flatmates: 4,
      current_people: 2,
      residents: [{ city: 'Nagpur', gender: 'female' }],
    });

    expect(form.max_flatmates).toBe('4');
    expect(form.current_people).toBe('2');
    expect(form.residents).toHaveLength(1);
    expect(form.residents[0].city).toBe('Nagpur');
    expect(form.residents[0]._key).toMatch(/^resident-/);
  });
});
