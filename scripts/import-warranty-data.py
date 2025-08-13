#!/usr/bin/env python3
"""
Import warranty data from Excel/CSV into AgriFlow database
Maps warranty data to our schema: customers, vehicles, service_requests, service_parts_usage
"""
import pandas as pd
import psycopg2
import uuid
from datetime import datetime, timedelta
import os
import sys

# Database connection
DATABASE_URL = os.environ.get('DATABASE_URL')
if not DATABASE_URL:
    print("Error: DATABASE_URL environment variable not set")
    sys.exit(1)

def clean_data(df):
    """Clean and prepare warranty data for import"""
    print("Cleaning warranty data...")
    
    # Clean column names (remove extra spaces)
    df.columns = df.columns.str.strip()
    
    # Remove completely empty rows
    df = df.dropna(how='all')
    
    # Handle NaN values
    df['DATE'] = pd.to_datetime(df['DATE'], errors='coerce')
    df['CUSTOMER Name'] = df['CUSTOMER Name'].fillna('Unknown Customer')
    df['CHASSIS NO'] = df['CHASSIS NO'].fillna('')
    df['ENGINE NUMBER'] = df['ENGINE NUMBER'].fillna('')
    df['Service Req #'] = df['Service Req #'].fillna('')
    df['PART CODE'] = df['PART CODE'].fillna('')
    df['PART NAME'] = df['PART NAME'].fillna('')
    df['QTY'] = pd.to_numeric(df['QTY'], errors='coerce').fillna(1)
    df['Vehicle HOURS'] = pd.to_numeric(df['Vehicle HOURS'], errors='coerce').fillna(0)
    
    # Create unique identifiers for grouping
    df['customer_key'] = df['CUSTOMER Name'].str.upper().str.strip()
    df['vehicle_key'] = df['CHASSIS NO'].str.upper().str.strip()
    df['service_key'] = df['Service Req #'].str.strip()
    
    print(f"Cleaned data: {len(df)} rows")
    return df

def get_tenant_id(conn):
    """Get or create default tenant"""
    with conn.cursor() as cur:
        cur.execute("SELECT id FROM tenants LIMIT 1")
        result = cur.fetchone()
        if result:
            return result[0]
        else:
            # Create default tenant if none exists
            tenant_id = str(uuid.uuid4())
            cur.execute("""
                INSERT INTO tenants (id, name, domain, contact_email, is_active)
                VALUES (%s, %s, %s, %s, %s)
            """, (tenant_id, "Yang Motors", "yang-motors.com", "admin@yang-motors.com", True))
            conn.commit()
            return tenant_id

def clear_existing_data(conn, tenant_id):
    """Clear existing data for fresh import"""
    print("Clearing existing data...")
    with conn.cursor() as cur:
        # Check if tables exist and clear in dependency order
        tables_to_clear = [
            'service_parts_usage', 'warehouse_operations', 'job_cards',
            'technician_logs', 'media', 'service_requests', 
            'vehicles', 'customers', 'inventory'
        ]
        
        for table in tables_to_clear:
            try:
                cur.execute(f"DELETE FROM {table} WHERE tenant_id = %s", (tenant_id,))
                print(f"Cleared {table}")
            except Exception as e:
                print(f"Table {table} doesn't exist or error clearing: {e}")
                continue
        
        conn.commit()
    print("Existing data cleared")

def import_customers(conn, tenant_id, df):
    """Import unique customers"""
    print("Importing customers...")
    
    customers = df.groupby('customer_key')['CUSTOMER Name'].first().reset_index()
    customer_map = {}
    
    with conn.cursor() as cur:
        for _, row in customers.iterrows():
            if row['customer_key'] and row['customer_key'] != 'UNKNOWN CUSTOMER':
                customer_id = str(uuid.uuid4())
                customer_map[row['customer_key']] = customer_id
                
                cur.execute("""
                    INSERT INTO customers (id, tenant_id, name, phone, email, address, created_at, updated_at)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                """, (
                    customer_id, tenant_id, row['CUSTOMER Name'], 
                    "+91-9876543210", f"{row['CUSTOMER Name'].lower().replace(' ', '.')}@email.com",
                    "Customer Address", datetime.now(), datetime.now()
                ))
        conn.commit()
    
    print(f"Imported {len(customer_map)} customers")
    return customer_map

