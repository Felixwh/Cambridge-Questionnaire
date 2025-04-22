// Define the base URL for the API.
// Use NEXT_PUBLIC_ prefix for client-side access in Next.js
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001/api'; // Provide a default fallback

// Define interfaces for the data structures
export interface Questionnaire {
  _id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Question {
  _id: string;
  questionnaireId: string;
  text: string;
  type: 'text' | 'multiple-choice' | 'rating'; // Example types
  options?: string[]; // For multiple-choice
  createdAt: string;
  updatedAt: string;
}

// Generic function to handle API responses
async function handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Failed to parse error response' }));
        console.error('API Error:', response.status, errorData);
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    return response.json();
}

// Fetch all questionnaires
export const fetchQuestionnaires = async (): Promise<Questionnaire[]> => {
    const response = await fetch(`${API_BASE_URL}/questionnaires`);
    return handleResponse<Questionnaire[]>(response);
};

// Fetch questions for a specific questionnaire
export const fetchQuestionsForQuestionnaire = async (questionnaireId: string): Promise<Question[]> => {
    const response = await fetch(`${API_BASE_URL}/questionnaires/${questionnaireId}/questions`);
    return handleResponse<Question[]>(response);
};

// Create a new questionnaire
export const createQuestionnaire = async (data: { name: string; description?: string }): Promise<Questionnaire> => {
    const response = await fetch(`${API_BASE_URL}/questionnaires`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });
    return handleResponse<Questionnaire>(response);
};

// Create a new question for a questionnaire
export const createQuestion = async (questionnaireId: string, data: { text: string; type: string; options?: string[] }): Promise<Question> => {
    const response = await fetch(`${API_BASE_URL}/questionnaires/${questionnaireId}/questions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });
    return handleResponse<Question>(response);
};

// --- Add other potential API functions as needed (update, delete, etc.) ---