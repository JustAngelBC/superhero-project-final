export function text(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function optionalText(value: unknown): string | null {
  if (value === undefined || value === null || value === '') {
    return null;
  }

  return text(value);
}

export function email(value: unknown): string | null {
  const candidate = text(value)?.toLowerCase();

  if (!candidate || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidate)) {
    return null;
  }

  return candidate;
}

export function positiveInt(value: unknown): number | null {
  const numberValue = typeof value === 'number' ? value : Number.parseInt(String(value), 10);

  if (!Number.isInteger(numberValue) || numberValue <= 0) {
    return null;
  }

  return numberValue;
}

export function nonNegativeInt(value: unknown): number | null {
  const numberValue = typeof value === 'number' ? value : Number.parseInt(String(value), 10);

  if (!Number.isInteger(numberValue) || numberValue < 0) {
    return null;
  }

  return numberValue;
}

export function routeId(value: string | string[] | undefined): number | null {
  const rawValue = Array.isArray(value) ? value[0] : value;
  return positiveInt(rawValue);
}

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