def import_vehicles(conn, tenant_id, df, customer_map):
    """Import unique vehicles"""
    print("Importing vehicles...")
    
    # Group by chassis number and get vehicle info
    vehicles = df.groupby('vehicle_key').agg({
        'CHASSIS NO': 'first',
        'ENGINE NUMBER': 'first',
        'customer_key': 'first',
        'DATE': 'first'
    }).reset_index()
    
    vehicle_map = {}
    
    with conn.cursor() as cur:
        for _, row in vehicles.iterrows():
            if row['vehicle_key'] and row['vehicle_key'] != '':
                vehicle_id = str(uuid.uuid4())
                vehicle_map[row['vehicle_key']] = vehicle_id
                
                customer_id = customer_map.get(row['customer_key'])
                if not customer_id:
                    continue
                
                # Estimate purchase date (1 year before first service)
                purchase_date = row['DATE'] - timedelta(days=365) if pd.notna(row['DATE']) else datetime.now() - timedelta(days=365)
                warranty_end = purchase_date + timedelta(days=730)  # 2 years warranty
                
                cur.execute("""
                    INSERT INTO vehicles (id, tenant_id, customer_id, chassis_number, model, 
                                        year_of_purchase, purchase_date, warranty_end_date, 
                                        warranty_months, created_at, updated_at)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                """, (
                    vehicle_id, tenant_id, customer_id, row['CHASSIS NO'],
                    f"Yang Tractor ({row['ENGINE NUMBER']})", 
                    purchase_date.year, purchase_date.date(), warranty_end,
                    24, datetime.now(), datetime.now()
                ))
        conn.commit()
    
    print(f"Imported {len(vehicle_map)} vehicles")
    return vehicle_map

def import_inventory(conn, tenant_id, df):
    """Import inventory items from parts data"""
    print("Importing inventory...")
    
    # Get unique parts
    parts = df.groupby('PART CODE').agg({
        'PART NAME': 'first',
        'QTY': 'sum'
    }).reset_index()
    
    parts_map = {}
    
    with conn.cursor() as cur:
        for _, row in parts.iterrows():
            if row['PART CODE'] and row['PART CODE'] != '':
                inventory_id = str(uuid.uuid4())
                parts_map[row['PART CODE']] = inventory_id
                
                cur.execute("""
                    INSERT INTO inventory (id, tenant_id, part_number, part_name, category,
                                         current_stock, min_stock, supplier, created_at, updated_at)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                """, (
                    inventory_id, tenant_id, row['PART CODE'], row['PART NAME'],
                    "Warranty Parts", int(row['QTY']) + 10, 5, "Yang Motors Warehouse",
                    datetime.now(), datetime.now()
                ))
        conn.commit()
    
    print(f"Imported {len(parts_map)} inventory items")
    return parts_map

def import_service_requests(conn, tenant_id, df, customer_map, vehicle_map):
    """Import service requests"""
    print("Importing service requests...")
    
    # Group by service request or date+customer for unique services
    services = df.groupby(['customer_key', 'vehicle_key', 'DATE']).agg({
        'Service Req #': 'first',
        'Vehicle HOURS': 'first',
        'CUSTOMER Name': 'first',
        'CHASSIS NO': 'first'
    }).reset_index()
    
    service_map = {}
    
    with conn.cursor() as cur:
        for idx, row in services.iterrows():
            if row['customer_key'] and row['vehicle_key']:
                service_id = str(uuid.uuid4())
                service_key = f"{row['customer_key']}_{row['vehicle_key']}_{row['DATE']}"
                service_map[service_key] = service_id
                
                customer_id = customer_map.get(row['customer_key'])
                vehicle_id = vehicle_map.get(row['vehicle_key'])
                
                if not customer_id or not vehicle_id:
                    continue
                
                ticket_number = row['Service Req #'] if row['Service Req #'] else f"WR-{idx+1:04d}"
                
                cur.execute("""
                    INSERT INTO service_requests (id, tenant_id, ticket_number, customer_id, vehicle_id,
                                                type, status, priority, description, customer_name,
                                                chassis_number, warranty_status, kms_driven, current_location,
                                                created_at, updated_at, completed_at)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                """, (
                    service_id, tenant_id, ticket_number, customer_id, vehicle_id,
                    'warranty_claim', 'completed', 'high', "Warranty parts replacement service",
                    row['CUSTOMER Name'], row['CHASSIS NO'], 'under_warranty',
                    int(row['Vehicle HOURS']) if pd.notna(row['Vehicle HOURS']) else 0,
                    "Customer Location",  # current_location required field
                    row['DATE'] if pd.notna(row['DATE']) else datetime.now(),
                    row['DATE'] if pd.notna(row['DATE']) else datetime.now(),
                    row['DATE'] if pd.notna(row['DATE']) else datetime.now()
                ))
        conn.commit()
    
    print(f"Imported {len(service_map)} service requests")
    return service_map

