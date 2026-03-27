// Configuration file example
// Copy this to config.js and add your actual API key

const APP_CONFIG = {
    // Get your API key from the service provider
    API_KEY: 'your_api_key_here',
    
    // Backend API URL (UC18 backend)
    API_BASE_URL: 'http://localhost:8080/api',
    
    // Measurement endpoints
    ENDPOINTS: {
        MEASUREMENTS: '/measurements',
        CONVERT: '/convert',
        UNITS: '/units'
    }
};

// For debugging
if (typeof module !== 'undefined' && module.exports) {
    module.exports = APP_CONFIG;
}