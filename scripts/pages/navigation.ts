// The static builder resolves cases from the public index before rendering them.
export function notFound(): never {
  throw new Error('Nepoznat predmet');
}
