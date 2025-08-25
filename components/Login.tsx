import React, { useState } from 'react';
import { useSupabase } from '../hooks/useSupabase';
import { Spinner } from './common/Spinner';

export const Login: React.FC = () => {
    const { loginWithPasswordAndPhone, signUpWithPhone, loginWithGoogle, isLoggingIn, error, signUpSuccessMessage } = useSupabase();
    const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [phone, setPhone] = useState('');
    const [lastFour, setLastFour] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (authMode === 'login') {
            await loginWithPasswordAndPhone(email, password, lastFour);
        } else {
            const { error } = await signUpWithPhone(email, password, fullName, phone);
            if (!error) {
                // Clear form on success
                setEmail('');
                setPassword('');
                setFullName('');
                setPhone('');
            }
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-lg">
                <div className="text-center">
                    <i className="fa-solid fa-map-location-dot text-5xl text-blue-600"></i>
                    <h1 className="mt-4 text-3xl font-bold text-gray-800">מדריך הטיולים</h1>
                    <p className="text-gray-600">התחבר כדי לתכנן את ההרפתקה הבאה שלך</p>
                </div>
                
                <div className="flex border-b border-gray-200">
                    <button onClick={() => setAuthMode('login')} className={`flex-1 py-2 px-4 text-sm font-medium ${authMode === 'login' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}>התחברות</button>
                    <button onClick={() => setAuthMode('signup')} className={`flex-1 py-2 px-4 text-sm font-medium ${authMode === 'signup' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}>הרשמה</button>
                </div>

                {signUpSuccessMessage && !error ? (
                    <div className="text-center p-4 bg-green-50 rounded-md border border-green-200">
                        <i className="fa-solid fa-paper-plane text-3xl text-green-500 mb-3"></i>
                        <h3 className="font-semibold text-green-800">ההרשמה כמעט הושלמה!</h3>
                        <p className="text-sm text-green-700 mt-2">{signUpSuccessMessage}</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {authMode === 'signup' && (
                            <div>
                                <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">שם מלא</label>
                                <input
                                    id="fullName" type="text" placeholder="ישראל ישראלי"
                                    value={fullName} onChange={e => setFullName(e.target.value)}
                                    required
                                    className="mt-1 w-full p-2 border border-gray-300 rounded-md shadow-sm"
                                />
                            </div>
                        )}
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700">אימייל</label>
                            <input
                                id="email" type="email" placeholder="your@email.com"
                                value={email} onChange={e => setEmail(e.target.value)}
                                required
                                className="mt-1 w-full p-2 border border-gray-300 rounded-md shadow-sm"
                            />
                        </div>
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700">סיסמה</label>
                            <input
                                id="password" type="password" placeholder="••••••••"
                                value={password} onChange={e => setPassword(e.target.value)}
                                required minLength={6}
                                className="mt-1 w-full p-2 border border-gray-300 rounded-md shadow-sm"
                            />
                        </div>
                         {authMode === 'signup' && (
                            <div>
                                <label htmlFor="phone" className="block text-sm font-medium text-gray-700">מספר טלפון</label>
                                <input
                                    id="phone" type="tel" placeholder="050-1234567"
                                    value={phone} onChange={e => setPhone(e.target.value)}
                                    required
                                    className="mt-1 w-full p-2 border border-gray-300 rounded-md shadow-sm"
                                />
                            </div>
                        )}
                        {authMode === 'login' && (
                            <div>
                                <label htmlFor="lastFour" className="block text-sm font-medium text-gray-700">4 ספרות אחרונות של הטלפון</label>
                                <input
                                    id="lastFour" type="text" placeholder="4567"
                                    value={lastFour} onChange={e => setLastFour(e.target.value)}
                                    required maxLength={4}
                                    className="mt-1 w-full p-2 border border-gray-300 rounded-md shadow-sm"
                                />
                            </div>
                        )}
                        <button
                            type="submit"
                            disabled={isLoggingIn}
                            className="w-full bg-blue-600 text-white font-semibold py-2 px-4 rounded-md hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:bg-blue-400"
                        >
                            {isLoggingIn ? <Spinner size="sm" color="border-white" /> : (authMode === 'login' ? <i className="fa-solid fa-right-to-bracket"></i> : <i className="fa-solid fa-user-plus"></i>)}
                            <span>{isLoggingIn ? 'מאמת...' : (authMode === 'login' ? 'התחבר' : 'הירשם')}</span>
                        </button>
                    </form>
                 )}
                
                <div className="relative flex py-2 items-center">
                    <div className="flex-grow border-t border-gray-200"></div>
                    <span className="flex-shrink mx-4 text-gray-400 text-sm">או</span>
                    <div className="flex-grow border-t border-gray-200"></div>
                </div>

                <button
                    onClick={loginWithGoogle}
                    disabled={isLoggingIn}
                    className="w-full bg-white text-gray-700 font-semibold py-2 px-4 border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 transition-colors flex items-center justify-center gap-3 disabled:bg-gray-200 disabled:cursor-not-allowed"
                >
                    <i className="fa-brands fa-google text-red-500 text-lg"></i>
                    <span>התחבר עם חשבון גוגל</span>
                </button>
                {error && <p className="text-sm text-red-600 mt-4 text-center p-3 bg-red-50 rounded-md border border-red-200">{error}</p>}
            </div>
        </div>
    );
}