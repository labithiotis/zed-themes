// AJV is not allowed in Edge Runtime
// https://github.com/ajv-validator/ajv/issues/2318
// So we build a standalone validator that does work on edge

import fs from 'node:fs';
import path from 'node:path';
import Ajv from 'ajv';
import standaloneCode from 'ajv/dist/standalone/index.js';
import themeFamilySchema from './themeFamily.json' with { type: 'json' };

const ajv = new Ajv({ code: { source: true, esm: true } });
const validate = ajv.compile(themeFamilySchema);
const moduleCode = standaloneCode(ajv, validate);

fs.writeFileSync(path.resolve(import.meta.dirname, '../app/utils/themeValidatorAjv.mjs'), moduleCode);
