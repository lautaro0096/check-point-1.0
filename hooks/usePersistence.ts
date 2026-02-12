import { useState, useEffect } from 'react';

/**
 * A hook that syncs a React state with localStorage.
 * @param key The localStorage key
 * @param initialValue The value to use if no value is found in localStorage
 */
export function usePersistence<T>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
    // State to store our value
    // Pass initial state function to useState so logic is only executed once
    const [storedValue, setStoredValue] = useState<T>(() => {
        try {
            const item = window.localStorage.getItem(key);
            if (item) {
                // Parse date strings back to Date objects if they look like ISO strings
                const parsed = JSON.parse(item, (key, value) => {
                    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value)) {
                        return new Date(value);
                    }
                    return value;
                });

                // Merge with initialValue to ensure new schema fields are present
                if (typeof initialValue === 'object' && initialValue !== null && !Array.isArray(initialValue)) {
                    return { ...initialValue, ...parsed };
                }
                return parsed;
            }
            return initialValue;
        } catch (error) {
            console.error(`Error reading localStorage key "${key}":`, error);
            return initialValue;
        }
    });

    // Return a wrapped version of useState's setter function that
    // persists the new value to localStorage.
    useEffect(() => {
        try {
            window.localStorage.setItem(key, JSON.stringify(storedValue));
        } catch (error) {
            console.error(`Error writing localStorage key "${key}":`, error);
        }
    }, [key, storedValue]);

    return [storedValue, setStoredValue];
}
