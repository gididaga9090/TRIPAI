
import React from 'react';
import { useSupabase } from '../hooks/useSupabase';

const StatusIcon: React.FC<{ status: 'done' | 'partial' | 'missing' | 'violation' | 'info' }> = ({ status }) => {
    const statusMap = {
        done: { icon: 'fa-check-circle', color: 'text-green-500', text: 'בוצע' },
        partial: { icon: 'fa-triangle-exclamation', color: 'text-yellow-500', text: 'בוצע חלקית' },
        missing: { icon: 'fa-times-circle', color: 'text-red-500', text: 'לא בוצע' },
        violation: { icon: 'fa-ban', color: 'text-red-700', text: 'הפרה של הכללים' },
        info: { icon: 'fa-info-circle', color: 'text-blue-500', text: 'בתכנון' },
    };
    const { icon, color, text } = statusMap[status];
    return (
        <span className={`flex items-center gap-2 font-semibold ${color}`}>
            <i className={`fa-solid ${icon}`}></i>
            <span>{text}</span>
        </span>
    );
};

const ReportSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-2xl font-bold text-gray-800 border-b-2 border-gray-200 pb-2 mb-4">{title}</h2>
        <ul className="space-y-3">{children}</ul>
    </div>
);

const ReportItem: React.FC<{ title: string; status: 'done' | 'partial' | 'missing' | 'violation' | 'info'; children?: React.ReactNode }> = ({ title, status, children }) => (
    <li className="p-3 bg-gray-50 rounded-md flex flex-col sm:flex-row justify-between sm:items-center">
        <div>
            <h3 className="font-semibold text-gray-700">{title}</h3>
            {children && <p className="text-sm text-gray-500 mt-1">{children}</p>}
        </div>
        <div className="mt-2 sm:mt-0">
            <StatusIcon status={status} />
        </div>
    </li>
);

export const ProgressReport: React.FC = () => {
    const { supabase, session } = useSupabase();

    const getSupabaseStatus = (): 'done' | 'missing' => {
        return supabase ? 'done' : 'missing';
    };

    const getAuthStatus = (): 'done' | 'missing' => {
        return session ? 'done' : 'missing';
    }


    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-extrabold text-center mb-8 text-blue-700">דוח התקדמות - מדריך הטיולים</h1>
            
            <ReportSection title="תכונות ליבה (Core Features - MVP)">
                <ReportItem title="יצירת פרופיל טיול אוטומטית מטקסט" status="done" />
                <ReportItem title="הצעות מבוססות AI" status="done" />
                <ReportItem title="הוספת אטרקציות מקישורים חיצוניים" status="missing" />
                <ReportItem title="בניית מסלול אינטראקטיבית" status="done">המשתמש יכול לשייך אטרקציות לימים ספציפיים.</ReportItem>
                <ReportItem title="מיטוב מסלול יומי מבוסס AI" status="done" />
                <ReportItem title="ניהול תקציב - חישוב עלויות אוטומטי" status="partial">עלות מוערכת נשלפת מה-AI אך לא מסוכמת לתקציב כולל.</ReportItem>
                <ReportItem title="ניהול תקציב - הוספת הוצאות ידניות" status="missing" />
                <ReportItem title="סנכרון לענן (Supabase)" status="done">
                  כל נתוני הטיולים (פרופילים, הצעות, מסלולים) מסונכרנים כעת באופן מלא לחשבון המשתמש.
                </ReportItem>
                 <ReportItem title="חיבוריות למשתמש מאומת" status={getAuthStatus()}>
                   אימות משתמש הוא חובה. לא ניתן להשתמש באפליקציה ללא התחברות.
                </ReportItem>
                 <ReportItem title="רשימת משתמשים מורשים (Whitelist)" status="done">
                   הניהול עבר לממשק ייעודי במקום רשימה בקוד. הגישה מנוהלת דרך DB.
                </ReportItem>
                 <ReportItem title="ניהול משתמשים מבוסס-תפקידים" status="done">
                   קיימת הבחנה בין 'admin' ל-'user', כאשר רק מנהלים יכולים לנהל הרשאות.
                </ReportItem>
            </ReportSection>

            <ReportSection title="תוכנית פיתוח טכנית">
                <ReportItem title='שימוש ב-Vite' status="violation">הפרויקט עדיין משתמש ב-importmap ב-index.html במקום תהליך בנייה מנוהל.</ReportItem>
                <ReportItem title="שימוש ב-React + TypeScript" status="done" />
                <ReportItem title="שימוש ב-Tailwind CSS" status="done" />
                <ReportItem title="שימוש ב-@google/genai" status="done" />
                <ReportItem title='אי שימוש ב-<script type="importmap">' status="violation">כלל זה מופר. זוהי הבעיה המרכזית שיש לטפל בה.</ReportItem>
                <ReportItem title="טעינת ספריות מ-CDN" status="violation">Tailwind CSS נטען מ-CDN בניגוד להנחיה.</ReportItem>
                <ReportItem title="שימוש בנתיבים יחסיים בלבד" status="done" />
                <ReportItem title="ריכוז ניהול מצב ב-Hooks ייעודיים" status="done" />
                <ReportItem title="הפרדה בין לוגיקה לתצוגה" status="done" />
                 <ReportItem title="אימות הרשאות מאובטח באמצעות Database Function (RPC)" status="done">
                    במקום שליפה ישירה מהטבלה, אימות תפקיד המשתמש מתבצע כעת דרך פונקציה ייעודית ומאובטחת בבסיס הנתונים, מה שמגביר את יציבות ואבטחת המנגנון.
                </ReportItem>
            </ReportSection>

             <ReportSection title="דרישות נוספות">
                <ReportItem title="פריסה ב-Vercel" status="info">האפליקציה בנויה באופן שמאפשר פריסה, אך מומלץ לעבור ל-Vite לפני כן.</ReportItem>
                <ReportItem title="שימוש ב-GitHub" status="info">תהליך עבודה. ההנחה היא שהקוד מנוהל ב-GitHub.</ReportItem>
            </ReportSection>
        </div>
    );
};
