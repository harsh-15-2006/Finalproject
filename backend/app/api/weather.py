from fastapi import APIRouter, Depends, Query
from typing import Optional
from app.services.bulk_weather_service import bulk_weather_service

router = APIRouter()

@router.get("/all-villages")
async def get_all_villages_weather(
    state: Optional[str] = Query(None),
    district: Optional[str] = Query(None),
    limit: Optional[int] = Query(None)
):
    """
    Fetch live weather for all villages with optional filtering.
    """
    return await bulk_weather_service.fetch_all_villages_weather(
        state=state,
        district=district,
        limit=limit
    )

@router.get("/weather-map-data")
async def get_weather_map_data(
    state: Optional[str] = Query(None),
    district: Optional[str] = Query(None)
):
    """
    Returns flattened weather risk data for the interactive map.
    """
    # Use existing bulk service
    weather_results = await bulk_weather_service.fetch_all_villages_weather(
        state=state,
        district=district
    )
    
    # Flatten the data for the frontend map component
    map_villages = []
    for v in weather_results.get('data', []):
        map_villages.append({
            "id": v['village_id'],
            "name": v['village_name'],
            "latitude": v['coordinates']['latitude'],
            "longitude": v['coordinates']['longitude'],
            "risk_score": v['risk_factors']['risk_score'] * 10, # Convert 0-10 back to 0-100 for map markers
            "temperature": v['weather']['temperature'],
            "weather": v['weather']['description'],
            "wind_speed": v['weather']['wind_speed'],
            "rainfall": v['weather']['rain_1h'],
            "district": v['district'],
            "state": v['state'],
            "alert_level": v['risk_factors']['alert_level']
        })
        
    return {"villages": map_villages}
