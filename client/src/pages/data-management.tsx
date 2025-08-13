import React, { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Download, Upload, FileSpreadsheet, AlertCircle, CheckCircle2, ShieldAlert } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";

const DATA_TABLES = [
  { value: "customer_vehicle_upload", label: "Customer-Vehicle Upload", description: "Upload customers with their vehicles in a single Excel file" },
  { value: "customers", label: "Customers", description: "Customer information and contact details" },
  { value: "vehicles", label: "Vehicles", description: "Vehicle/equipment registration data" },
  { value: "service_requests", label: "Service Requests", description: "Service request records and history" },
  { value: "inventory", label: "Inventory", description: "Parts and inventory management data" },
  { value: "users", label: "Users", description: "User accounts and roles (excluding passwords)" },
  { value: "technician_logs", label: "Technician Logs", description: "Service activity logs and reports" },
  { value: "employee_evaluations", label: "Employee Evaluations", description: "Performance evaluation records" },
];

export default function DataManagement() {
  const { user } = useAuth();
  const [selectedTable, setSelectedTable] = useState<string>("");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
  const [uploadMessage, setUploadMessage] = useState("");

  const { toast } = useToast();

  // Check if user has admin access
  useEffect(() => {
    if (user && user.role !== 'admin' && user.role !== 'system_admin') {
      toast({
        title: "Access Denied",
        description: "You don't have permission to access this page.",
        variant: "destructive",
      });
      window.location.href = '/dashboard';
    }
  }, [user, toast]);

  // Show access denied message if user doesn't have admin privileges
  if (!user || (user.role !== 'admin' && user.role !== 'system_admin')) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <ShieldAlert className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <CardTitle className="text-red-600">Access Denied</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-slate-600 mb-4">
              This feature is only available to admin users.
            </p>
            <Button onClick={() => window.location.href = '/dashboard'}>
              Return to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Customer-Vehicle Upload mutations
  const customerVehicleExportMutation = useMutation({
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

  const customerVehicleImportMutation = useMutation({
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
        throw new Error(errorData.message || "Failed to import customer-vehicle data");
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
      setUploadMessage(error.message || "Failed to import customer-vehicle data");
      toast({
        title: "Import Failed",
        description: error.message || "Failed to import customer-vehicle data",
        variant: "destructive",
      });
    },
  });

  // Export mutation
  const exportMutation = useMutation({
    mutationFn: async (tableName: string) => {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`/api/admin/export/${tableName}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to export data");
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${tableName}_export_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      return { success: true };
    },
    onSuccess: () => {
      toast({
        title: "Export Successful",
        description: "CSV file has been downloaded successfully",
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

  // Import mutation
  const importMutation = useMutation({
    mutationFn: async ({ tableName, file }: { tableName: string; file: File }) => {
      const token = localStorage.getItem("authToken");
      const formData = new FormData();
      formData.append('file', file);
      
      setUploadStatus("uploading");
      setUploadProgress(0);
      
      const response = await fetch(`/api/admin/import/${tableName}`, {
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
      setUploadMessage(`Successfully imported ${data.recordsImported} records`);
      
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ["/api/customers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/service-requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      
      toast({
        title: "Import Successful",
        description: `${data.recordsImported} records imported successfully`,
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
    if (!selectedTable) {
      toast({
        title: "Error",
        description: "Please select a table to export",
        variant: "destructive",
      });
      return;
    }
    
    if (selectedTable === "customer_vehicle_upload") {
      customerVehicleExportMutation.mutate();
    } else {
      exportMutation.mutate(selectedTable);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file type based on selected table
      if (selectedTable === "customer_vehicle_upload") {
        // Customer-vehicle upload accepts Excel files
        const isExcel = file.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" || 
                       file.name.endsWith('.xlsx');
        if (!isExcel) {
          toast({
            title: "Invalid File Type",
            description: "Please select an Excel file (.xlsx) for customer-vehicle upload",
            variant: "destructive",
          });
          return;
        }
      } else {
        // Other tables use CSV files
        if (file.type !== "text/csv" && !file.name.endsWith('.csv')) {
          toast({
            title: "Invalid File Type",
            description: "Please select a CSV file",
            variant: "destructive",
          });
          return;
        }
      }
      setUploadFile(file);
      setUploadStatus("idle");
      setUploadMessage("");
    }
  };

  const handleImport = () => {
    if (!selectedTable || !uploadFile) {
      const fileType = selectedTable === "customer_vehicle_upload" ? "Excel file" : "CSV file";
      toast({
        title: "Error",
        description: `Please select a table and upload a ${fileType}`,
        variant: "destructive",
      });
      return;
    }
    
    if (selectedTable === "customer_vehicle_upload") {
      customerVehicleImportMutation.mutate(uploadFile);
    } else {
      importMutation.mutate({ tableName: selectedTable, file: uploadFile });
    }
  };

  const downloadTemplate = async () => {
    if (!selectedTable) {
      toast({
        title: "Error",
        description: "Please select a table to download template",
        variant: "destructive",
      });
      return;
    }

    try {
      const token = localStorage.getItem("authToken");
      
      if (selectedTable === "customer_vehicle_upload") {
        // Download customer-vehicle Excel template
        const response = await fetch(`/api/admin/template-customer-vehicles`, {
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
        a.download = `customer_vehicle_template.xlsx`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        toast({
          title: "Template Downloaded",
          description: "Excel template has been downloaded successfully",
        });
      } else {
        // Download CSV template for other tables
        const response = await fetch(`/api/admin/template/${selectedTable}`, {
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
        a.download = `${selectedTable}_template.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        toast({
          title: "Template Downloaded",
          description: "CSV template has been downloaded successfully",
        });
      }
    } catch (error) {
      toast({
        title: "Download Failed",
        description: "Failed to download template",
        variant: "destructive",
      });
    }
  };

  const selectedTableInfo = DATA_TABLES.find(t => t.value === selectedTable);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Data Management</h2>
        <p className="text-slate-600 mt-1">Export and import data using CSV format</p>
      </div>

      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          This feature is only available to admin users. Always backup your data before importing.
          Import operations will add new records and update existing ones based on matching criteria.
        </AlertDescription>
      </Alert>

      {/* Table Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5" />
            Select Data Table
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="table-select">Choose the data table you want to work with</Label>
            <Select value={selectedTable} onValueChange={setSelectedTable}>
              <SelectTrigger>
                <SelectValue placeholder="Select a data table..." />
              </SelectTrigger>
              <SelectContent>
                {DATA_TABLES.map((table) => (
                  <SelectItem key={table.value} value={table.value}>
                    <div>
                      <div className="font-medium">{table.label}</div>
                      <div className="text-sm text-slate-500">{table.description}</div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          {selectedTableInfo && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-700">
                <strong>{selectedTableInfo.label}:</strong> {selectedTableInfo.description}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Export Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Export Data
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-slate-600">
            {selectedTable === "customer_vehicle_upload" 
              ? "Download existing customer and vehicle data in Excel format. This file can be used as a template for importing new data."
              : "Download existing data in CSV format. This file can be used as a template for importing new data."
            }
          </p>
          
          <div className="flex gap-2">
            <Button 
              onClick={handleExport}
              disabled={!selectedTable || exportMutation.isPending}
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              {exportMutation.isPending ? "Exporting..." : "Export Data"}
            </Button>
            
            <Button 
              variant="outline"
              onClick={downloadTemplate}
              disabled={!selectedTable}
              className="flex items-center gap-2"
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
            Import Data
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-slate-600">
            {selectedTable === "customer_vehicle_upload" 
              ? "Upload an Excel file (.xlsx) to import customers and their vehicles. The file should contain: Customer Name, Phone, Address, Vehicle Model, Chassis Number, Purchase Date."
              : "Upload a CSV file to import data. Make sure the file follows the exact format from the exported template."
            }
          </p>
          
          <div>
            <Label htmlFor="data-file">
              {selectedTable === "customer_vehicle_upload" ? "Select Excel File" : "Select CSV File"}
            </Label>
            <Input
              id="data-file"
              type="file"
              accept={selectedTable === "customer_vehicle_upload" ? ".xlsx" : ".csv"}
              onChange={handleFileChange}
              disabled={uploadStatus === "uploading"}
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
            disabled={!selectedTable || !uploadFile || uploadStatus === "uploading"}
            className="flex items-center gap-2"
          >
            <Upload className="h-4 w-4" />
            {uploadStatus === "uploading" ? "Importing..." : "Import Data"}
          </Button>
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>Import Instructions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <h4 className="font-medium">How to import data:</h4>
            <ol className="list-decimal list-inside space-y-1 text-sm text-slate-600">
              <li>Select a data table from the dropdown above</li>
              <li>Download the template or export existing data to see the required format</li>
              <li>Prepare your CSV file with the exact column headers and format</li>
              <li>Upload your CSV file using the file input</li>
              <li>Click "Import Data" to start the import process</li>
            </ol>
          </div>
          
          <div className="space-y-2">
            <h4 className="font-medium">Important Notes:</h4>
            <ul className="list-disc list-inside space-y-1 text-sm text-slate-600">
              <li>CSV files must use comma separation and proper escaping</li>
              <li>Date fields should be in ISO format (YYYY-MM-DD)</li>
              <li>Required fields must not be empty</li>
              <li>Existing records will be updated if they match by ID or unique fields</li>
              <li>Invalid rows will be skipped with error details provided</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}