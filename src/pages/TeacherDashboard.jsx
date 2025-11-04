// src/pages/TeacherDashboard.jsx

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext'; 
//import contentService from '../services/contentService';
import { Link, Outlet } from 'react-router-dom'; // Crucial: Import Link and Outlet

const TeacherDashboard = () => {
    const { user, logout } = useAuth();
    // Your existing data loading logic (fetchTeacherContent) is integrated here
    const [content, setContent] = useState({ lectures: [], materials: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadTeacherContent = async () => {
            console.log(content,setContent);
            // Load content here for the 'View My Uploads' section later
            // if (user && user.id) { ... }
            setLoading(false); 
        };
        loadTeacherContent();
    }, [user]);

    if (loading) {
        return <div style={{ padding: '20px' }}>Loading Teacher Content...</div>;
    }

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1>Teacher Portal: {user?.username || 'Professor'}</h1>
                <button onClick={logout} style={styles.logoutButton}>Logout</button>
            </div>

            {/* --- NAVIGATION LINKS --- */}
            <nav style={styles.nav}>
                {/* Links use relative paths based on the App.jsx setup (/teacher/dashboard/...) */}
                <Link to="upload/video" style={styles.navLink}>Upload Video Lecture</Link>
                <Link to="upload/material" style={styles.navLink}>Upload Study Material</Link>
                <Link to="my-uploads" style={styles.navLink}>View My Uploads</Link>
                <Link to="/admin/dashboard" style={styles.navLink}>Admin Access (If Role=Admin)</Link>
            </nav>

            <div style={styles.contentArea}>
                {/* --- OUTLET RENDERING --- */}
                {/* This renders the content of the child route based on the URL (UploadForm or UploadsList) */}
                <Outlet /> 
            </div>
            
        </div>
    );
};


const styles = {
    container: { padding: '20px', maxWidth: '1000px', margin: 'auto' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #333', paddingBottom: '10px', marginBottom: '20px' },
    logoutButton: { padding: '8px 15px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '5px' },
    nav: { display: 'flex', gap: '20px', marginBottom: '30px', borderBottom: '1px solid #eee', paddingBottom: '15px' },
    navLink: { textDecoration: 'none', color: '#007bff', fontWeight: 'bold' },
    contentArea: { padding: '20px 0', minHeight: '400px' }
};

export default TeacherDashboard;