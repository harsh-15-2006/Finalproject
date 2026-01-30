import React, { useState, useEffect } from 'react';
import {
    MapPin, Cloud, Wind, Droplets, AlertTriangle,
    Filter, RefreshCw, Loader, TrendingUp
} from 'lucide-react';
import axios from 'axios';

const AllVillagesWeather = () => {
    const [weatherData, setWeatherData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedState, setSelectedState] = useState('all');
    const [selectedDistrict, setSelectedDistrict] = useState('all');
    const [alertFilter, setAlertFilter] = useState('all');
    const [refreshing, setRefreshing] = useState(false);

    const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

    useEffect(() => {
        fetchWeatherData();
    }, [selectedState, selectedDistrict]);

    const fetchWeatherData = async () => {
        try {
            setLoading(true);
            setError(null);

            let url = `${API_URL}/weather/all-villages?limit=50`;
            if (selectedState !== 'all') url += `&state=${selectedState}`;
            if (selectedDistrict !== 'all') url += `&district=${selectedDistrict}`;

            const response = await axios.get(url);
            setWeatherData(response.data);
        } catch (err) {
            setError('Failed to fetch weather data');
            console.error(err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleRefresh = () => {
        setRefreshing(true);
        fetchWeatherData();
    };

    const getFilteredVillages = () => {
        if (!weatherData || !weatherData.data) return [];

        let filtered = weatherData.data;

        if (selectedDistrict !== 'all' && selectedState === 'all') {
            // If user picked a district but state is "all", we still filter locally 
            // though the API call should have handled it if state was specified
            filtered = filtered.filter(v => v.district === selectedDistrict);
        }

        if (alertFilter !== 'all') {
            filtered = filtered.filter(
                v => v.risk_factors?.alert_level === alertFilter
            );
        }

        return filtered;
    };

    const getAlertStats = () => {
        if (!weatherData || !weatherData.data) return {};

        const stats = {
            HIGH: 0,
            MODERATE: 0,
            LOW: 0
        };

        weatherData.data.forEach(village => {
            const level = village.risk_factors?.alert_level;
            if (stats.hasOwnProperty(level)) {
                stats[level]++;
            }
        });

        return stats;
    };

    const getUniqueDistricts = () => {
        if (!weatherData || !weatherData.data) return [];

        let villages = weatherData.data;
        if (selectedState !== 'all') {
            villages = villages.filter(v => v.state === selectedState);
        }

        const districts = [...new Set(villages.map(v => v.district))].sort();
        return districts;
    };

    if (loading && !weatherData) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50 flex items-center justify-center">
                <div className="text-center">
                    <Loader className="w-16 h-16 text-blue-600 animate-spin mx-auto mb-4" />
                    <p className="text-xl font-medium text-gray-600">
                        Fetching real-time coastal telemetry...
                    </p>
                    <p className="text-sm text-gray-500 mt-2">
                        This may take a moment depending on network conditions
                    </p>
                </div>
            </div>
        );
    }

    const filteredVillages = getFilteredVillages();
    const alertStats = getAlertStats();

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">
                                All Coastal Villages - Live Weather
                            </h1>
                            <p className="text-gray-600">
                                Real-time weather conditions across India's coastline
                            </p>
                            {weatherData && weatherData.data.length > 0 && (
                                <p className="text-sm text-gray-500 mt-2">
                                    Last updated: {new Date(weatherData.data[0]?.fetched_at).toLocaleString()}
                                    {' • '}
                                    {weatherData.successful_fetches} villages loaded in {weatherData.elapsed_time_seconds}s
                                </p>
                            )}
                        </div>

                        <button
                            onClick={handleRefresh}
                            disabled={refreshing}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50"
                        >
                            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                            Refresh
                        </button>
                    </div>
                </div>

                {/* Alert Statistics */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-red-600 font-bold uppercase tracking-wider">High Alert</p>
                                <p className="text-4xl font-black text-red-700">{alertStats.HIGH || 0}</p>
                            </div>
                            <AlertTriangle className="w-12 h-12 text-red-500 opacity-80" />
                        </div>
                    </div>

                    <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-yellow-600 font-bold uppercase tracking-wider">Moderate Alert</p>
                                <p className="text-4xl font-black text-yellow-700">{alertStats.MODERATE || 0}</p>
                            </div>
                            <AlertTriangle className="w-12 h-12 text-yellow-500 opacity-80" />
                        </div>
                    </div>

                    <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-green-600 font-bold uppercase tracking-wider">Low Alert</p>
                                <p className="text-4xl font-black text-green-700">{alertStats.LOW || 0}</p>
                            </div>
                            <AlertTriangle className="w-12 h-12 text-green-500 opacity-80" />
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="bg-white rounded-xl shadow-lg p-4 mb-6 border border-gray-100">
                    <div className="flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-2">
                            <Filter className="w-5 h-5 text-gray-600" />
                            <span className="font-semibold text-gray-700">Refine Results:</span>
                        </div>

                        <select
                            value={selectedState}
                            onChange={(e) => setSelectedState(e.target.value)}
                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-gray-50 font-medium"
                        >
                            <option value="all">All States</option>
                            <option value="Tamil Nadu">Tamil Nadu</option>
                            <option value="Odisha">Odisha</option>
                            <option value="Andhra Pradesh">Andhra Pradesh</option>
                            <option value="West Bengal">West Bengal</option>
                            <option value="Kerala">Kerala</option>
                            <option value="Telangana">Telangana</option>
                        </select>

                        <select
                            value={selectedDistrict}
                            onChange={(e) => setSelectedDistrict(e.target.value)}
                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-gray-50 font-medium"
                        >
                            <option value="all">All Districts</option>
                            {getUniqueDistricts().map(district => (
                                <option key={district} value={district}>{district}</option>
                            ))}
                        </select>

                        <select
                            value={alertFilter}
                            onChange={(e) => setAlertFilter(e.target.value)}
                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-gray-50 font-medium"
                        >
                            <option value="all">All Alert Levels</option>
                            <option value="HIGH">High Alert Only</option>
                            <option value="MODERATE">Moderate Alert Only</option>
                            <option value="LOW">Low Alert Only</option>
                        </select>
                    </div>
                </div>

                {/* Villages Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredVillages.map((village) => {
                        const weather = village.weather;
                        const risk = village.risk_factors;

                        const alertColors = {
                            HIGH: 'bg-red-50 border-red-300 ring-4 ring-red-50',
                            MODERATE: 'bg-yellow-50 border-yellow-300 ring-4 ring-yellow-50',
                            LOW: 'bg-green-50 border-green-300 ring-4 ring-green-50'
                        };

                        const alertBadgeColors = {
                            HIGH: 'bg-red-600',
                            MODERATE: 'bg-yellow-500',
                            LOW: 'bg-green-600'
                        };

                        return (
                            <div
                                key={village.village_id}
                                className={`${alertColors[risk?.alert_level] || 'bg-gray-50 border-gray-300'} border-2 rounded-2xl p-5 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1`}
                            >
                                {/* Village Header */}
                                <div className="flex items-start justify-between mb-4">
                                    <div>
                                        <h3 className="font-bold text-xl text-gray-900 group-hover:text-blue-600 transition-colors">
                                            {village.village_name}
                                        </h3>
                                        <p className="text-sm text-gray-500 flex items-center gap-1">
                                            <MapPin className="w-3 h-3" /> {village.district}, {village.state}
                                        </p>
                                    </div>
                                    <span className={`${alertBadgeColors[risk?.alert_level]} text-white text-[10px] px-2 py-1 rounded-full font-black uppercase tracking-tighter shadow-sm`}>
                                        {risk?.alert_level}
                                    </span>
                                </div>

                                {/* Weather Info */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between bg-white/50 rounded-xl p-3 shadow-inner">
                                        <span className="text-4xl font-black text-gray-900">
                                            {Math.round(weather.temperature)}°C
                                        </span>
                                        <div className="text-right">
                                            <span className="text-sm font-bold capitalize text-gray-700 block">
                                                {weather.description}
                                            </span>
                                            <span className="text-[10px] text-gray-400 font-medium">Internal Telemetry</span>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                        <div className="flex items-center gap-2 bg-white/40 p-2 rounded-lg border border-white/60">
                                            <Wind className="w-4 h-4 text-blue-500" />
                                            <div>
                                                <p className="text-[10px] text-gray-400 font-bold uppercase">Wind</p>
                                                <p className="font-bold">{weather.wind_speed} m/s</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 bg-white/40 p-2 rounded-lg border border-white/60">
                                            <Droplets className="w-4 h-4 text-teal-500" />
                                            <div>
                                                <p className="text-[10px] text-gray-400 font-bold uppercase">Humidity</p>
                                                <p className="font-bold">{weather.humidity}%</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 bg-white/40 p-2 rounded-lg border border-white/60">
                                            <Cloud className="w-4 h-4 text-blue-400" />
                                            <div>
                                                <p className="text-[10px] text-gray-400 font-bold uppercase">Rain</p>
                                                <p className="font-bold">{weather.rain_1h} mm/h</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 bg-white/40 p-2 rounded-lg border border-white/60">
                                            <TrendingUp className="w-4 h-4 text-orange-500" />
                                            <div>
                                                <p className="text-[10px] text-gray-400 font-bold uppercase">Storm Risk</p>
                                                <p className="font-bold">{(risk?.storm_risk * 100).toFixed(0)}%</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Alert Message */}
                                {risk?.alert_level !== 'LOW' && (
                                    <div className="mt-4 pt-3 border-t border-gray-200/50">
                                        <div className="flex items-start gap-2 bg-white/30 p-2 rounded-lg">
                                            <AlertTriangle className={`w-4 h-4 mt-0.5 shrink-0 ${risk?.alert_level === 'HIGH' ? 'text-red-500' : 'text-yellow-600'}`} />
                                            <p className="text-[11px] leading-relaxed text-gray-700 font-medium italic">
                                                {risk?.alert_message}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {filteredVillages.length === 0 && (
                    <div className="bg-white rounded-2xl shadow-xl p-16 text-center border-2 border-dashed border-gray-200">
                        <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Filter className="w-10 h-10 text-gray-300" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 mb-2">No Matching Villages</h2>
                        <p className="text-gray-500 max-w-xs mx-auto">
                            We couldn't find any villages matching your current filters. Try adjusting your search criteria.
                        </p>
                        <button
                            onClick={() => { setSelectedState('all'); setAlertFilter('all'); }}
                            className="mt-6 text-blue-600 font-bold hover:underline"
                        >
                            Clear all filters
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AllVillagesWeather;
