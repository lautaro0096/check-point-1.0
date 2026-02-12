import { useState, useCallback } from 'react';
import { User } from '../types';

export function useAuth(allUsers: User[]) {
    const [user, setUser] = useState<User | null>(null);
    const [loginError, setLoginError] = useState('');

    const login = useCallback((id: string) => {
        const foundUser = allUsers.find(u => u.id.toLowerCase() === id.trim().toLowerCase());

        if (foundUser) {
            setUser(foundUser);
            setLoginError('');
            return true;
        } else {
            setLoginError('ID de legajo no encontrado.');
            return false;
        }
    }, [allUsers]);

    const logout = useCallback(() => {
        setUser(null);
    }, []);

    return {
        user,
        setUser,
        login,
        logout,
        loginError,
        setLoginError
    };
}
