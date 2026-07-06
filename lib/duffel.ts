import { Duffel } from '@duffel/api';

function makeDuffel() {
  const token = process.env.DUFFEL_API_KEY;
  if (!token) throw new Error('DUFFEL_API_KEY environment variable is not set');
  return new Duffel({ token });
}

let _duffel: Duffel | undefined;
export function getDuffel() {
  if (!_duffel) _duffel = makeDuffel();
  return _duffel;
}
