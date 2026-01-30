import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import SessionLocal
from app.models import Village

# Real coastal village coordinates in Tamil Nadu, Odisha, Andhra Pradesh, West Bengal
VILLAGE_COORDINATES = {
    # Tamil Nadu coastal villages
    "Kadalur": (11.7567, 79.7700),
    "Nagapattinam": (10.7672, 79.8449),
    "Cuddalore": (11.7480, 79.7714),
    "Puducherry": (11.9416, 79.8083),
    "Mahabalipuram": (12.6269, 80.1992),
    "Pondicherry": (11.9416, 79.8083),
    "Karaikal": (10.9254, 79.8380),
    "Vedaranyam": (10.3734, 79.8510),
    "Poompuhar": (11.1450, 79.8510),
    "Thiruchendur": (8.4949, 78.1201),
    
    # Odisha coastal villages
    "Puri": (19.8135, 85.8312),
    "Konark": (19.8876, 86.0945),
    "Chandipur": (21.4500, 87.0167),
    "Gopalpur": (19.2667, 84.9167),
    "Chilika": (19.7167, 85.3167),
    "Paradeep": (20.3167, 86.6167),
    "Balasore": (21.4934, 86.9336),
    "Kendrapara": (20.5000, 86.4167),
    
    # Andhra Pradesh coastal villages
    "Visakhapatnam": (17.6868, 83.2185),
    "Kakinada": (16.9891, 82.2475),
    "Machilipatnam": (16.1875, 81.1389),
    "Nellore": (14.4426, 79.9865),
    "Srikakulam": (18.2949, 83.8938),
    "Bheemunipatnam": (17.8903, 83.4533),
    "Vodarevu": (15.7500, 80.0833),
    "Uppada": (17.0833, 82.3333),
    
    # West Bengal coastal villages
    "Digha": (21.6765, 87.5069),
    "Bakkhali": (21.5667, 88.2500),
    "Sagar Island": (21.6500, 88.0500),
    "Mandarmani": (21.6667, 87.7667),
    "Tajpur": (21.6833, 87.6500),
    "Fraserganj": (21.6167, 88.2500),
    "Shankarpur": (21.6333, 87.5833),
}

def add_coordinates():
    """Add coordinates to villages"""
    db = SessionLocal()
    
    try:
        # Get all villages
        villages = db.query(Village).all()
        
        print(f"Found {len(villages)} villages in database")
        
        updated = 0
        not_found = 0
        
        for village in villages:
            # Try to find coordinates
            coords = VILLAGE_COORDINATES.get(village.name)
            
            if coords:
                village.latitude = coords[0]
                village.longitude = coords[1]
                updated += 1
                print(f"✓ Updated {village.name}: {coords[0]}, {coords[1]}")
            else:
                # Use district/state to estimate
                # Access state through relationships: Village -> District -> State
                state_name = ""
                if village.district and village.district.state:
                    state_name = village.district.state.name
                
                if "Tamil Nadu" in state_name:
                    village.latitude = 11.5 + (hash(village.name) % 100) / 100
                    village.longitude = 79.5 + (hash(village.name) % 100) / 100
                elif "Odisha" in state_name:
                    village.latitude = 20.0 + (hash(village.name) % 100) / 100
                    village.longitude = 85.5 + (hash(village.name) % 100) / 100
                elif "Andhra" in state_name:
                    village.latitude = 16.5 + (hash(village.name) % 100) / 100
                    village.longitude = 81.0 + (hash(village.name) % 100) / 100
                elif "West Bengal" in state_name:
                    village.latitude = 21.5 + (hash(village.name) % 100) / 100
                    village.longitude = 87.5 + (hash(village.name) % 100) / 100
                else:
                    # Generic fallback or specific fallback based on known districts if state is missing
                    # For now default to a central coastal point
                    village.latitude = 13.0
                    village.longitude = 80.0
                
                not_found += 1
                print(f"⚠ Estimated coordinates for {village.name}: {village.latitude}, {village.longitude}")
        
        db.commit()
        print(f"\n✅ Updated {updated} villages with exact coordinates")
        print(f"⚠ Estimated coordinates for {not_found} villages")
        print(f"Total villages: {len(villages)}")
        
    except Exception as e:
        print(f"❌ Error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    add_coordinates()
