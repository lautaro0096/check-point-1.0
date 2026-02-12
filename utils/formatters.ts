/**
 * Formats a number as currency in es-AR locale (1.234,56).
 */
export const formatCurrency = (val: number): string => {
    if (val === undefined || val === null || isNaN(val)) return '0,00';
    return val.toLocaleString('es-AR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
};

/**
 * Parses a localized currency string back to a number.
 * Handles dots as thousands and commas/dots as decimals.
 */
export const parseCurrency = (val: string): number => {
    if (!val) return 0;
    // Remove dots (thousands) and replace comma with dot (decimal)
    const normalized = val.replace(/\./g, '').replace(',', '.');
    return parseFloat(normalized) || 0;
};

/**
 * Formats a string as the user types, adding dots as thousands separators.
 * Normalizes both . and , as decimal separators (to ,).
 * Robustly distinguishes between thousands dots and decimal separators.
 */
export const formatAsYouType = (val: string): string => {
    if (!val) return '';

    // 1. Identify if we should be in decimal mode.
    // Use comma as the definitive decimal separator.
    // If it ends with dot, it's a user intent to start decimals.
    const isDecimalMode = val.includes(',') || val.endsWith('.');

    // 2. Separate Integer and Decimal parts.
    let integerStr = '';
    let decimalStr = '';

    if (val.includes(',')) {
        const parts = val.split(',');
        integerStr = parts[0];
        decimalStr = parts.slice(1).join(''); // Join any extra parts (mop up)
    } else if (val.endsWith('.')) {
        integerStr = val.slice(0, -1);
        decimalStr = '';
    } else {
        integerStr = val;
    }

    // 3. Clean Integer: remove everything except digits (strips the thousands dots)
    const cleanInteger = integerStr.replace(/\D/g, '');

    // 4. Format Integer with dots as thousands separators
    const formattedInteger = cleanInteger.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

    // 5. Combine
    if (isDecimalMode) {
        // Clean decimal part: keep only digits, max 2
        const cleanDecimal = decimalStr.replace(/\D/g, '').substring(0, 2);
        return `${formattedInteger},${cleanDecimal}`;
    }

    return formattedInteger;
};