def import_parts_usage(conn, tenant_id, df, service_map, parts_map):
    """Import parts usage data"""
    print("Importing parts usage...")
    
    # Check if service_parts_usage table exists
    with conn.cursor() as cur:
        try:
            cur.execute("SELECT 1 FROM service_parts_usage LIMIT 1")
            print("service_parts_usage table exists")
        except:
            print("service_parts_usage table doesn't exist - skipping parts usage import")
            return
    
    # Get technician user (create if needed)
    with conn.cursor() as cur:
        cur.execute("SELECT id FROM users WHERE tenant_id = %s AND role = 'technician' LIMIT 1", (tenant_id,))
        result = cur.fetchone()
        if result:
            technician_id = result[0]
        else:
            technician_id = str(uuid.uuid4())
            cur.execute("""
                INSERT INTO users (id, tenant_id, username, email, password, role, full_name, 
                                 phone, is_active, created_at, updated_at)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """, (
                technician_id, tenant_id, "technician1", "tech@yang-motors.com",
                "$2b$10$hash", "technician", "Yang Technician", "+91-9876543210",
                True, datetime.now(), datetime.now()
            ))
            conn.commit()
    
    parts_count = 0
    with conn.cursor() as cur:
        for _, row in df.iterrows():
            if row['PART CODE'] and row['customer_key'] and row['vehicle_key']:
                service_key = f"{row['customer_key']}_{row['vehicle_key']}_{row['DATE']}"
                service_id = service_map.get(service_key)
                
                if service_id and row['PART CODE'] in parts_map:
                    usage_id = str(uuid.uuid4())
                    
                    # Determine status based on data
                    if row['IF DEALER GIVEN , EXCHANGE AND PENDING'] == 'COMPLETED':
                        status = 'collected_by_customer'
                    elif 'WAREHOUSE' in str(row['OLD PARTS LOCATION']):
                        status = 'issued_from_warehouse'
                    else:
                        status = 'approved_by_manufacturer'
                    
                    try:
                        cur.execute("""
                            INSERT INTO service_parts_usage (id, tenant_id, service_request_id,
                                                            part_number, part_name, quantity, unit_price,
                                                            total_cost, status, used_by, created_at, updated_at,
                                                            manufacturer_approved_at, warehouse_issued_at)
                            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                        """, (
                            usage_id, tenant_id, service_id, row['PART CODE'], row['PART NAME'],
                            int(row['QTY']), 1500.0, int(row['QTY']) * 1500.0, status,
                            technician_id, row['DATE'] if pd.notna(row['DATE']) else datetime.now(),
                            row['DATE'] if pd.notna(row['DATE']) else datetime.now(),
                            row['DATE'] if pd.notna(row['DATE']) else datetime.now(),
                            row['DATE'] if pd.notna(row['DATE']) else datetime.now()
                        ))
                        parts_count += 1
                    except Exception as e:
                        print(f"Error inserting part usage: {e}")
                        continue
        conn.commit()
    
    print(f"Imported {parts_count} parts usage records")

def main():
    try:
        # Read CSV data
        df = pd.read_csv('attached_assets/warranty_data.csv')
        print(f"Loaded {len(df)} rows from warranty data")
        
        # Clean data
        df = clean_data(df)
        
        # Connect to database
        conn = psycopg2.connect(DATABASE_URL)
        conn.autocommit = True
        
        # Get tenant
        tenant_id = get_tenant_id(conn)
        print(f"Using tenant ID: {tenant_id}")
        
        # Clear existing data
        clear_existing_data(conn, tenant_id)
        
        # Import data in order
        customer_map = import_customers(conn, tenant_id, df)
        vehicle_map = import_vehicles(conn, tenant_id, df, customer_map)
        parts_map = import_inventory(conn, tenant_id, df)
        service_map = import_service_requests(conn, tenant_id, df, customer_map, vehicle_map)
        import_parts_usage(conn, tenant_id, df, service_map, parts_map)
        
        print("\n" + "="*50)
        print("IMPORT SUMMARY")
        print("="*50)
        print(f"Customers imported: {len(customer_map)}")
        print(f"Vehicles imported: {len(vehicle_map)}")
        print(f"Inventory items: {len(parts_map)}")
        print(f"Service requests: {len(service_map)}")
        print(f"Total warranty records: {len(df)}")
        print("="*50)
        print("Import completed successfully!")
        
        conn.close()
        
    except Exception as e:
        print(f"Error during import: {str(e)}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()