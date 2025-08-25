
import React, { useState, useEffect } from 'react';
import { useTripPlanner } from './hooks/useTripPlanner';
import { Header } from './components/Header';
import { TripProfiler } from './components/TripProfiler';
import { ItineraryPlanner } from './components/ItineraryPlanner';
import { ProgressReport } from './components/ProgressReport';
import { Settings } from './components/Settings';
import { WhatsNew } from './components/WhatsNew';
import { UserManagement } from './components/UserManagement';
import { Login } from './components/Login';
import { Trip } from './types';
import { useSupabase } from './hooks/useSupabase';
import { Spinner } from './components/common/Spinner';

type View = 'planner' | 'report' | 'settings' | 'whatsnew' | 'user_management';

const TripDetailsHeader: React.FC<{ trip: Trip, onBack: () => void }> = ({ trip, onBack }) => (
    <div className="p-4 bg-white shadow-md mb-6 rounded-lg flex justify-between items-center">
        <div>
            <h2 className="text-3xl font-bold text-blue-800">{trip.title}</h2>
            <p className="text-gray-600">
                {new Date(trip.startDate).toLocaleDateString('he-IL')} - {new Date(trip.endDate).toLocaleDateString('he-IL')}
                <span className="mx-2">|</span>
                {trip.travelers.join(', ')}
            </p>
        </div>
        <button onClick={onBack} className="bg-gray-200 text-gray-700 font-semibold py-2 px-4 rounded-md hover:bg-gray-300 transition-colors">
            <i className="fa-solid fa-arrow-right ml-2"></i>
            חזור לרשימת הטיולים
        </button>
    </div>
);


const TripList: React.FC<{ trips: Trip[], onSelectTrip: (id: string) => void, onDeleteTrip: (id: string) => void }> = ({ trips, onSelectTrip, onDeleteTrip }) => (
    <div className="space-y-4">
        {trips.map(trip => (
            <div key={trip.id} className="group p-4 bg-white rounded-lg shadow-md hover:shadow-xl hover:border-blue-500 border-2 border-transparent transition-all flex justify-between items-center">
                <div onClick={() => onSelectTrip(trip.id)} className="cursor-pointer flex-grow">
                    <h3 className="text-xl font-semibold text-gray-800">{trip.title}</h3>
                    <p className="text-gray-500">{trip.destination}</p>
                </div>
                <button 
                    onClick={(e) => { e.stopPropagation(); onDeleteTrip(trip.id); }} 
                    className="text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 p-2 rounded-full"
                    aria-label={`מחק את הטיול ${trip.title}`}
                    title="מחק טיול"
                >
                    <i className="fa-solid fa-trash-can"></i>
                </button>
            </div>
        ))}
    </div>
);

const PlannerView: React.FC = () => {
    const {
        trips,
        selectedTrip,
        isLoading,
        error,
        createTripFromText,
        setSelectedTripId,
        addAttractionToDay,
        optimizeDay,
        deleteTrip,
    } = useTripPlanner();

    return (
        <>
            {error && (
                <div className="bg-red-100 border-r-4 border-red-500 text-red-700 p-4 mb-4 rounded-md" role="alert">
                    <p className="font-bold">אופס, שגיאה!</p>
                    <p>{error}</p>
                </div>
            )}

            {selectedTrip ? (
                <div>
                    <TripDetailsHeader trip={selectedTrip} onBack={() => setSelectedTripId(null)} />
                    <ItineraryPlanner 
                        trip={selectedTrip} 
                        addAttractionToDay={addAttractionToDay}
                        optimizeDay={optimizeDay}
                        isLoading={isLoading}
                    />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                       <TripProfiler createTripFromText={createTripFromText} isLoading={isLoading} />
                    </div>
                    <div className="p-4">
                       <h2 className="text-2xl font-semibold mb-4 text-gray-700">הטיולים שלי</h2>
                        {isLoading && trips.length === 0 ? (
                           <div className="text-center py-10 bg-white rounded-lg shadow-md">
                               <Spinner />
                               <p className="mt-4 text-gray-500">טוען את הטיולים שלך מהענן...</p>
                           </div>
                        ) : trips.length > 0 ? (
                          <TripList trips={trips} onSelectTrip={setSelectedTripId} onDeleteTrip={deleteTrip} />
                       ) : (
                          <div className="text-center py-10 bg-white rounded-lg shadow-md">
                             <i className="fa-solid fa-suitcase-rolling text-4xl text-gray-400 mb-4"></i>
                             <p className="text-gray-500">עדיין לא יצרת טיולים. התחל על ידי תיאור הטיול שלך.</p>
                          </div>
                       )}
                    </div>
                </div>
            )}
        </>
    );
};

function App() {
    const [currentView, setCurrentView] = useState<View>('planner');
    const { session, isLoadingInitial, userRole } = useSupabase();

    // Redirect non-admins away from user management
    useEffect(() => {
        if(currentView === 'user_management' && userRole !== 'admin') {
            setCurrentView('planner');
        }
    }, [currentView, userRole]);

    if (isLoadingInitial) {
        return (
            <div className="flex flex-col justify-center items-center h-screen bg-gray-50">
                <Spinner size="lg" />
                <p className="mt-4 text-gray-600">טוען נתונים...</p>
            </div>
        );
    }

    if (!session) {
        return <Login />;
    }

    const renderContent = () => {
        switch (currentView) {
            case 'planner':
                return <PlannerView />;
            case 'report':
                return <ProgressReport />;
            case 'settings':
                return <Settings />;
            case 'whatsnew':
                return <WhatsNew />;
            case 'user_management':
                return userRole === 'admin' ? <UserManagement /> : <PlannerView />;
            default:
                return <PlannerView />;
        }
    };

    return (
        <div className="bg-gray-50 min-h-screen font-sans">
            <Header onNavigate={setCurrentView} />
            <main className="container mx-auto p-4 md:p-6">
                {renderContent()}
            </main>
        </div>
    );
}

export default App;
