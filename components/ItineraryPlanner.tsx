

import React, { useState } from 'react';
import { Trip, Suggestion, ItineraryItem } from '../types';
import { Spinner } from './common/Spinner';

interface ItineraryPlannerProps {
    trip: Trip;
    addAttractionToDay: (dayDate: string, suggestion: Suggestion) => void;
    optimizeDay: (dayDate: string) => Promise<void>;
    isLoading: boolean;
}

const SuggestionCard: React.FC<{ suggestion: Suggestion; onAddToDay: (dayDate: string) => void; availableDates: string[] }> = ({ suggestion, onAddToDay, availableDates }) => {
    const [selectedDate, setSelectedDate] = useState(availableDates[0] || '');

    const handleAdd = () => {
        if (selectedDate) {
            onAddToDay(selectedDate);
        }
    };

    return (
        <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200 flex flex-col justify-between">
            <div>
                <h4 className="font-bold text-lg text-gray-800">{suggestion.name}</h4>
                <p className="text-sm text-gray-500 mb-2">{suggestion.category}</p>
                <p className="text-gray-600 mb-2">{suggestion.description}</p>
                <p className="text-sm font-medium text-green-600">עלות משוערת: ${suggestion.estimatedCost}</p>
            </div>
            <div className="mt-4 flex gap-2">
                <select 
                    value={selectedDate} 
                    onChange={e => setSelectedDate(e.target.value)} 
                    className="flex-grow p-2 border border-gray-300 rounded-md text-sm"
                >
                    {availableDates.map(date => <option key={date} value={date}>{new Date(date).toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'numeric' })}</option>)}
                </select>
                <button onClick={handleAdd} className="bg-green-500 text-white px-3 py-2 rounded-md hover:bg-green-600 transition-colors text-sm">הוסף</button>
            </div>
        </div>
    );
};

const ItineraryDayCard: React.FC<{ day: {date: string, items: ItineraryItem[]}; onOptimize: () => void; isOptimizing: boolean }> = ({ day, onOptimize, isOptimizing }) => (
    <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200">
        <div className="flex justify-between items-center mb-3">
            <h4 className="font-bold text-lg text-blue-700">{new Date(day.date).toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'long' })}</h4>
            <button 
                onClick={onOptimize}
                disabled={isOptimizing || day.items.length < 2}
                className="bg-purple-600 text-white font-bold py-1 px-3 text-sm rounded-md hover:bg-purple-700 disabled:bg-purple-300 transition-colors flex items-center gap-2"
            >
                {isOptimizing ? <Spinner size="sm" color="border-white" /> : <i className="fa-solid fa-brain"></i>}
                <span>מטב מסלול</span>
            </button>
        </div>
        {day.items.length === 0 ? (
            <p className="text-gray-500">עדיין אין פעילויות ליום זה.</p>
        ) : (
            <ul className="space-y-3">
                {day.items.map(item => (
                    <li key={item.id} className="border-r-4 border-blue-200 pr-3">
                        <p className="font-semibold text-gray-800">{item.name}</p>
                        {item.startTime && <p className="text-sm text-gray-500">{item.startTime} - {item.endTime}</p>}
                    </li>
                ))}
            </ul>
        )}
    </div>
);


export const ItineraryPlanner: React.FC<ItineraryPlannerProps> = ({ trip, addAttractionToDay, optimizeDay, isLoading }) => {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-4">
            {/* Suggestions Column */}
            <div>
                <h3 className="text-2xl font-semibold mb-4 text-gray-800">המלצות AI עבורך</h3>
                {trip.suggestions.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-8 bg-gray-50 rounded-lg">
                       <Spinner />
                       <p className="mt-4 text-gray-600">מייצר המלצות מותאמות אישית...</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {trip.suggestions.map(sugg => (
                            <SuggestionCard 
                                key={sugg.id} 
                                suggestion={sugg} 
                                onAddToDay={(dayDate) => addAttractionToDay(dayDate, sugg)}
                                availableDates={trip.itinerary.map(d => d.date)}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Itinerary Column */}
            <div>
                <h3 className="text-2xl font-semibold mb-4 text-gray-800">תוכנית הטיול שלך</h3>
                <div className="space-y-4">
                    {trip.itinerary.map(day => (
                        <ItineraryDayCard 
                           key={day.date} 
                           day={day} 
                           onOptimize={() => optimizeDay(day.date)}
                           isOptimizing={isLoading}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};
