/* ---------------------------------------------------------------
   INPUT VALIDATION UTILITIES
----------------------------------------------------------------*/

export const validate = {
  isPositiveNumber: (val) => !isNaN(val) && parseFloat(val) > 0,
  isNonNegNumber: (val) => !isNaN(val) && parseFloat(val) >= 0,
  isValidDate: (val) => val && new Date(val) instanceof Date && new Date(val).getTime() > 0,
  isNonEmptyString: (val) => typeof val === 'string' && val.trim().length > 0,
  sanitizeInput: (val, maxLength = 1000) => String(val).slice(0, maxLength).trim(),
};
