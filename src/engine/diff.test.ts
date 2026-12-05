import { expect, it } from 'vitest';
import { diffCharacters } from './diff';
it('marks changed characters on each side without losing text', () => { const [left,right]=diffCharacters('Ravi','Raju'); expect(left.map(x=>x.value).join('')).toBe('Ravi'); expect(right.map(x=>x.value).join('')).toBe('Raju'); expect(left.filter(x=>x.changed).map(x=>x.value).join('')).toBe('vi'); expect(right.filter(x=>x.changed).map(x=>x.value).join('')).toBe('ju'); });
