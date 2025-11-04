// src/pages/StudentDashboard.jsx

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext'; 
import contentService from '../services/contentService'; 
import { FaDownload, FaCheckCircle, FaBookOpen, FaVideo } from 'react-icons/fa'; 
// NOTE: You must install react-icons: npm install react-icons

const StudentDashboard = () => {
    const { user, logout } = useAuth();
    const [content, setContent] = useState({ lectures: [], materials: [] });
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Function to load all content securely, handling the subject filter
    const loadContent = useCallback(async (subject = '') => {
        setLoading(true);
        try {
            const data = await contentService.getStudentContentAndProgress(subject); 
            setContent(data);
        } catch (error) {
            console.error("Failed to load content:", error);
            
            if (error.response && (error.response.status === 401 || error.response.status === 403)) {
                logout(); 
            }
        } finally {
            setLoading(false);
        }
    }, [logout]);

    // Initial load and handle search changes
    useEffect(() => {
        loadContent(searchTerm);
    }, [loadContent, searchTerm]);

    const handleMarkComplete = async (id, type) => {
        try {
            await contentService.markComplete(id, type);
            // After successful update, reload the content list to reflect the new "Completed" status
            loadContent(searchTerm); 
        } catch (error) {
            console.error("Failed to mark complete:", error);
        }
    };
    
    // Function to construct the secure download/stream URL
    const getSecureDownloadUrl = (id, type) => {
        const endpoint = (type === 'LECTURE') ? 'lectures' : 'materials';
        const urlType = (type === 'LECTURE') ? 'stream' : 'download'; 
        
        // Final URL pattern: /api/lectures/secure/stream/{lectureId}
        return `http://localhost:8080/api/${endpoint}/secure/${urlType}/${id}`;
    };


    if (loading) {
        return <div style={styles.container}>Loading Content...</div>;
    }

    // --- Component Rendering ---
    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1>Welcome, {user?.username || 'Student'}!</h1>
                <button onClick={logout} style={styles.logoutButton}>Logout</button>
            </div>
            
            <div style={styles.searchBar}>
                <input
                    type="text"
                    placeholder="Filter by Subject (e.g., Physics)"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={styles.searchInput}
                />
                <button onClick={() => loadContent(searchTerm)} style={styles.searchButton}>Search</button>
            </div>

            <h2>Available Lectures ({content.lectures.length})</h2>
            <div style={styles.contentGrid}>
                {/* Note: The 'isCompleted' status is missing here and would need to be integrated 
                   by joining the progress status with the content list, which requires a new API 
                   or service logic update. For now, we display content and use markComplete. */}
                {content.lectures.map(item => (
                    <ContentCard 
                        key={item.contentId || item.id} // Use the correct ID field
                        item={item} 
                        type="LECTURE" 
                        onComplete={handleMarkComplete}
                        getDownloadUrl={getSecureDownloadUrl}
                    />
                ))}
            </div>

            <h2>Study Materials ({content.materials.length})</h2>
            <div style={styles.contentGrid}>
                {content.materials.map(item => (
                    <ContentCard 
                        key={item.contentId || item.id} 
                        item={item} 
                        type="MATERIAL" 
                        onComplete={handleMarkComplete}
                        getDownloadUrl={getSecureDownloadUrl}
                    />
                ))}
            </div>
        </div>
    );
};

// Reusable Card Component
const ContentCard = ({ item, type, onComplete, getDownloadUrl }) => {
    // Note: isCompleted check assumes progress status is joined to the content DTO
    // or is checked separately via the /api/progress/status endpoint.
    const isCompleted = item.isCompleted;// Placeholder for now
    const Icon = type === 'LECTURE' ? FaVideo : FaBookOpen;
    const downloadUrl = getDownloadUrl(item.id, type); 

    return (
        <div style={styles.card}>
            <div style={styles.cardHeader}>
                <Icon color="#007bff" size={24} style={{marginRight: '10px'}} />
                <h3 style={{ margin: 0 }}>{item.title}</h3>
            </div>
            <p>Subject: <strong>{item.subject}</strong></p>
            
            <div style={styles.cardFooter}>
                
                {isCompleted ? (
                    <span style={styles.completedStatus}>
                        <FaCheckCircle color="green" /> Completed
                    </span>
                ) : (
                    <button onClick={() => onComplete(item.id, type)} style={styles.completeButton}>
                        Mark Complete
                    </button>
                )}

                <a href={downloadUrl} target="_blank" rel="noopener noreferrer" style={styles.downloadLink}>
                    <FaDownload /> {type === 'LECTURE' ? 'Stream/View' : 'Download'}
                </a>
            </div>
        </div>
    );
};

const styles = {
    // ... (Styles object remains the same) ...
    container: { padding: '20px' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
    logoutButton: { padding: '8px 15px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '5px' },
    searchBar: { display: 'flex', marginBottom: '30px', gap: '10px' },
    searchInput: { padding: '10px', flex: 1, borderRadius: '5px', border: '1px solid #ccc' },
    searchButton: { padding: '10px 15px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px' },
    contentGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' },
    card: { border: '1px solid #ddd', borderRadius: '8px', padding: '15px', boxShadow: '2px 2px 5px rgba(0,0,0,0.05)' },
    cardHeader: { display: 'flex', alignItems: 'center', borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '10px' },
    cardFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '15px' },
    completeButton: { backgroundColor: '#28a745', color: 'white', padding: '8px 12px', border: 'none', borderRadius: '4px' },
    completedStatus: { color: 'green', fontWeight: 'bold' },
    downloadLink: { color: '#007bff', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '5px' }
};

export default StudentDashboard;