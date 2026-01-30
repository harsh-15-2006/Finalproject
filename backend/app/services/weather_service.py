import random
from typing import Dict

class WeatherService:
    """
    Mock weather service to provide data for villages
    """
    
    def get_current_weather(self, lat: float, lon: float) -> Dict:
        """
        Mock fetching current weather from OpenWeatherMap
        """
        # In a real app, this would make an API call
        return {
            'success': True,
            'temperature': round(25 + random.uniform(0, 10), 1),
            'humidity': random.randint(50, 95),
            'wind_speed': round(random.uniform(2, 30), 1),
            'rain_1h': round(random.uniform(0, 5), 1),
            'description': random.choice(['clear sky', 'scattered clouds', 'light rain', 'thunderstorm']),
            'timestamp': '2026-01-30T06:53:00Z'
        }
    
    def calculate_coastal_risk_factors(self, weather_data: Dict) -> Dict:
        """
        Calculates risk factors based on weather data
        """
        wind_speed = weather_data.get('wind_speed', 0)
        rain = weather_data.get('rain_1h', 0)
        
        # Simple logic for demonstration
        storm_risk = (wind_speed / 40.0) + (rain / 10.0)
        storm_risk = min(max(storm_risk, 0), 1) # Normalize to 0-1
        
        if storm_risk > 0.7:
            alert_level = "HIGH"
            alert_message = "Severe weather warning: evacuate low-lying coastal areas immediately."
        elif storm_risk > 0.4:
            alert_level = "MODERATE"
            alert_message = "Increased storm risk: avoid marine activities and secure loose objects."
        else:
            alert_level = "LOW"
            alert_message = "Normal coastal conditions: no immediate weather threats detected."
            
        return {
            'alert_level': alert_level,
            'alert_message': alert_message,
            'storm_risk': round(storm_risk, 2),
            'risk_score': round(storm_risk * 10, 1)
        }

# Singleton
weather_service = WeatherService()
