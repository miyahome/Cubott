#!/usr/bin/env python3
"""
Replace existing parts database with comprehensive parts list
Creates searchable inventory for dropdown functionality
"""
import psycopg2
import uuid
from datetime import datetime
import os
import sys

# Database connection
DATABASE_URL = os.environ.get('DATABASE_URL')
if not DATABASE_URL:
    print("Error: DATABASE_URL environment variable not set")
    sys.exit(1)

# Comprehensive parts list
PARTS_LIST = [
    "AIR FILTER", "AXLE COVER", "AXLE NUT", "BATTERY TERMINAL", "BEARING", "BELT",
    "BELT GUARD", "BLADE", "BLADE HUB", "BLADE PLATE", "BLADE SHAFT", "BRAKE",
    "BRAKE LEVER", "BRACKET", "BRASS JET", "BRUSH SET", "BUCKLE", "BUMPER",
    "BUSH", "BUSH KIT", "CABLE", "CABLE ADJUSTER", "CARBURETOR", "CARBURETOR KIT",
    "CARBURETOR REPAIR KIT", "CHAIN", "CHAIN COVER", "CHAIN GUARD", "CHOKE LEVER",
    "CLAMP", "CLUTCH", "CLUTCH ASSEMBLY", "CLUTCH CABLE", "CLUTCH HUB", "COIL",
    "CONNECTING ROD", "CONTAINER", "COVER", "CRANK SHAFT", "CUTTER BAR",
    "CUTTER GEAR", "CUTTER SHAFT", "CUTTING BLADE", "CYLINDER BLOCK", "CYLINDER HEAD",
    "DIODE", "DIP STICK", "DRAG BAR", "DRIVE GEAR", "DRIVE SHAFT", "DRUM",
    "DRUM BRAKE", "DRUM PLATE", "DRUM WHEEL", "DUCT", "DUST COVER", "ELBOW",
    "ENGINE", "ENGINE COVER", "ENGINE GUARD", "EXHAUST PIPE", "FAN", "FAN COVER",
    "FAN IMPELLER", "FASTENER", "FILTER", "FILTER ELEMENT", "FILTER KIT",
    "FUEL CAP", "FUEL COCK", "FUEL FILTER", "FUEL PIPE", "FUEL TANK", "FUSE",
    "GASKET", "GASKET KIT", "GEAR", "GEAR BOX", "GOVERNOR", "GOVERNOR LEVER",
    "GRASS COVER", "GRIP", "GUARD", "HANDLE", "HANDLE BAR", "HANDLE GRIP",
    "HANDLE LEVER", "HARNESS", "HEAD GASKET", "HEADLIGHT", "HEX NUT", "HOSE",
    "HOUSING", "IGNITION COIL", "IMPELLER", "INLET PIPE", "JOINT", "JOINT KIT",
    "KEY", "KEY SWITCH", "KNOB", "LABEL", "LEVER", "LOCK", "MAGNETO",
    "MAIN SWITCH", "MANIFOLD", "MESH", "MUFFLER", "NUT", "OIL CAP", "OIL FILTER",
    "OIL PIPE", "OIL PUMP", "OIL SEAL", "OIL TANK", "PAD", "PIN", "PIPE",
    "PISTON", "PISTON KIT", "PISTON RING", "PLATE", "PLUG", "PLUG CAP",
    "PULLEY", "RATCHET", "RECOIL", "RECOIL STARTER", "REED VALVE", "REFLECTOR",
    "REGULATOR", "RIM", "RING", "ROCKER ARM", "ROD", "ROLLER", "ROPE", "ROTOR",
    "RUBBER", "SCREW", "SEAL", "SEAT", "SHAFT", "SHELL", "SHIELD", "SHOE",
    "SHOULDER STRAP", "SHROUD", "SIDE COVER", "SILENCER", "SNAP RING", "SPACER",
    "SPARK PLUG", "SPEAKER", "SPRING", "STARTER", "STARTER CUP", "STARTER PULLEY",
    "STARTER RECOIL", "STEERING", "STRAP", "STUD", "SUMP", "SWITCH", "TANK",
    "THROTTLE CABLE", "THROTTLE LEVER", "TILLER BLADE", "TILLER HUB", "TILLER SHAFT",
    "TIMING GEAR", "TOOL KIT", "TUBE", "VALVE", "VALVE KIT", "VANE", "WASHER",
    "WHEEL", "WHEEL COVER", "WHEEL HUB", "WIRE", "WORM GEAR"
]

