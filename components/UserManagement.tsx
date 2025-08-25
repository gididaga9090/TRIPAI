import React, { useState, useEffect, useCallback } from 'react';
import { useSupabase, AuthorizedUser } from '../hooks/useSupabase';
import { Spinner } from './common/Spinner';

const UserForm: React.FC<{
    user: AuthorizedUser;
    onSave: (user: Partial<AuthorizedUser>) => void;
    onCancel: () => void;
    isSaving: boolean;
}> = ({ user, onSave, onCancel, isSaving }) => {
    const [formData, setFormData] = useState<Partial<AuthorizedUser>>(user);

    useEffect(() => {
        setFormData(user);
    }, [user]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="p-6 bg-white rounded-lg shadow-md mb-8">
            <h2 className="text-2xl font-bold mb-4">עריכת משתמש</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="full_name" className="block text-sm font-medium text-gray-700">שם מלא</label>
                    <input type="text" name="full_name" id="full_name" value={formData.full_name} onChange={handleChange} required className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700">אימייל</label>
                    <input type="email" name="email" id="email" value={formData.email} onChange={handleChange} required className="mt-1 block w-full border-gray-300 rounded-md shadow-sm bg-gray-100" disabled={true} />
                </div>
                <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700">טלפון</label>
                    <input type="tel" name="phone" id="phone" value={formData.phone || ''} onChange={handleChange} required className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
                </div>
                <div>
                    <label htmlFor="role" className="block text-sm font-medium text-gray-700">תפקיד</label>
                    <select name="role" id="role" value={formData.role} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm">
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                    </select>
                </div>
            </div>
            <div className="flex justify-end gap-4 mt-6">
                <button type="button" onClick={onCancel} className="bg-gray-200 text-gray-700 py-2 px-4 rounded-md">ביטול</button>
                <button type="submit" disabled={isSaving} className="bg-blue-600 text-white py-2 px-4 rounded-md disabled:bg-blue-300 flex items-center gap-2">
                    {isSaving && <Spinner size="sm" color="border-white" />}
                    {isSaving ? 'שומר...' : 'שמור שינויים'}
                </button>
            </div>
        </form>
    );
};

export const UserManagement: React.FC = () => {
    const { supabase, session, updateUser, deleteUser } = useSupabase();
    const [users, setUsers] = useState<AuthorizedUser[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [editingUser, setEditingUser] = useState<AuthorizedUser | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    const fetchUsers = useCallback(async () => {
        if (!supabase) return;
        setIsLoading(true);
        setError(null);
        const { data, error } = await supabase
            .from('authorized_users')
            .select('*')
            .order('full_name', { ascending: true });

        if (error) {
            setError(`שגיאה בטעינת משתמשים: ${error.message}`);
        } else {
            setUsers(data as AuthorizedUser[]);
        }
        setIsLoading(false);
    }, [supabase]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleSaveUser = async (user: Partial<AuthorizedUser>) => {
        setIsSaving(true);
        setError(null);

        const { error: saveError } = await updateUser(user);

        if (saveError) {
            setError(`שגיאה בשמירת משתמש: ${saveError.message}`);
        } else {
            setEditingUser(null);
            await fetchUsers();
        }
        setIsSaving(false);
    };
    
    const handleDeleteUser = async (userId: string, userEmail: string) => {
        if (session?.user?.email === userEmail) {
            alert("לא ניתן למחוק את המשתמש הנוכחי.");
            return;
        }

        if (!window.confirm('האם אתה בטוח שברצונך למחוק את המשתמש?')) return;
        
        setError(null);
        const { error: deleteError } = await deleteUser(userId);

        if (deleteError) {
            setError(`שגיאה במחיקת משתמש: ${deleteError.message}`);
        } else {
            await fetchUsers();
        }
    };
    
    const handleEdit = (user: AuthorizedUser) => {
        setEditingUser(user);
    };

    const handleCancel = () => {
        setEditingUser(null);
    };

    if (isLoading) {
        return <div className="flex justify-center mt-10"><Spinner size="lg" /></div>;
    }

    return (
        <div className="max-w-5xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">ניהול משתמשים</h1>
                 <p className="text-gray-600">כאן ניתן לערוך ולמחוק משתמשים שנרשמו למערכת.</p>
            </div>
            
            {error && <p className="bg-red-100 text-red-700 p-3 rounded-md mb-4">{error}</p>}
            
            {editingUser && (
                <UserForm 
                    user={editingUser} 
                    onSave={handleSaveUser} 
                    onCancel={handleCancel}
                    isSaving={isSaving}
                />
            )}

            <div className="bg-white shadow-md rounded-lg overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">שם מלא</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">אימייל</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">טלפון</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">תפקיד</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">פעולות</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {users.map(user => (
                            <tr key={user.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.full_name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.email}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.phone || '-'}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.role === 'admin' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>
                                        {user.role}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-4 space-x-reverse">
                                    <button onClick={() => handleEdit(user)} className="text-indigo-600 hover:text-indigo-900">ערוך</button>
                                    <button onClick={() => handleDeleteUser(user.id, user.email)} className="text-red-600 hover:text-red-900">מחק</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};