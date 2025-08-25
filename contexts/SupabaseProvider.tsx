import React, { createContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { createClient, SupabaseClient, Session, PostgrestError } from '@supabase/supabase-js';
import { SUPABASE_CONFIG } from '../config';

type ConnectionStatus = 'disconnected' | 'connected' | 'error';
type UserRole = 'admin' | 'user';

export interface AuthorizedUser {
    id: string;
    full_name: string;
    email: string;
    phone: string | null;
    role: 'admin' | 'user';
}

interface SupabaseContextType {
    supabase: SupabaseClient | null;
    session: Session | null;
    userRole: UserRole | null;
    connectionStatus: ConnectionStatus;
    error: string | null;
    isLoggingIn: boolean;
    isLoadingInitial: boolean;
    signUpSuccessMessage: string | null;
    loginWithGoogle: () => Promise<void>;
    loginWithPasswordAndPhone: (email: string, password: string, lastFourDigits: string) => Promise<{ error: any | null }>;
    signUpWithPhone: (email: string, password: string, fullName: string, phone: string) => Promise<{ error: any | null }>;
    logout: () => Promise<void>;
    // Admin functions
    updateUser: (user: Partial<AuthorizedUser>) => Promise<{ error: PostgrestError | null }>;
    deleteUser: (userId: string) => Promise<{ error: PostgrestError | null }>;
}

export const SupabaseContext = createContext<SupabaseContextType | undefined>(undefined);

interface SupabaseProviderProps {
    children: ReactNode;
}

export const SupabaseProvider: React.FC<SupabaseProviderProps> = ({ children }) => {
    const [supabase] = useState<SupabaseClient | null>(() => {
        if (SUPABASE_CONFIG.URL && SUPABASE_CONFIG.ANON_KEY) {
            try {
                return createClient(SUPABASE_CONFIG.URL, SUPABASE_CONFIG.ANON_KEY);
            } catch (e) {
                console.error("Supabase client creation error:", e);
                return null;
            }
        }
        return null;
    });

    const [session, setSession] = useState<Session | null>(null);
    const [userRole, setUserRole] = useState<UserRole | null>(null);
    const [connectionStatus] = useState<ConnectionStatus>(() => supabase ? 'connected' : 'error');
    const [error, setError] = useState<string | null>(() => {
        if (!SUPABASE_CONFIG.URL || !SUPABASE_CONFIG.ANON_KEY) {
            return "פרטי החיבור חסרים בקובץ config.ts. יש לעדכן אותו.";
        }
        if (!supabase) {
            return "שגיאה ביצירת החיבור ל-Supabase. בדוק את המסוף (console).";
        }
        return null;
    });
    
    const [isLoggingIn, setIsLoggingIn] = useState(false);
    const [isLoadingInitial, setIsLoadingInitial] = useState(true);
    const [signUpSuccessMessage, setSignUpSuccessMessage] = useState<string | null>(null);

    const handleAuthChange = useCallback(async (newSession: Session | null) => {
        if (!supabase) {
            setIsLoadingInitial(false);
            return;
        }

        if (newSession?.user?.email) {
            const hardcodedAdmins = ['gididaga@gmail.com', 'gideond@tnuva.co.il'];
            const userEmail = newSession.user.email.toLowerCase();
            const isHardcodedAdmin = hardcodedAdmins.includes(userEmail);

            const { data: role, error: rpcError } = await supabase.rpc('get_my_role');
            const dbRole = rpcError ? null : role as UserRole;

            const finalRole = isHardcodedAdmin ? 'admin' : dbRole;

            if (finalRole) {
                setSession(newSession);
                setUserRole(finalRole);
                setError(null);
            } else {
                setError("הגישה נדחתה. המשתמש אינו ברשימת המורשים.");
                await supabase.auth.signOut();
                setSession(null);
                setUserRole(null);
            }
        } else {
            setSession(null);
            setUserRole(null);
        }

        setIsLoggingIn(false);
        setIsLoadingInitial(false);
    }, [supabase]);

    useEffect(() => {
        if (supabase) {
            supabase.auth.getSession().then(({ data: { session } }) => {
                handleAuthChange(session);
            });

            const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
                handleAuthChange(session);
            });

            return () => subscription.unsubscribe();
        } else {
            setIsLoadingInitial(false);
        }
    }, [supabase, handleAuthChange]);

    const loginWithGoogle = useCallback(async () => {
        if (!supabase) return;
        setError(null);
        setIsLoggingIn(true);
        const { error: oauthError } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: { redirectTo: window.location.href },
        });
        if (oauthError) {
            setError(`שגיאה בהתחברות עם גוגל: ${oauthError.message}`);
            setIsLoggingIn(false);
        }
    }, [supabase]);

    const loginWithPasswordAndPhone = useCallback(async (email: string, password: string, lastFourDigits: string) => {
        if (!supabase) return { error: { message: "Supabase not connected" }};
        setIsLoggingIn(true);
        setError(null);

        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        
        if (signInError || !signInData.user) {
            setError('אימייל או סיסמה שגויים.');
            setIsLoggingIn(false);
            return { error: signInError || { message: "User not found" } };
        }

        // MFA Step: Verify phone number
        const { data: userData, error: userError } = await supabase
            .from('authorized_users')
            .select('phone')
            .eq('id', signInData.user.id)
            .single();

        if (userError || !userData?.phone) {
            await supabase.auth.signOut(); // Critical: sign out if verification fails
            setError('לא נמצא מספר טלפון משויך לחשבון. אנא פנה למנהל.');
            setIsLoggingIn(false);
            return { error: userError || { message: "Phone number not found for user." } };
        }

        if (userData.phone.slice(-4) !== lastFourDigits) {
            await supabase.auth.signOut(); // Critical: sign out if verification fails
            setError('4 הספרות האחרונות של הטלפון אינן תואמות.');
            setIsLoggingIn(false);
            return { error: { message: "Phone verification failed." } };
        }
        
        // Success: onAuthStateChange will handle setting the session
        return { error: null };
    }, [supabase]);
    
    const signUpWithPhone = useCallback(async (email: string, password: string, fullName: string, phone: string) => {
        if (!supabase) return { error: { message: "Supabase not connected" }};
        setIsLoggingIn(true);
        setError(null);
        setSignUpSuccessMessage(null);

        const { error: signUpError } = await supabase.auth.signUp({
            email,
            password,
            options: {
                emailRedirectTo: window.location.origin,
                data: {
                    full_name: fullName,
                    phone: phone, // Add phone to metadata
                },
            },
        });

        if (signUpError) {
            setError(signUpError.message);
        } else {
            setSignUpSuccessMessage('נשלח מייל אימות לכתובת שהזנת. יש ללחוץ על הקישור במייל כדי להשלים את ההרשמה.');
        }
        setIsLoggingIn(false);
        return { error: signUpError };
    }, [supabase]);
    
    const logout = useCallback(async () => {
        if (supabase && session) {
            await supabase.auth.signOut();
        }
    }, [supabase, session]);

    // Admin Functions
    const updateUser = useCallback(async (user: Partial<AuthorizedUser>) => {
        if (!supabase || !user.id) return { error: { message: "No Supabase client or user ID", details: "", hint: "", code: "" } as PostgrestError };
        const { id, ...userData } = user;
        const { error } = await supabase.from('authorized_users').update(userData).eq('id', id);
        return { error };
    }, [supabase]);

    const deleteUser = useCallback(async (userId: string) => {
        if (!supabase) return { error: { message: "No Supabase client", details: "", hint: "", code: "" } as PostgrestError };
        
        // Call the secure database function to delete the user completely.
        const { error } = await supabase.rpc('delete_user_by_admin', {
            user_id: userId
        });
    
        // The RPC call returns a PostgrestError on failure, which matches our expected return type.
        return { error };
    }, [supabase]);

    const value: SupabaseContextType = {
        supabase,
        session,
        userRole,
        connectionStatus,
        error,
        isLoggingIn,
        isLoadingInitial,
        signUpSuccessMessage,
        loginWithGoogle,
        loginWithPasswordAndPhone,
        signUpWithPhone,
        logout,
        updateUser,
        deleteUser,
    };

    return <SupabaseContext.Provider value={value}>{children}</SupabaseContext.Provider>;
};