def get_tenant_id(conn):
    """Get existing tenant"""
    with conn.cursor() as cur:
        cur.execute("SELECT id FROM tenants LIMIT 1")
        result = cur.fetchone()
        return result[0] if result else None

def replace_parts_inventory(conn, tenant_id):
    """Replace all inventory with new parts list"""
    print("Replacing parts inventory...")
    
    with conn.cursor() as cur:
        # Clear existing inventory
        cur.execute("DELETE FROM inventory WHERE tenant_id = %s", (tenant_id,))
        print(f"Cleared existing inventory")
        
        # Insert new parts
        parts_count = 0
        for i, part_name in enumerate(PARTS_LIST, 1):
            inventory_id = str(uuid.uuid4())
            part_number = f"YM-{i:03d}"  # Yang Motors part numbers
            
            # Categorize parts
            if any(word in part_name.upper() for word in ['ENGINE', 'CYLINDER', 'PISTON', 'CRANK']):
                category = "Engine Parts"
            elif any(word in part_name.upper() for word in ['FILTER', 'OIL', 'FUEL', 'AIR']):
                category = "Filters & Fluids"
            elif any(word in part_name.upper() for word in ['BRAKE', 'CLUTCH', 'GEAR', 'SHAFT']):
                category = "Transmission & Brakes"
            elif any(word in part_name.upper() for word in ['BLADE', 'CUTTER', 'TILLER']):
                category = "Cutting Components"
            elif any(word in part_name.upper() for word in ['ELECTRICAL', 'COIL', 'SWITCH', 'WIRE']):
                category = "Electrical"
            else:
                category = "General Parts"
            
            # Stock levels based on part type
            if part_name in ['SPARK PLUG', 'OIL FILTER', 'AIR FILTER', 'FUEL FILTER']:
                stock = 50  # High demand items
            elif 'KIT' in part_name:
                stock = 10  # Kits are less frequent
            else:
                stock = 25  # Standard stock
            
            cur.execute("""
                INSERT INTO inventory (id, tenant_id, part_number, part_name, category,
                                     current_stock, min_stock, supplier, created_at, updated_at)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """, (
                inventory_id, tenant_id, part_number, part_name, category,
                stock, 5, "Yang Motors Parts Division",
                datetime.now(), datetime.now()
            ))
            parts_count += 1
        
        conn.commit()
        print(f"Imported {parts_count} parts")

def main():
    try:
        # Connect to database
        conn = psycopg2.connect(DATABASE_URL)
        conn.autocommit = True
        
        # Get tenant
        tenant_id = get_tenant_id(conn)
        if not tenant_id:
            print("No tenant found in database")
            return
        
        print(f"Using tenant ID: {tenant_id}")
        
        # Replace parts inventory
        replace_parts_inventory(conn, tenant_id)
        
        print("\n" + "="*50)
        print("PARTS DATABASE REPLACEMENT COMPLETE")
        print("="*50)
        print(f"Total parts imported: {len(PARTS_LIST)}")
        print("Categories created:")
        print("- Engine Parts")
        print("- Filters & Fluids") 
        print("- Transmission & Brakes")
        print("- Cutting Components")
        print("- Electrical")
        print("- General Parts")
        print("="*50)
        print("Parts database ready for dropdown search!")
        
        conn.close()
        
    except Exception as e:
        print(f"Error during import: {str(e)}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()