// Define the base URL for the API.
// Use NEXT_PUBLIC_ prefix for client-side access in Next.js
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001/api'; // Provide a default fallback

// Define interfaces for the data structures
export interface Survey {
  _id: string;
  name: string;
  description?: string;
  instructions?: string;
  questions?: Survey_Questions[];
  createdAt: string;
  updatedAt: string;
}

export interface Survey_Questions {
  _id: string;
  surveyId: string;
  text: string;
  type: 'likert' | 'agree-disagree';
  description?: string;
  isReverseScored?: boolean;
  scaleLabels?: {
    min: string;
    max: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface SurveyResponse {
  surveyId: string;
  surveyName: string;
  questionId: string;
  answer: number;
  ltiUserId: string;
  ltiContextId: string;
  ltiRoles: string[];
}

// Helper function to handle API responses
const handleResponse = async <T>(response: Response): Promise<T> => {
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'An error occurred');
  }
  return response.json();
};

// Get LTI parameters from URL
export const getLtiParams = () => {
  if (typeof window === 'undefined') return null;
  
  const params = new URLSearchParams(window.location.search);
  return {
    ltiUserId: params.get('lti_user_id'),
    ltiContextId: params.get('lti_context_id'),
    ltiRoles: params.get('lti_roles')?.split(',') || []
  };
};

// Fetch a specific survey
export const fetchSurvey = async (surveyId: string): Promise<Survey> => {
  const response = await fetch(`${API_BASE_URL}/surveys/${surveyId}`);
  return handleResponse<Survey>(response);
};

// Fetch questions for a specific survey
export const fetchQuestionsForSurvey = async (surveyId: string): Promise<Survey_Questions[]> => {
  const response = await fetch(`${API_BASE_URL}/surveys/${surveyId}/questions`);
  return handleResponse<Survey_Questions[]>(response);
};

// Submit a survey response
export const submitResponse = async (responseData: Omit<SurveyResponse, 'ltiUserId' | 'ltiContextId' | 'ltiRoles' | 'surveyName'> & { surveyName: string }): Promise<void> => {
  const ltiParams = getLtiParams();
  if (!ltiParams?.ltiUserId || !ltiParams?.ltiContextId) {
    throw new Error('LTI parameters not found');
  }

  const fullResponse: SurveyResponse = {
    ...responseData,
    ltiUserId: ltiParams.ltiUserId,
    ltiContextId: ltiParams.ltiContextId,
    ltiRoles: ltiParams.ltiRoles
  };

  const response = await fetch(`${API_BASE_URL}/lti/submit-response`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(fullResponse),
  });

  return handleResponse<void>(response);
};

// Check if user has already submitted a response for a question
export const checkExistingResponse = async (surveyId: string, questionId: string): Promise<boolean> => {
  const ltiParams = getLtiParams();
  if (!ltiParams?.ltiUserId) {
    throw new Error('LTI user ID not found');
  }

  const response = await fetch(
    `${API_BASE_URL}/lti/check-response?surveyId=${surveyId}&questionId=${questionId}&ltiUserId=${ltiParams.ltiUserId}`
  );
  return handleResponse<boolean>(response);
};

// Fetch all surveys
export const fetchSurveys = async (): Promise<Survey[]> => {
    const response = await fetch(`${API_BASE_URL}/surveys`);
    console.log(response);
    return handleResponse<Survey[]>(response);
};

// Create a new survey
export const createSurvey = async (data: { name: string; description?: string }): Promise<Survey> => {
    const response = await fetch(`${API_BASE_URL}/surveys`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });
    return handleResponse<Survey>(response);
};

// Create a new question for a survey
export const createQuestion = async (surveyId: string, data: { text: string; type: string; options?: string[] }): Promise<Survey_Questions> => {
    const response = await fetch(`${API_BASE_URL}/surveys/${surveyId}/questions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });
    return handleResponse<Survey_Questions>(response);
};

// Fetch responses for a survey
export const fetchResponsesForSurvey = async (surveyId: string): Promise<SurveyResponse[]> => {
  const response = await fetch(`${API_BASE_URL}/responses?surveyId=${surveyId}`);
  return handleResponse<SurveyResponse[]>(response);
};

// --- Add other potential API functions as needed (update, delete, etc.) ---