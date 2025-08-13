import React, { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Download, Upload, FileSpreadsheet, AlertCircle, CheckCircle2, Users, Car } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

export default function CustomerVehicleUpload() {
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
  const [uploadMessage, setUploadMessage] = useState("");

  const { toast } = useToast();

  // Export mutation for customer-vehicle data
  const exportMutation = useMutation({
    mutationFn: async () => {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`/api/admin/export-customer-vehicles`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to export customer-vehicle data");
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `customer_vehicles_${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      return { success: true };
    },
    onSuccess: () => {
      toast({
        title: "Export Successful",
        description: "Excel file has been downloaded successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Export Failed",
        description: error.message || "Failed to export data",
        variant: "destructive",
      });
    },
  });

  // Import mutation for customer-vehicle data
  const importMutation = useMutation({
    mutationFn: async (file: File) => {
      const token = localStorage.getItem("authToken");
      const formData = new FormData();
      formData.append('file', file);
      
      setUploadStatus("uploading");
      setUploadProgress(0);
      
      const response = await fetch(`/api/admin/import-customer-vehicles`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to import data");
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      setUploadStatus("success");
      setUploadProgress(100);
      setUploadMessage(`Successfully imported ${data.customersCreated} customers and ${data.vehiclesCreated} vehicles`);
      
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ["/api/customers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/vehicles"] });
      
      toast({
        title: "Import Successful",
        description: `${data.customersCreated} customers and ${data.vehiclesCreated} vehicles imported successfully`,
      });
      
      // Reset form
      setTimeout(() => {
        setUploadFile(null);
        setUploadStatus("idle");
        setUploadProgress(0);
        setUploadMessage("");
      }, 3000);
    },
    onError: (error: any) => {
      setUploadStatus("error");
      setUploadMessage(error.message || "Failed to import data");
      toast({
        title: "Import Failed",
        description: error.message || "Failed to import data",
        variant: "destructive",
      });
    },
  });

  const handleExport = () => {
    exportMutation.mutate();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validTypes = [
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
        "application/vnd.ms-excel", // .xls
        "text/csv" // .csv
      ];
      
      if (!validTypes.includes(file.type) && !file.name.match(/\.(xlsx|xls|csv)$/i)) {
        toast({
          title: "Invalid File Type",
          description: "Please select an Excel file (.xlsx, .xls) or CSV file (.csv)",
          variant: "destructive",
        });
        return;
      }
      setUploadFile(file);
      setUploadStatus("idle");
      setUploadMessage("");
    }
  };

  const handleImport = () => {
    if (!uploadFile) {
      toast({
        title: "Error",
        description: "Please select a file to upload",
        variant: "destructive",
      });
      return;
    }
    
    importMutation.mutate(uploadFile);
  };

  const downloadTemplate = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`/api/admin/customer-vehicles-template`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error("Failed to download template");
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `customer_vehicles_template.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Template Downloaded",
        description: "Excel template has been downloaded successfully",
      });
    } catch (error) {
      toast({
        title: "Download Failed",
        description: "Failed to download template",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Customer & Vehicle Data Upload</h2>
        <p className="text-slate-600 mt-1">Upload customer and vehicle data using Excel format</p>
      </div>

      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          This feature allows you to upload customer and vehicle data in a single Excel file. 
          The file should contain: Customer Name, Phone Number, Address, Vehicle Model, Chassis Number, and Purchase Date.
        </AlertDescription>
      </Alert>

      {/* Export Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Export Current Data
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-slate-600">
            Download all existing customer and vehicle data in Excel format. This file can be used as a template for uploading new data.
          </p>
          
          <div className="flex gap-2">
            <Button 
              onClick={handleExport}
              disabled={exportMutation.isPending}
              className="flex items-center gap-2"
              data-testid="button-export-data"
            >
              <Download className="h-4 w-4" />
              {exportMutation.isPending ? "Exporting..." : "Export Data"}
            </Button>
            
            <Button 
              variant="outline"
              onClick={downloadTemplate}
              className="flex items-center gap-2"
              data-testid="button-download-template"
            >
              <FileSpreadsheet className="h-4 w-4" />
              Download Template
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Import Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload Customer & Vehicle Data
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-slate-600">
            Upload an Excel file containing customer and vehicle data. The system will automatically create customers and link their vehicles.
          </p>
          
          <div>
            <Label htmlFor="excel-file">Select Excel File (.xlsx, .xls, .csv)</Label>
            <Input
              id="excel-file"
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileChange}
              disabled={uploadStatus === "uploading"}
              data-testid="input-file-upload"
            />
          </div>
          
          {uploadFile && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm text-green-700">
                <strong>Selected file:</strong> {uploadFile.name} ({(uploadFile.size / 1024).toFixed(2)} KB)
              </p>
            </div>
          )}
          
          {uploadStatus === "uploading" && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Uploading...</span>
                <span>{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} className="w-full" />
            </div>
          )}
          
          {uploadStatus === "success" && (
            <Alert>
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription className="text-green-700">
                {uploadMessage}
              </AlertDescription>
            </Alert>
          )}
          
          {uploadStatus === "error" && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {uploadMessage}
              </AlertDescription>
            </Alert>
          )}
          
          <Button 
            onClick={handleImport}
            disabled={!uploadFile || uploadStatus === "uploading"}
            className="flex items-center gap-2"
            data-testid="button-import-data"
          >
            <Upload className="h-4 w-4" />
            {uploadStatus === "uploading" ? "Importing..." : "Import Data"}
          </Button>
        </CardContent>
      </Card>

      {/* Required Fields Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            <Car className="h-5 w-5" />
            Required Data Format
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <h4 className="font-medium">Excel file should contain these columns:</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h5 className="font-medium text-blue-700">Customer Information:</h5>
                <ul className="list-disc list-inside space-y-1 text-sm text-slate-600">
                  <li><strong>Customer Name</strong> - Full name of the customer</li>
                  <li><strong>Phone Number</strong> - Primary contact number</li>
                  <li><strong>Address</strong> - Customer's address</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h5 className="font-medium text-green-700">Vehicle Information:</h5>
                <ul className="list-disc list-inside space-y-1 text-sm text-slate-600">
                  <li><strong>Vehicle Model</strong> - Model of the vehicle/equipment</li>
                  <li><strong>Chassis Number</strong> - Unique chassis number</li>
                  <li><strong>Purchase Date</strong> - Date of purchase (DD/MM/YYYY)</li>
                </ul>
              </div>
            </div>
          </div>
          
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h4 className="font-medium text-yellow-800 mb-2">Important Notes:</h4>
            <ul className="list-disc list-inside space-y-1 text-sm text-yellow-700">
              <li>Customer Name, Phone Number, and Chassis Number are required fields</li>
              <li>Purchase Date should be in DD/MM/YYYY format (e.g., 15/06/2023)</li>
              <li>If a customer already exists (same phone number), their vehicle will be added</li>
              <li>Chassis numbers must be unique - duplicates will be skipped</li>
              <li>Email field is optional and can be left blank</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}