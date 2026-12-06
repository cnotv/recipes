// Keys are lower case. Only languages the site imports from (de, it, ja, th) need entries.
const ENGLISH_CUISINE_BY_SOURCE_NAME: Record<string, string> = {
  italiana: 'Italian',
  italiano: 'Italian',
  italienisch: 'Italian',
  イタリア料理: 'Italian',
  อาหารอิตาเลียน: 'Italian',
  tedesca: 'German',
  deutsch: 'German',
  francese: 'French',
  französisch: 'French',
  giapponese: 'Japanese',
  japanisch: 'Japanese',
  日本料理: 'Japanese',
  和食: 'Japanese',
  อาหารญี่ปุ่น: 'Japanese',
  cinese: 'Chinese',
  chinesisch: 'Chinese',
  中華料理: 'Chinese',
  indiana: 'Indian',
  indisch: 'Indian',
  coreana: 'Korean',
  koreanisch: 'Korean',
  thailandese: 'Thai',
  thailändisch: 'Thai',
  อาหารไทย: 'Thai',
}

/** The English cuisine name the site already uses; a name with no entry is kept as written. */
export const normalizeCuisine = (name: string): string => ENGLISH_CUISINE_BY_SOURCE_NAME[name.trim().toLowerCase()] ?? name
