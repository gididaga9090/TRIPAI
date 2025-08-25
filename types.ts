
// Represents the main trip object, combining data from all related tables.
export interface Trip {
  id: string; // From trips table
  user_id: string; // From trips table
  destination: string;
  startDate: string;
  endDate: string;
  travelers: string[];
  interests: string[];
  title: string;
  suggestions: Suggestion[];
  itinerary: ItineraryDay[];
}

// Represents a suggestion for a trip, from trip_suggestions table
export interface Suggestion {
  id: string;
  trip_id: string;
  name: string;
  category: 'אטרקציה' | 'מסעדה' | 'פעילות' | 'אחר';
  description: string;
  estimatedCost: number;
  location: string;
}

// Represents an item within a day's itinerary. It's a combination of
// data from itinerary_items and the related trip_suggestion.
export interface ItineraryItem {
  id: string; // The unique ID from the itinerary_items table
  suggestion_id: string;
  date: string;
  startTime: string | null;
  endTime: string | null;

  // Details from the original suggestion
  name: string;
  category: 'אטרקציה' | 'מסעדה' | 'פעילות' | 'אחר';
  description: string;
  estimatedCost: number;
  location: string;
}

export interface ItineraryDay {
  date: string;
  items: ItineraryItem[];
}

// Type for the object returned by Gemini when creating a profile
export interface TripProfileData {
    destination: string;
    startDate: string;
    endDate:string;
    travelers: string[];
    interests: string[];
}
