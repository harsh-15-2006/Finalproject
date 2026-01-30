import sqlite3
import os
import sys

# Add parent directory to path to import models
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import SessionLocal
from app.models import Village, District, State

def update_schema():
    db_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "hydro_hub.db")
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Check current columns
    cursor.execute("PRAGMA table_info(villages)")
    columns = [info[1] for info in cursor.fetchall()]
    
    # Add district column if missing
    if "district" not in columns:
        print("Adding 'district' column to villages...")
        cursor.execute("ALTER TABLE villages ADD COLUMN district TEXT")
    
    # Add state column if missing
    if "state" not in columns:
        print("Adding 'state' column to villages...")
        cursor.execute("ALTER TABLE villages ADD COLUMN state TEXT")
    
    conn.commit()
    conn.close()
    print("Schema update complete.")

def populate_denormalized_data():
    db = SessionLocal()
    try:
        villages = db.query(Village).all()
        print(f"Populating denormalized data for {len(villages)} villages...")
        
        updated_count = 0
        for village in villages:
            # Access state and district names through the relationship
            if village.district_rel:
                village.district = village.district_rel.name
                if village.district_rel.state:
                    village.state = village.district_rel.state.name
                updated_count += 1
        
        db.commit()
        print(f"Successfully updated {updated_count} villages with district and state names.")
    except Exception as e:
        print(f"Error during population: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    update_schema()
    populate_denormalized_data()
