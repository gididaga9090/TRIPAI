import React from 'react';

const FeatureItem: React.FC<{ icon: string; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
    <li className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
        <div className="flex-shrink-0 w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
            <i className={`fa-solid ${icon} text-xl`}></i>
        </div>
        <div>
            <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
            <p className="text-gray-600 mt-1">{children}</p>
        </div>
    </li>
);

export const WhatsNew: React.FC = () => {
    return (
        <div className="max-w-3xl mx-auto">
            <div className="text-center mb-10">
                <h1 className="text-4xl font-extrabold text-gray-800">מה חדש?</h1>
                <p className="mt-2 text-lg text-gray-600">השינויים והשיפורים האחרונים שביצענו כדי לשפר את חווית תכנון הטיול שלך.</p>
            </div>

            <ul className="space-y-6">
                 <FeatureItem icon="fa-users-gear" title="מערכת ניהול משתמשים">
                    הוספנו מסך ייעודי לניהול משתמשים מורשים, הנגיש רק למנהלים. כעת ניתן להוסיף, לערוך ולהסיר משתמשים ישירות מהממשק, ללא צורך בעריכת קוד.
                </FeatureItem>
                <FeatureItem icon="fa-user-shield" title="ניהול הרשאות מבוסס תפקידים">
                    המערכת תומכת כעת בתפקידי 'Admin' ו-'User'. מנהלים יכולים לנהל את רשימת המורשים, בעוד שמשתמשים רגילים יכולים רק להשתמש באפליקציה.
                </FeatureItem>
                <FeatureItem icon="fa-database" title="רשימת הרשאות במאגר הנתונים">
                    במקום רשימה קבועה בקוד, רשימת המשתמשים המורשים נשמרת ומנוהלת כעת בטבלה ייעודית במאגר הנתונים (Supabase), מה שמאפשר גמישות ואבטחה משופרות.
                </FeatureItem>
                 <FeatureItem icon="fa-shield-halved" title="חיבור מאובטח וחובה">
                    חיזקנו את הדרישה לחיבור פעיל ואימות משתמש כתנאי לשימוש. הוסרה האפשרות לעבוד עם פרופיל מקומי, כדי להבטיח שכל המידע שלך תמיד מגובה ומאובטח.
                </FeatureItem>
            </ul>
        </div>
    );
};