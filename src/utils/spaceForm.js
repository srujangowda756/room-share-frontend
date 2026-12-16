import { parseOptionalInt } from './formatters';

let nextResidentKey = 1;

/**
 * Create a new resident form row with a stable client-side React key.
 */
export function createResidentRow(city = '', gender = '') {
  nextResidentKey += 1;
  return { _key: `resident-${nextResidentKey}`, city, gender };
}

/**
 * Return initial empty state for the MySpace form.
 */
export function emptySpaceForm() {
  return {
    city: '',
    area: '',
    move_in_date: '',
    max_flatmates: '3',
    current_people: '1',
    smoking_allowed: false,
    drinking_allowed: false,
    diet_allowed: 'all_diets',
    preferred_gender: 'no_preference',
    rent_total: '',
    rent_share_override: '',
    grocery_total: '',
    grocery_share_override: '',
    cleaning_type: '',
    cleaning_total: '',
    cleaning_share_override: '',
    cooking_type: '',
    cooking_total: '',
    cooking_share_override: '',
    residents: [],
  };
}

/**
 * Convert an API space record into controlled form state.
 */
export function spaceToForm(space) {
  const residents = Array.isArray(space.residents)
    ? space.residents.map((row) => createResidentRow(row.city || '', row.gender || ''))
    : [];

  return {
    city: space.city || '',
    area: space.area || '',
    move_in_date: space.move_in_date || '',
    max_flatmates: String(space.max_flatmates ?? 2),
    current_people: String(space.current_people ?? 1),
    smoking_allowed: Boolean(space.smoking_allowed),
    drinking_allowed: Boolean(space.drinking_allowed),
    diet_allowed: space.diet_allowed || 'all_diets',
    preferred_gender: space.preferred_gender || 'no_preference',
    rent_total: space.rent_total ?? '',
    rent_share_override: space.rent_share_override ?? '',
    grocery_total: space.grocery_total ?? '',
    grocery_share_override: space.grocery_share_override ?? '',
    cleaning_type: space.cleaning_type || '',
    cleaning_total: space.cleaning_total ?? '',
    cleaning_share_override: space.cleaning_share_override ?? '',
    cooking_type: space.cooking_type || '',
    cooking_total: space.cooking_total ?? '',
    cooking_share_override: space.cooking_share_override ?? '',
    residents,
  };
}

/**
 * Serialize MySpace form state into the backend API payload shape.
 */
export function buildSpacePayload(form) {
  const maxFlatmates = Math.min(20, Math.max(2, Number(form.max_flatmates) || 2));
  const currentPeople = Math.min(
    maxFlatmates,
    Math.max(1, Number(form.current_people) || 1),
  );

  return {
    city: form.city.trim(),
    area: form.area.trim(),
    move_in_date: form.move_in_date,
    max_flatmates: maxFlatmates,
    current_people: currentPeople,
    smoking_allowed: Boolean(form.smoking_allowed),
    drinking_allowed: Boolean(form.drinking_allowed),
    diet_allowed: form.diet_allowed,
    preferred_gender: form.preferred_gender,
    rent_total: parseOptionalInt(form.rent_total),
    rent_share_override: parseOptionalInt(form.rent_share_override),
    grocery_total: parseOptionalInt(form.grocery_total),
    grocery_share_override: parseOptionalInt(form.grocery_share_override),
    cleaning_type: form.cleaning_type || null,
    cleaning_total: parseOptionalInt(form.cleaning_total),
    cleaning_share_override: parseOptionalInt(form.cleaning_share_override),
    cooking_type: form.cooking_type || null,
    cooking_total: parseOptionalInt(form.cooking_total),
    cooking_share_override: parseOptionalInt(form.cooking_share_override),
    residents: form.residents
      .filter((row) => row.city.trim() || row.gender)
      .map((row) => ({
        city: row.city.trim() || null,
        gender: row.gender || null,
      })),
  };
}
