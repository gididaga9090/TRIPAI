import React from 'react';
import { useSupabase } from '../hooks/useSupabase';

type View = 'planner' | 'report' | 'settings' | 'whatsnew' | 'user_management';

interface HeaderProps {
    onNavigate: (view: View) => void;
}

export const Header: React.FC<HeaderProps> = ({ onNavigate }) => {
    const { session, logout, userRole } = useSupabase();
    
    return (
        <header className="bg-white shadow-md p-4">
            <div className="container mx-auto flex items-center justify-between gap-4">
                <div 
                    className="flex items-center gap-4 cursor-pointer"
                    onClick={() => onNavigate('planner')}
                    aria-label="חזרה למסך הראשי"
                    role="button"
                >
                    <i className="fa-solid fa-map-location-dot text-3xl text-blue-600"></i>
                    <h1 className="text-2xl font-bold text-gray-800">מדריך הטיולים האולטימטיבי</h1>
                </div>
                <div className="flex items-center gap-6">
                    {session ? (
                        <div className="flex items-center gap-3">
                             <div className="flex items-center gap-3 bg-green-50 border border-green-200 py-2 px-3 rounded-md">
                                <i className="fa-solid fa-user-check text-green-600 text-xl"></i>
                                <div className="hidden md:block">
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm text-gray-800 font-bold">
                                            {session?.user?.user_metadata?.full_name || 'User'}
                                        </span>
                                        {userRole && (
                                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${userRole === 'admin' ? 'bg-blue-200 text-blue-800' : 'bg-gray-200 text-gray-700'}`}>
                                                {userRole}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs text-gray-500">{session?.user?.email}</p>
                                </div>
                            </div>
                            <button 
                                onClick={logout} 
                                className="text-gray-600 hover:text-red-600 transition-colors text-xl"
                                aria-label="התנתק"
                                title="התנתק"
                            >
                                <i className="fa-solid fa-right-from-bracket"></i>
                            </button>
                        </div>
                    ) : (
                        <button 
                            onClick={() => onNavigate('settings')} 
                            className="bg-blue-600 text-white font-bold py-2 px-4 rounded-md hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 text-sm"
                            aria-label="התחברות"
                        >
                            <i className="fa-solid fa-right-to-bracket"></i>
                            <span>התחברות</span>
                        </button>
                    )}

                    <div className="border-l border-gray-300 h-6"></div>
                    
                    <button 
                        onClick={() => onNavigate('settings')} 
                        className="text-gray-600 hover:text-blue-600 transition-colors text-2xl"
                        aria-label="פתח הגדרות"
                        title="הגדרות"
                    >
                        <i className="fa-solid fa-gear"></i>
                    </button>

                    {session && userRole === 'admin' && (
                         <button 
                            onClick={() => onNavigate('user_management')}
                            className="transition-colors text-2xl text-gray-600 hover:text-blue-600"
                            aria-label="ניהול משתמשים"
                            title="ניהול משתמשים"
                        >
                            <i className="fa-solid fa-users-gear"></i>
                        </button>
                    )}

                    <button 
                        onClick={() => onNavigate('whatsnew')} 
                        className="text-gray-600 hover:text-blue-600 transition-colors text-2xl"
                        aria-label="מה חדש"
                        title="מה חדש"
                    >
                        <i className="fa-solid fa-gift"></i>
                    </button>
                    
                    <button 
                        onClick={() => onNavigate('report')} 
                        className="text-gray-600 hover:text-blue-600 transition-colors text-2xl"
                        aria-label="צפה בדוח התקדמות"
                        title="דוח התקדמות"
                    >
                        <i className="fa-solid fa-clipboard-list"></i>
                    </button>

                </div>
            </div>
        </header>
    );
};