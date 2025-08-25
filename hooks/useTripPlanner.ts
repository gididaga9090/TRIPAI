
import { useState, useCallback, useEffect } from 'react';
import { Trip, Suggestion, ItineraryDay, ItineraryItem, TripProfileData } from '../types';
import * as geminiService from '../services/geminiService';
import { useSupabase } from './useSupabase';

const getDatesBetween = (startDateStr: string, endDateStr: string): string[] => {
    const dates = [];
    let currentDate = new Date(startDateStr);
    const endDate = new Date(endDateStr);
    
    // Adjust for timezone issues by working with UTC dates
    currentDate = new Date(currentDate.valueOf() + currentDate.getTimezoneOffset() * 60000);

    while (currentDate <= endDate) {
        dates.push(currentDate.toISOString().split('T')[0]);
        currentDate.setDate(currentDate.getDate() + 1);
    }
    return dates;
};

export const useTripPlanner = () => {
    const { supabase, session } = useSupabase();
    const [trips, setTrips] = useState<Trip[]>([]);
    const [selectedTripId, setSelectedTripId] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true); // Start true for initial fetch
    const [error, setError] = useState<string | null>(null);

    const selectedTrip = trips.find(t => t.id === selectedTripId) || null;

    const fetchTrips = useCallback(async () => {
        if (!supabase || !session) {
            setIsLoading(false);
            return;
        };
        
        setIsLoading(true);
        setError(null);

        try {
            // 1. Fetch all trips for the user
            const { data: tripData, error: tripError } = await supabase
                .from('trips')
                .select('*')
                .eq('user_id', session.user.id);
            if (tripError) throw tripError;

            const tripIds = tripData.map(t => t.id);
            if (tripIds.length === 0) {
                 setTrips([]);
                 setIsLoading(false);
                 return;
            }

            // 2. Fetch all suggestions and itinerary items for those trips
            const { data: suggestionsData, error: suggestionsError } = await supabase
                .from('trip_suggestions')
                .select('*')
                .in('trip_id', tripIds);
            if (suggestionsError) throw suggestionsError;

            const { data: itineraryItemsData, error: itineraryError } = await supabase
                .from('itinerary_items')
                .select('*')
                .in('trip_id', tripIds);
            if (itineraryError) throw itineraryError;
            
            // 3. Assemble the complete Trip objects
            const suggestionsMap = new Map(suggestionsData.map(s => [s.id, s]));

            const assembledTrips: Trip[] = tripData.map(dbTrip => {
                const tripSuggestions: Suggestion[] = suggestionsData
                    .filter(s => s.trip_id === dbTrip.id)
                    .map(s => ({...s, estimatedCost: s.estimated_cost}))

                const tripItineraryItems: ItineraryItem[] = itineraryItemsData
                    .filter(i => i.trip_id === dbTrip.id)
                    .map(item => {
                        const suggestion = suggestionsMap.get(item.suggestion_id);
                        return {
                            id: item.id,
                            suggestion_id: item.suggestion_id,
                            date: item.date,
                            startTime: item.start_time,
                            endTime: item.end_time,
                            name: suggestion?.name || 'Unknown',
                            category: suggestion?.category || 'אחר',
                            description: suggestion?.description || '',
                            estimatedCost: suggestion?.estimated_cost || 0,
                            location: suggestion?.location || '',
                            trip_id: item.trip_id
                        };
                    });

                const itineraryDays = getDatesBetween(dbTrip.start_date, dbTrip.end_date).map(date => {
                    const items = tripItineraryItems.filter(item => item.date === date).sort((a,b) => (a.startTime || '99:99').localeCompare(b.startTime || '99:99'));
                    return { date, items };
                });

                return {
                    id: dbTrip.id,
                    user_id: dbTrip.user_id,
                    destination: dbTrip.destination,
                    startDate: dbTrip.start_date,
                    endDate: dbTrip.end_date,
                    travelers: dbTrip.travelers,
                    interests: dbTrip.interests,
                    title: dbTrip.title,
                    suggestions: tripSuggestions,
                    itinerary: itineraryDays,
                };
            });
            
            setTrips(assembledTrips);

        } catch (e: any) {
            setError(`שגיאה בטעינת הטיולים: ${e.message}`);
        } finally {
            setIsLoading(false);
        }
    }, [supabase, session]);

    useEffect(() => {
        // Fetch trips when the component mounts and the session is available
        if(session) {
            fetchTrips();
        }
    }, [session, fetchTrips]);

    const createTripFromText = useCallback(async (text: string) => {
        if (!supabase || !session) return;
        setIsLoading(true);
        setError(null);
        try {
            const profileData = await geminiService.parseTextToProfile(text);
            
            // 1. Insert new trip into the DB
            const { data: newTripData, error: insertTripError } = await supabase
                .from('trips')
                .insert({
                    user_id: session.user.id,
                    destination: profileData.destination,
                    start_date: profileData.startDate,
                    end_date: profileData.endDate,
                    travelers: profileData.travelers,
                    interests: profileData.interests,
                    title: profileData.destination || "טיול חדש",
                })
                .select()
                .single();

            if (insertTripError) throw insertTripError;
            
            setSelectedTripId(newTripData.id);

            // 2. Fetch suggestions and insert them
            const suggestions = await geminiService.getSuggestions(profileData);
            const suggestionsToInsert = suggestions.map(s => ({
                trip_id: newTripData.id,
                name: s.name,
                category: s.category,
                description: s.description,
                estimated_cost: s.estimatedCost,
                location: s.location,
            }));
            
            const { error: insertSuggestionsError } = await supabase
                .from('trip_suggestions')
                .insert(suggestionsToInsert);
            if (insertSuggestionsError) throw insertSuggestionsError;
            
            // 3. Refresh all trips from DB to get the new one with suggestions
            await fetchTrips();

        } catch (e: any) {
            setError((e as Error).message);
        } finally {
            setIsLoading(false);
        }
    }, [supabase, session, fetchTrips]);
    
    const addAttractionToDay = useCallback(async (dayDate: string, suggestion: Suggestion) => {
        if (!supabase || !selectedTrip) return;
        setIsLoading(true);
        setError(null);

        try {
            const { error } = await supabase
                .from('itinerary_items')
                .insert({
                    trip_id: selectedTrip.id,
                    suggestion_id: suggestion.id,
                    date: dayDate,
                });
            if (error) throw error;
            await fetchTrips(); // Refetch to update UI
        } catch (e: any) {
            setError(`שגיאה בהוספת אטרקציה: ${e.message}`);
        } finally {
            setIsLoading(false);
        }
    }, [supabase, selectedTrip, fetchTrips]);

    const optimizeDay = useCallback(async (dayDate: string) => {
        if (!selectedTrip || !supabase) return;

        const dayToOptimize = selectedTrip.itinerary.find(d => d.date === dayDate);
        if (!dayToOptimize || dayToOptimize.items.length < 2) {
             setError("צריך לפחות 2 אטרקציות כדי למטב את היום.");
             return;
        }

        setIsLoading(true);
        setError(null);
        try {
            const optimizedItemsData = await geminiService.optimizeDayItinerary(dayToOptimize.items);
            
            const updates = optimizedItemsData.map(item => 
                supabase
                    .from('itinerary_items')
                    .update({ start_time: item.startTime, end_time: item.endTime })
                    .eq('id', item.id!)
            );
            
            await Promise.all(updates);
            await fetchTrips();

        } catch (e: any) {
            setError((e as Error).message);
        } finally {
            setIsLoading(false);
        }
    }, [selectedTrip, supabase, fetchTrips]);

    const deleteTrip = useCallback(async (tripId: string) => {
        if (!supabase) return;
        setIsLoading(true);
        setError(null);
        try {
            const { error } = await supabase.from('trips').delete().eq('id', tripId);
            if (error) throw error;
            // Optimistic UI update
            setTrips(prev => prev.filter(t => t.id !== tripId));
            if (selectedTripId === tripId) {
                setSelectedTripId(null);
            }
        } catch (e: any) {
            setError(`שגיאה במחיקת הטיול: ${e.message}`);
             await fetchTrips(); // Revert on error
        } finally {
            setIsLoading(false);
        }
    }, [supabase, fetchTrips, selectedTripId]);


    return {
        trips,
        selectedTrip,
        isLoading,
        error,
        createTripFromText,
        setSelectedTripId,
        addAttractionToDay,
        optimizeDay,
        deleteTrip,
    };
};
