

import { GoogleGenAI, Type } from "@google/genai";
import { Trip, Suggestion, ItineraryItem, TripProfileData } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("API_KEY environment variable not set. Gemini API calls will fail.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const tripProfileSchema = {
  type: Type.OBJECT,
  properties: {
    destination: { type: Type.STRING, description: 'עיר או מדינת היעד העיקרית.' },
    startDate: { type: Type.STRING, description: 'תאריך התחלת הטיול בפורמט YYYY-MM-DD.' },
    endDate: { type: Type.STRING, description: 'תאריך סיום הטיול בפורמט YYYY-MM-DD.' },
    travelers: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'רשימת המטיילים, לדוגמה: "זוג", "2 ילדים".'
    },
    interests: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'רשימת תחומי עניין, לדוגמה: "מוזיאונים", "טיולים בטבע".'
    }
  },
  required: ['destination', 'startDate', 'endDate', 'travelers']
};

export const parseTextToProfile = async (text: string): Promise<TripProfileData> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `נתח את הטקסט הבא בעברית על תכנון טיול. חלץ את היעד, תאריך התחלה, תאריך סיום, רשימת המטיילים ורשימת תחומי העניין. השב עם אובייקט JSON התואם לסכימה שסופקה. הטקסט: "${text}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: tripProfileSchema,
      },
    });
    
    const jsonString = response.text.trim();
    return JSON.parse(jsonString) as TripProfileData;

  } catch (error) {
    console.error("Error parsing text to profile:", error);
    throw new Error("לא הצלחנו לנתח את הטקסט. אנא נסה שוב.");
  }
};


const suggestionsSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            name: { type: Type.STRING, description: 'שם האטרקציה או המקום.' },
            category: { type: Type.STRING, description: 'קטגוריה, למשל: "אטרקציה", "מסעדה", "פעילות", "אחר".' },
            description: { type: Type.STRING, description: 'תיאור קצר של המקום.' },
            estimatedCost: { type: Type.NUMBER, description: 'עלות כניסה או מחיר מוערך בדולר ארה"ב.' },
            location: { type: Type.STRING, description: 'כתובת או מיקום כללי.' }
        },
        required: ['name', 'category', 'description', 'estimatedCost', 'location']
    }
};


export const getSuggestions = async (profile: Pick<Trip, 'destination' | 'startDate' | 'endDate' | 'travelers' | 'interests'>): Promise<Omit<Suggestion, 'id' | 'trip_id'>[]> => {
    try {
        const prompt = `בהתבסס על פרופיל הטיול הבא, הצע 10 אטרקציות, מסעדות או פעילויות רלוונטיות ביעד. הפלט חייב להיות מערך JSON של אובייקטים התואם את הסכימה שסופקה. פרופיל: ${JSON.stringify(profile)}`;
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: suggestionsSchema,
            },
        });
        const jsonString = response.text.trim();
        return JSON.parse(jsonString) as Omit<Suggestion, 'id' | 'trip_id'>[];
    } catch (error) {
        console.error("Error getting suggestions:", error);
        throw new Error("שגיאה בקבלת המלצות. אנא נסה שוב.");
    }
};

const itinerarySchema = {
    type: Type.ARRAY,
    description: "An optimized daily itinerary.",
    items: {
        type: Type.OBJECT,
        properties: {
            id: { type: Type.STRING, description: "The unique ID of the itinerary item." },
            name: { type: Type.STRING },
            startTime: { type: Type.STRING, description: "Suggested start time in HH:MM format." },
            endTime: { type: Type.STRING, description: "Suggested end time in HH:MM format." },
        },
        required: ["id", "name", "startTime", "endTime"]
    }
};

export const optimizeDayItinerary = async (items: ItineraryItem[]): Promise<Partial<ItineraryItem>[]> => {
    if (items.length === 0) return [];
    try {
        const prompt = `בהינתן רשימת הפעילויות הבאה ליום טיול, צור מסלול הגיוני ויעיל מבחינת זמנים ומיקומים. קח בחשבון זמני נסיעה משוערים בין המקומות. סדר את הפעילויות מהבוקר עד הערב. החזר מערך JSON ממוין של הפעילויות עם זמני התחלה וסיום מוצעים. חשוב מאוד: ה-ID בכל אובייקט בתשובה חייב להיות ה-ID המקורי של פריט המסלול שסופק. רשימת פעילויות: ${JSON.stringify(items.map(i => ({ id: i.id, name: i.name, location: i.location, description: i.description })))}`;
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: itinerarySchema,
            },
        });
        const jsonString = response.text.trim();
        return JSON.parse(jsonString) as Partial<ItineraryItem>[];
    } catch (error) {
        console.error("Error optimizing itinerary:", error);
        throw new Error("שגיאה במיטוב המסלול היומי. אנא נסה שוב.");
    }
};
