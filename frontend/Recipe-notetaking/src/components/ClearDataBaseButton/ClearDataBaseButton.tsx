/*
import { useState } from 'react';

export default function AdminClearButton() {
    const [loading, setLoading] = useState(false);

    const handleClearDatabase = async () => {
        if (!window.confirm("⚠️ Are you sure you want to clear all tables?")) return;

        setLoading(true);
        try {
            const response = await fetch('http://localhost:3000/api/auth/clearDatabase', {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                },
            });

            const data = await response.json();
            
            if (response.ok) {
                alert("✅ Database cleared successfully!");
                console.log(data);
            } else {
                alert(`❌ Failed to clear: ${data.error || 'Unknown error'}`);
            }
        } 
        catch (error) {
            console.error("Failed to clear database:", error);
            alert("❌ Network error while trying to clear database.");
        } 
        finally {
            setLoading(false);
        }
    };

    return (
        <button 
            onClick={handleClearDatabase} 
            disabled={loading}
            style={{ backgroundColor: 'red', color: 'white', padding: '10px 20px', cursor: 'pointer' }}
        >
            {loading ? 'Clearing Tables...' : 'Clear All Database Tables'}
        </button>
    );
}
*/