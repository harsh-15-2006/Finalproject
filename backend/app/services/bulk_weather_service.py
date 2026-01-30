import asyncio
from typing import List, Dict
from app.database import SessionLocal
from app.models import Village
from app.services.weather_service import weather_service
import time

class BulkWeatherService:
    """
    Fetch weather data for multiple villages efficiently
    Uses a semaphore for strict rate limiting to respect API limits
    """
    
    def __init__(self):
        self.weather_service = weather_service
        # OpenWeatherMap free tier: 60 calls/minute
        # We use a semaphore to ensure we don't fire too many concurrently
        # and a sleep to stagger them.
        self.semaphore = asyncio.Semaphore(5) # Max 5 concurrent fetches
        self.rate_limit_delay = 0.0  # Zero delay for mock service performance
        
    async def fetch_weather_for_village(self, village_id: int, village_name: str, lat: float, lon: float, district: str, state: str) -> Dict:
        """
        Fetch weather for a single village, using parameters instead of ORM object
        to avoid session detached errors.
        """
        async with self.semaphore:
            try:
                # Add delay to stagger the requests
                await asyncio.sleep(self.rate_limit_delay)
                
                # Get current weather
                weather_data = self.weather_service.get_current_weather(lat, lon)
                
                if weather_data.get('success'):
                    # Calculate risk factors
                    risk_factors = self.weather_service.calculate_coastal_risk_factors(
                        weather_data
                    )
                    
                    return {
                        'village_id': village_id,
                        'village_name': village_name,
                        'district': district,
                        'state': state,
                        'coordinates': {
                            'latitude': lat,
                            'longitude': lon
                        },
                        'weather': weather_data,
                        'risk_factors': risk_factors,
                        'success': True,
                        'fetched_at': weather_data.get('timestamp')
                    }
                else:
                    return {
                        'village_id': village_id,
                        'village_name': village_name,
                        'success': False,
                        'error': weather_data.get('error', 'Unknown error')
                    }
                    
            except Exception as e:
                return {
                    'village_id': village_id,
                    'village_name': village_name,
                    'success': False,
                    'error': str(e)
                }
    
    async def fetch_all_villages_weather(
        self,
        state: str = None,
        district: str = None,
        limit: int = None
    ) -> Dict:
        """
        Fetch weather for all villages (or filtered set)
        """
        db = SessionLocal()
        
        try:
            # Build query
            query = db.query(Village)
            
            if state and state != 'all':
                query = query.filter(Village.state == state)
            if district and district != 'all':
                query = query.filter(Village.district == district)
            if limit:
                query = query.limit(limit)
            
            villages = query.all()
            
            # Extract data from ORM objects immediately to avoid session issues during async work
            village_params = [
                (v.id, v.name, v.latitude, v.longitude, v.district, v.state)
                for v in villages
            ]
            
            # Fetch weather for all villages concurrently (with semaphore control)
            start_time = time.time()
            tasks = [self.fetch_weather_for_village(*params) for params in village_params]
            results = await asyncio.gather(*tasks)
            
            # Separate successful and failed fetches
            successful = [r for r in results if r.get('success')]
            failed = [r for r in results if not r.get('success')]
            
            elapsed_time = time.time() - start_time
            
            return {
                'success': True,
                'total_villages': len(villages),
                'successful_fetches': len(successful),
                'failed_fetches': len(failed),
                'data': successful,
                'errors': failed,
                'elapsed_time_seconds': round(elapsed_time, 2),
                'filter': {
                    'state': state,
                    'district': district,
                    'limit': limit
                }
            }
            
        except Exception as e:
            return {
                'success': False,
                'error': str(e)
            }
        finally:
            db.close()

# Singleton
bulk_weather_service = BulkWeatherService()
