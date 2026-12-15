import assert from 'node:assert/strict';

export function expectDefined<T>(value: T|null|undefined, label = 'Expected fixture value'): T {
 assert(value!==undefined&&value!==null,label);
 return value;
}
