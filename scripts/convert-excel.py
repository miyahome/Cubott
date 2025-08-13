#!/usr/bin/env python3
"""
Excel to CSV converter for warranty data import
"""
import pandas as pd
import sys
import os

def convert_excel_to_csv(excel_path, output_path=None):
    """Convert Excel file to CSV format"""
    try:
        # Read the Excel file
        print(f"Reading Excel file: {excel_path}")
        
        # Try to read the file (handle different formats)
        try:
            df = pd.read_excel(excel_path, engine='openpyxl')
        except:
            try:
                df = pd.read_excel(excel_path, engine='xlrd')
            except:
                print("Error: Could not read Excel file with available engines")
                return False
        
        print(f"Successfully read {len(df)} rows and {len(df.columns)} columns")
        
        # Display column information
        print("\nColumn Information:")
        print("=" * 50)
        for i, col in enumerate(df.columns):
            print(f"{i+1:2d}. {col}")
        
        # Display first few rows
        print(f"\nFirst 5 rows:")
        print("=" * 50)
        print(df.head().to_string())
        
        # Display data types
        print(f"\nData Types:")
        print("=" * 50)
        print(df.dtypes)
        
        # Save as CSV if output path provided
        if output_path:
            df.to_csv(output_path, index=False)
            print(f"\nCSV saved to: {output_path}")
        
        return True
        
    except Exception as e:
        print(f"Error processing Excel file: {str(e)}")
        return False

if __name__ == "__main__":
    excel_file = "attached_assets/Copy of Yang_TOTAL_WARRANTY_LIST_June_2024_4th_week (1)_1753887524398.xlsx"
    csv_file = "attached_assets/warranty_data.csv"
    
    if os.path.exists(excel_file):
        convert_excel_to_csv(excel_file, csv_file)
    else:
        print(f"Excel file not found: {excel_file}")