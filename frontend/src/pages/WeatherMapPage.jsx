import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import axios from 'axios';
import { Loader, RefreshCw, MapPin, Wind, Droplets, Cloud, TrendingUp } from 'lucide-react';

const WeatherMapPage = () => {
    const [villages, setVillages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedState, setSelectedState] = useState('all');
    const [selectedDistrict, setSelectedDistrict] = useState('all');

    const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

    useEffect(() => {
        fetchMapData();
    }, [selectedState, selectedDistrict]);

    const fetchMapData = async () => {
        try {
            setLoading(true);
            let url = `${API_URL}/weather/weather-map-data?`;
            if (selectedState !== 'all') url += `state=${selectedState}&`;
            if (selectedDistrict !== 'all') url += `district=${selectedDistrict}&`;

            const response = await axios.get(url);
            setVillages(response.data.villages);
        } catch (err) {
            console.error('Error fetching map data:', err);
        } finally {
            setLoading(false);
        }
    };

    // Create custom colored markers
    const createRiskMarker = (riskScore) => {
        let color;
        if (riskScore >= 60) color = '#EF4444'; // Red
        else if (riskScore >= 30) color = '#F59E0B'; // Yellow/Orange
        else color = '#10B981'; // Green

        return L.divIcon({
            className: 'custom-div-icon',
            html: `
        <div style="
          background-color: ${color};
          width: 24px;
          height: 24px;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        "></div>
      `,
            iconSize: [24, 24],
            iconAnchor: [12, 12],
        });
    };

    const getUniqueDistricts = () => {
        // We get unique districts from the loaded villages
        // This works well if we have all villages for the state loaded
        let filtered = villages;
        if (selectedState !== 'all') {
            filtered = villages.filter(v => v.state === selectedState);
        }
        const districts = [...new Set(filtered.map(v => v.district))].sort();
        return districts;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50 flex items-center justify-center">
                <div className="text-center">
                    <Loader className="w-16 h-16 text-blue-600 animate-spin mx-auto mb-4" />
                    <p className="text-xl font-medium text-gray-600">Initializing Weather Risk Map...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">
                                Live Weather Risk Map
                            </h1>
                            <p className="text-gray-600">
                                Spatial visualization of storm risk across the coastline
                            </p>
                        </div>

                        <div className="flex gap-3">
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
                                {getUniqueDistricts().map(dist => (
                                    <option key={dist} value={dist}>{dist}</option>
                                ))}
                            </select>

                            <button
                                onClick={fetchMapData}
                                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all shadow-md active:scale-95"
                            >
                                <RefreshCw className="w-4 h-4" />
                                Refresh Map
                            </button>
                        </div>
                    </div>
                </div>

                {/* Map Legend */}
                <div className="bg-white rounded-xl shadow-lg p-4 mb-6 border border-gray-100 flex items-center justify-between">
                    <div>
                        <h3 className="font-bold text-gray-900 text-sm mb-2 uppercase tracking-tight">Risk Level Key</h3>
                        <div className="flex flex-wrap gap-8">
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-red-500 rounded-full border-2 border-white shadow-sm"></div>
                                <span className="text-xs font-bold text-gray-600">High Risk (60+)</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-yellow-500 rounded-full border-2 border-white shadow-sm"></div>
                                <span className="text-xs font-bold text-gray-600">Moderate Risk (30-60)</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-green-500 rounded-full border-2 border-white shadow-sm"></div>
                                <span className="text-xs font-bold text-gray-600">Low Risk (0-30)</span>
                            </div>
                        </div>
                    </div>
                    <div className="text-right hidden sm:block">
                        <p className="text-[10px] text-gray-400 font-bold uppercase">Map Provider</p>
                        <p className="text-xs font-medium text-gray-600">OpenStreetMap Standard</p>
                    </div>
                </div>

                {/* Map */}
                <div className="bg-white rounded-2xl shadow-2xl p-4 overflow-hidden border border-gray-100 ring-1 ring-black/5">
                    <MapContainer
                        center={[15.0, 80.0]}
                        zoom={5}
                        style={{ height: '600px', width: '100%', borderRadius: '1rem' }}
                        className="z-0"
                    >
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />

                        {villages.map((village) => (
                            <Marker
                                key={village.id}
                                position={[village.latitude, village.longitude]}
                                icon={createRiskMarker(village.risk_score)}
                            >
                                <Popup className="custom-popup">
                                    <div className="p-1 min-w-[220px]">
                                        <div className="flex items-center justify-between mb-2 border-b pb-2">
                                            <h3 className="font-bold text-lg text-gray-900 leading-tight">
                                                {village.name}
                                            </h3>
                                            <span className={`text-[9px] px-1.5 py-0.5 rounded-full text-white font-black uppercase ${village.alert_level === 'HIGH' ? 'bg-red-600' :
                                                village.alert_level === 'MODERATE' ? 'bg-yellow-500' :
                                                    'bg-green-600'
                                                }`}>
                                                {village.alert_level}
                                            </span>
                                        </div>

                                        <p className="text-xs text-gray-500 mb-4 flex items-center gap-1">
                                            <MapPin className="w-3 h-3 text-blue-500" /> {village.district}, {village.state}
                                        </p>

                                        <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                                            <div className="flex flex-col">
                                                <span className="text-[10px] text-gray-400 font-bold uppercase flex items-center gap-1"><Wind className="w-2.5 h-2.5" /> Wind</span>
                                                <span className="font-bold text-gray-800">{village.wind_speed} m/s</span>
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-[10px] text-gray-400 font-bold uppercase flex items-center gap-1"><Cloud className="w-2.5 h-2.5" /> Rain</span>
                                                <span className="font-bold text-gray-800">{village.rainfall} mm/h</span>
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-[10px] text-gray-400 font-bold uppercase flex items-center gap-1"><Droplets className="w-2.5 h-2.5" /> Temp</span>
                                                <span className="font-bold text-gray-800">{village.temperature}°C</span>
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-[10px] text-gray-400 font-bold uppercase flex items-center gap-1"><TrendingUp className="w-2.5 h-2.5" /> Storm Risk</span>
                                                <span className="font-bold text-gray-800">{Math.round(village.risk_score)}%</span>
                                            </div>
                                        </div>
                                    </div>
                                </Popup>
                            </Marker>
                        ))}
                    </MapContainer>
                </div>

                {/* Village Count */}
                <div className="mt-6 flex items-center justify-center gap-4 text-xs font-bold uppercase tracking-widest text-gray-400">
                    <div className="h-px w-12 bg-gray-200"></div>
                    <span>Monitoring {villages.length} Coastal Stations</span>
                    <div className="h-px w-12 bg-gray-200"></div>
                </div>
            </div>
        </div>
    );
};

export default WeatherMapPage;
