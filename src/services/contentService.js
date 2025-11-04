// src/services/contentService.js

import api from './api'; // Secure Axios instance

const LECTURE_URL = '/lectures/student/content'; 
const MATERIAL_URL = '/materials/student/content'; 

/**
 * Fetches authorized lectures and materials (raw content list).
 */
const getStudentContent = async (subject = '') => {
    // The server extracts the student ID from the JWT token.
    const lectureResponse = await api.get(
        `${LECTURE_URL}?subject=${subject}`
    );

    const materialResponse = await api.get(
        `${MATERIAL_URL}?subject=${subject}`
    );

    return {
        lectures: lectureResponse.data,
        materials: materialResponse.data
    };
};

/**
 * Fetches the raw progress status records for the logged-in student.
 */
const getProgressStatus = async () => {
    // API: GET /api/progress/status
    const response = await api.get('/progress/status');
    return response.data; // Returns list of {contentId, contentType, isCompleted, title, subject}
};

/**
 * Calls the API to mark a specific content item as complete.
 */
const markComplete = async (contentId, contentType) => {
    // API: POST /api/progress/complete?contentId=1&contentType=LECTURE
    const response = await api.post('/progress/complete', null, {
        params: {
            contentId: contentId,
            contentType: contentType
        }
    });
    return response.data;
};


/**
 * Fetches quiz questions for a specific test ID.
 */
const getTestQuestions = async (testId) => {
    // API: GET /api/questions/test/{testId}
    const response = await api.get(`/questions/test/${testId}`);
    return response.data; // Returns list of QuestionDTOs
};

/**
 * Submits the final test result and nested answers to the backend for scoring.
 */
const submitTestResult = async (submissionData) => {
    // API: POST /api/results
    // submissionData is the complex JSON body containing nested studentAnswers.
    const response = await api.post('/results', submissionData);
    return response.data; // Returns the TestResultResponseDTO (ID, Status)
};


/**
 * Merges content lists with progress status for the Student Dashboard display.
 */
const getStudentContentAndProgress = async (subject = '') => {
    // Fetch content lists and progress records concurrently
    const [contentData, progressData] = await Promise.all([
        getStudentContent(subject),
        getProgressStatus()
    ]);
    
    // Convert progress array into a map for fast lookup: { type_id: {isCompleted: true, ...} }
    const progressMap = progressData.reduce((map, item) => {
        map[`${item.contentType}_${item.contentId}`] = item;
        return map;
    }, {});

    // Helper function to attach 'isCompleted' status to content items
    const mergeProgress = (contentArray, type) => {
        return contentArray.map(item => {
            // Note: The item.id from the content list is the contentId
            const key = `${type}_${item.id}`; 
            const status = progressMap[key];
            return {
                ...item,
                isCompleted: status ? status.isCompleted : false
            };
        });
    };

    return {
        lectures: mergeProgress(contentData.lectures, 'LECTURE'),
        materials: mergeProgress(contentData.materials, 'MATERIAL')
    };
};


const contentService = {
    getStudentContent,
    markComplete,
    getStudentContentAndProgress, // <-- Main dashboard loading function
    getTestQuestions,             // <-- New assessment function
    submitTestResult              // <-- New assessment function
};

export default contentService;