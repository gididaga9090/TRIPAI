import React from 'react';
import { useSupabase } from '../hooks/useSupabase';
import { SUPABASE_CONFIG } from '../config';

const ConnectionStatus: React.FC = () => {
    const { connectionStatus, error } = useSupabase();

    if (connectionStatus === 'error' && !error?.includes("מורשים")) {
        return (
            <div className="flex flex-col items-end text-right">
                <div className="flex items-center gap-2 text-red-600">
                    <i className="fa-solid fa-circle-xmark"></i>
                    <span>שגיאת חיבור</span>
                </div>
                <p className="text-xs text-red-500 mt-1">{error}</p>
            </div>
        );
    }
    
    if (connectionStatus === 'connected') {
        return (
            <div className="flex items-center gap-2 text-green-600 font-semibold">
                <i className="fa-solid fa-circle-check"></i>
                <span>החיבור ל-Supabase פעיל</span>
            </div>
        );
    }

    return (
        <div className="flex items-center gap-2 text-gray-500">
            <i className="fa-solid fa-circle-minus"></i>
            <span>לא מחובר</span>
        </div>
    );
}

export const Settings: React.FC = () => {
    const { 
        logout, 
        session
    } = useSupabase();

    const maskKey = (key: string) => {
        if (!key || key.length < 12) return '***';
        return `${key.substring(0, 4)}...${key.substring(key.length - 4)}`;
    };

    const userDisplayName = session?.user?.user_metadata?.full_name || session?.user?.email;

    return (
        <div className="max-w-2xl mx-auto">
            <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">הגדרות וחיבוריות</h1>
            
            <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-700">חיבור לפרויקט Supabase</h2>
                        <p className="text-gray-600 mt-1 text-sm">
                            זהו הבסיס לסנכרון הטיולים שלך לענן.
                        </p>
                    </div>
                    <ConnectionStatus />
                </div>
                
                 <div className="space-y-4 bg-gray-50 p-4 rounded-md border border-gray-200">
                    <div>
                        <p className="block text-sm font-medium text-gray-500">Supabase URL</p>
                        <p className="mt-1 font-mono text-sm text-gray-800 break-all" dir="ltr">
                            {SUPABASE_CONFIG.URL || 'לא הוגדר'}
                        </p>
                    </div>
                    <div>
                        <p className="block text-sm font-medium text-gray-500">מפתח ציבורי (Anon Key)</p>
                         <p className="mt-1 font-mono text-sm text-gray-800" dir="ltr">
                            {maskKey(SUPABASE_CONFIG.ANON_KEY) || 'לא הוגדר'}
                        </p>
                    </div>
                     {(!SUPABASE_CONFIG.URL || !SUPABASE_CONFIG.ANON_KEY) && (
                        <div className="p-3 bg-yellow-100 border-r-4 border-yellow-500 text-yellow-800 rounded-md mt-2">
                            <p className="font-bold">פעולה נדרשת:</p>
                            <p>יש לעדכן את פרטי החיבור בקובץ <code>config.ts</code> ולרענן את הדף.</p>
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
                 <h2 className="text-xl font-semibold text-gray-700 mb-4">אימות משתמש</h2>
                <div className="flex items-start justify-between bg-green-50 p-4 rounded-md">
                    <div>
                        <p className="text-sm text-green-800">מחובר/ת בתור: <span className="font-semibold">{userDisplayName}</span></p>
                        <p className="text-xs mt-1 text-green-700">
                            <i className="fa-solid fa-cloud mr-1"></i>
                            הפרופיל שלך מסונכרן לענן.
                        </p>
                    </div>
                    <button onClick={logout} className="font-semibold text-red-500 hover:text-red-700 text-sm flex-shrink-0 ml-4">התנתק</button>
                </div>
            </div>
        </div>
    );
};