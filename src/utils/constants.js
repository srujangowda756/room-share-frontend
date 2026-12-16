export const TOKEN_STORAGE_KEY = 'roomie_adda_access_token';
export const MY_SPACE_STORAGE_KEY = 'roomie_adda_my_space';
export const MAX_PHOTO_SIZE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_PHOTO_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
];

export const MODES = [
  {
    value: 'looking',
    label: 'Looking for a room',
    shortLabel: 'Looking',
    description: 'Set up your profile, diet, and hometown preferences for flatmate introductions.',
  },
  {
    value: 'hosting',
    label: 'Hosting a space',
    shortLabel: 'Hosting',
    description: 'Publish your shared flat, manage vacancies, and calculate monthly per-person splits.',
  },
];

export const GENDER_OPTIONS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
];

export const DIET_OPTIONS = [
  { value: 'veg', label: 'Vegetarian' },
  { value: 'egg', label: 'Eggetarian' },
  { value: 'non_veg', label: 'Non-vegetarian' },
];

export const OCCUPATION_OPTIONS = [
  { value: 'working_professional', label: 'Working professional' },
  { value: 'student', label: 'Student' },
  { value: 'self_employed', label: 'Self-employed' },
  { value: 'other', label: 'Other' },
];

export const DIET_ALLOWED_OPTIONS = [
  { value: 'veg_only', label: 'Vegetarian only' },
  { value: 'veg_and_egg', label: 'Veg & egg allowed' },
  { value: 'all_diets', label: 'All diets welcome' },
];

export const GENDER_PREFERENCE_OPTIONS = [
  { value: 'no_preference', label: 'No preference' },
  { value: 'male', label: 'Male flatmates' },
  { value: 'female', label: 'Female flatmates' },
];

export const CLEANING_TYPE_OPTIONS = [
  { value: 'self', label: 'Self-managed' },
  { value: 'maid', label: 'House help / maid' },
];

export const COOKING_TYPE_OPTIONS = [
  { value: 'self', label: 'Self-cooked' },
  { value: 'cook', label: 'Shared cook' },
  { value: 'outside', label: 'Tiffin / outside' },
];

export const SPACE_STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'filled', label: 'Filled' },
];
