import React from 'react';
import { Head } from '@inertiajs/react';

export default function Debug() {
    return (
        <>
            <Head title="Debug Page" />
            <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
                <h1 style={{ color: 'green' }}>✅ React and Inertia.js are working!</h1>
                <p>If you can see this page, then:</p>
                <ul>
                    <li>✅ React is properly compiled</li>
                    <li>✅ Inertia.js is working</li>
                    <li>✅ Vite is serving the assets</li>
                </ul>
                <p>Current time: {new Date().toLocaleString()}</p>
            </div>
        </>
    );
}
