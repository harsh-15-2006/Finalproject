import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';

// Direct imports (Removes blinking caused by lazy loading/Suspense)
import HomePage from './pages/HomePage';
import SelectionPage from './pages/SelectionPage';
import RiskDashboard from './pages/RiskDashboard';
import PredictionModule from './pages/PredictionModule';
import SafetyModule from './pages/SafetyModule';
import AllVillagesWeather from './pages/AllVillagesWeather';
import WeatherMapPage from './pages/WeatherMapPage';

const AnimatedRoutes = () => {
    const location = useLocation();
    return (
        <Routes location={location} key={location.pathname}>
            <Route path="/" element={<HomePage />} />
            <Route path="/selection" element={<SelectionPage />} />
            <Route path="/dashboard/:villageId" element={<RiskDashboard />} />
            <Route path="/predictions/:villageId" element={<PredictionModule />} />
            <Route path="/safety/:villageId" element={<SafetyModule />} />
            <Route path="/all-villages-weather" element={<AllVillagesWeather />} />
            <Route path="/weather-map" element={<WeatherMapPage />} />
        </Routes>
    );
};

function App() {
    return (
        <Router>
            <div className="App flex flex-col min-h-screen">
                <Toaster position="top-right" />
                <Navbar />
                <div className="flex-grow">
                    <AnimatedRoutes />
                </div>
            </div>
        </Router>
    );
}

export default App;
