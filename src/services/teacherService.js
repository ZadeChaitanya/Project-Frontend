import api from './api' // Secure Axios instance

const uploadFile = async (type, fileData) => {
  // Determine the correct backend endpoint path
  // Endpoint will be /api/lectures/upload or /api/materials/upload
  const endpoint =
    type === 'video' ? '/api/lectures/upload' : '/api/materials/upload'

  // FormData is mandatory to correctly send files (MultipartFile)
  const formData = new FormData()

  // Append all required @RequestParam metadata from the form
  formData.append('title', fileData.title)
  formData.append('targetStandard', fileData.targetStandard)
  formData.append('subject', fileData.subject)
  formData.append('file', fileData.file) // The actual file object

  // Only videos require duration
  if (type === 'video') {
    formData.append('duration', fileData.duration)
  }

  // --- FIX: Get Token and Set Header Manually for File Upload ---
  const token = localStorage.getItem('user_token');
  
  if (!token) {
    throw new Error("Authentication required. Please log in again.");
  }
  // ----------------------------------------------------------------

  try {
    // Axios must be configured with explicit headers for file uploads
    const response = await api.post(endpoint, formData, {
      timeout: 60000, // 60 seconds
      headers: {
        // FINAL FIX: Explicitly set the Authorization header here
        'Authorization': `Bearer ${token}` 
      }
    })

    return response.data
  } catch (error) {
    console.error(
      `Upload failed for ${type}:`,
      error.response?.data || error.message
    )
    throw error
  }
}

const getUploadedContent = async teacherId => {
  // Both endpoints are secured and filtered by the teacherId
  console.log("Fetching content for Teacher ID:", teacherId)
  const [lectureResponse, materialResponse] = await Promise.all([
    // API 1: GET /api/lectures/teacher/{teacherId}
    api.get(`/api/lectures/teacher/${teacherId}`),
    // API 2: GET /api/materials/teacher/{teacherId}
    api.get(`/api/materials/teacher/${teacherId}`)
  ])

  return {
    lectures: lectureResponse.data,
    materials: materialResponse.data
  }
}

const teacherService = {
  uploadFile,
  getUploadedContent
}

export default teacherService