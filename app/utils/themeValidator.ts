import type { ValidateFunction } from 'ajv';
import type { ThemeFamilyContent } from '../themeFamily';
import validator from './themeValidatorAjv.mjs';

export type ThemeError = { path: string; message: string };

export const themeValidator = validator as ValidateFunction<ThemeFamilyContent>;

/** Describes why the last `themeValidator` call failed. */
export function getThemeErrors(): ThemeError[] {
  return (themeValidator.errors ?? []).map(({ instancePath, message, params }) => ({
    path: instancePath,
    message: [message, ...Object.values(params)].join(' '),
  }));
}
