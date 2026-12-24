export const inspect = {
  custom: Symbol.for('nodejs.util.inspect.custom'),
};

export function inherits(ctor: any, superCtor: any) {
  if (superCtor) {
    ctor.super_ = superCtor;
    Object.setPrototypeOf(ctor.prototype, superCtor.prototype);
  }
}

export function format(...args: unknown[]) {
  return args.map(String).join(' ');
}

export function deprecate<T extends Function>(fn: T): T {
  return fn;
}

export default {
  inspect,
  inherits,
  format,
  deprecate,
};
