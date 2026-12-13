import { describe, expect, it } from 'vitest';
import reducer, { INITIAL_STATE } from './reducer';

describe('root reducer', () => {
  it('combines the feature reducers and provides their initial states', () => {
    expect(reducer(undefined, { type: 'unknown' })).toEqual(INITIAL_STATE);
    expect(Object.keys(reducer(undefined, { type: 'unknown' }))).toEqual(['catalog', 'user', 'offerPage']);
  });
});
