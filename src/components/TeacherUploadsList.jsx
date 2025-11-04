// src/components/TeacherUploadsList.jsx

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import teacherService from '../services/teacherService';
import { FaVideo, FaFilePdf, FaBook } from 'react-icons/fa'; 

const TeacherUploadsList = () => {
    const { user } = useAuth();
    // State to hold the fetched lists of content
    const [uploads, setUploads] = useState({ lectures: [], materials: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchUploads = async () => {
            // Check if user is defined and has an ID (crucial for the API call)
            if (user?.id) {
                try {
                    // Calls the service to fetch both video and material lists
                    const data = await teacherService.getUploadedContent(user.id);
                    setUploads(data);
                    setError(null);
                } catch (err) {
                    console.error("Failed to load uploads:", err);
                    // Handle 401/403 errors for token expiry/access denial
                    setError("Failed to load your content. Check token validity or access.");
                } finally {
                    setLoading(false);
                }
            }
        };
        fetchUploads();
    }, [user]);

    if (loading) return <div style={styles.container}>Loading your uploaded content...</div>;
    if (error) return <div style={{ padding: '20px', color: 'red' }}>Error: {error}</div>;

    const totalContent = uploads.lectures.length + uploads.materials.length;

    return (
        <div style={styles.container}>
            <h2 style={{borderBottom: '1px solid #ddd', paddingBottom: '10px'}}>
                Content Uploaded by You ({totalContent})
            </h2>
            
            {/* --- 1. VIDEO LECTURES SECTION --- */}
            <h3 style={styles.sectionHeader}>
                <FaVideo style={styles.icon} /> Video Lectures ({uploads.lectures.length})
            </h3>
            {uploads.lectures.length === 0 ? <p>No video lectures uploaded yet.</p> : (
                <div style={styles.gridContainerStyle}>
                    {uploads.lectures.map(item => (
                        <ContentCard 
                            key={item.id} 
                            item={item} 
                            Icon={FaVideo} 
                            type="Video"
                        />
                    ))}
                </div>
            )}
            
            {/* --- 2. STUDY MATERIALS SECTION --- */}
            <h3 style={styles.sectionHeader}>
                <FaFilePdf style={styles.icon} /> Study Materials ({uploads.materials.length})
            </h3>
            {uploads.materials.length === 0 ? <p>No study materials uploaded yet.</p> : (
                <div style={styles.gridContainerStyle}>
                    {uploads.materials.map(item => (
                        <ContentCard 
                            key={item.id} 
                            item={item} 
                            Icon={FaBook} 
                            type="Material"
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

// Reusable Presentation Component (ContentCard - simplified)
const ContentCard = ({ item, Icon, type }) => (
    <div style={styles.cardStyle}>
        <div style={styles.cardHeader}>
            <Icon color="#007bff" style={styles.icon} />
            <h4 style={{ margin: 0, fontSize: '1.1em' }}>{item.title}</h4>
        </div>
        <p>Target Standard: <strong>{item.targetStandard}</strong></p>
        <p>Subject: <strong>{item.subject}</strong></p>
    </div>
);


const styles = {
    container: { padding: '10px 0' },
    sectionHeader: { display: 'flex', alignItems: 'center', marginTop: '30px', marginBottom: '15px', borderBottom: '1px solid #eee' },
    icon: { marginRight: '8px' },
    gridContainerStyle: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '15px' },
    cardStyle: { border: '1px solid #ddd', padding: '15px', borderRadius: '8px', backgroundColor: '#fafafa' },
    cardHeader: { display: 'flex', alignItems: 'center', marginBottom: '5px' }
};

export default TeacherUploadsList;