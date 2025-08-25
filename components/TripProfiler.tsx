
import React, { useState } from 'react';
import { Spinner } from './common/Spinner';

interface TripProfilerProps {
    createTripFromText: (text: string) => Promise<void>;
    isLoading: boolean;
}

export const TripProfiler: React.FC<TripProfilerProps> = ({ createTripFromText, isLoading }) => {
    const [text, setText] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (text.trim()) {
            createTripFromText(text);
        }
    };

    return (
        <div className="p-4 bg-white rounded-lg shadow-lg">
            <h3 className="text-xl font-semibold mb-4 text-gray-700">יצירת טיול חדש</h3>
            <p className="text-gray-600 mb-4">
                הדביקו כאן טקסט חופשי על הטיול שלכם (למשל, מייל, הודעת וואטסאפ), והמערכת החכמה שלנו תבנה לכם פרופיל טיול באופן אוטומטי.
            </p>
            <form onSubmit={handleSubmit}>
                <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="לדוגמה: 'אנחנו רוצים לטוס לפריז לשבוע בתחילת יולי, זוג עם ילדה בת 10. אוהבים מוזיאונים, אוכל טוב ופארקים.'"
                    className="w-full h-40 p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    disabled={isLoading}
                />
                <button
                    type="submit"
                    className="mt-4 w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-blue-300 transition-colors flex items-center justify-center gap-2"
                    disabled={isLoading || !text.trim()}
                >
                    {isLoading ? <Spinner size="sm" color="border-white" /> : <i className="fa-solid fa-wand-magic-sparkles"></i>}
                    <span>{isLoading ? 'מנתח את הטקסט...' : 'צור פרופיל טיול'}</span>
                </button>
            </form>
        </div>
    );
};
