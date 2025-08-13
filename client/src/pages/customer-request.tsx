import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2, CheckCircle, Upload, Camera } from "lucide-react";

const serviceRequestSchema = z.object({
  type: z.enum(["service", "breakdown"]),
  customerName: z.string().min(2, "Name must be at least 2 characters"),
  chassisNumber: z.string().regex(/^WDH\d{10}$/, "Chassis number must be WDH followed by 10 digits"),
  currentLocation: z.string().min(5, "Please provide a detailed location"),
  customerPhone: z.string().min(1, "Primary phone number is required"),
  alternatePhone: z.string().regex(/^\d{10}$/, "Alternate phone number must be exactly 10 digits"),
  kmsDriven: z.number().min(0, "Meter reading must be a positive number"),
  description: z.string().min(10, "Please describe the issue in detail")
});

type ServiceRequestForm = z.infer<typeof serviceRequestSchema>;

const SERVICE_TYPES = {
  service: "Service/Oil Change",
  breakdown: "Vehicle Breakdown"
};

// Domain to tenant mapping configuration
const DOMAIN_TENANT_MAPPING: Record<string, {
  tenantId: string;
  dealerName: string;
  theme: 'blue' | 'green';
}> = {
  'prakash.agriflow.com': {
    tenantId: '0b916110-49e4-4102-a839-b86f4911cc3b',
    dealerName: 'Prakash Chelluri Dealer',
    theme: 'blue'
  },
  'adwitha.agriflow.com': {
    tenantId: '7f90e3a2-c7b7-4113-9ac9-d3a4d4d49f5c', 
    dealerName: 'Adwitha',
    theme: 'green'
  },
  'localhost': {
    tenantId: '7f90e3a2-c7b7-4113-9ac9-d3a4d4d49f5c',
    dealerName: 'Adwitha Agros',
    theme: 'green'
  },
  'localhost:5000': {
    tenantId: '7f90e3a2-c7b7-4113-9ac9-d3a4d4d49f5c',
    dealerName: 'Adwitha Agros', 
    theme: 'green'
  }
};

// Get tenant configuration from current domain
const getTenantFromDomain = () => {
  const hostname = window.location.hostname;
  const hostWithPort = window.location.host;
  
  // Try exact match first (with port for localhost)
  if (DOMAIN_TENANT_MAPPING[hostWithPort]) {
    return DOMAIN_TENANT_MAPPING[hostWithPort];
  }
  
  // Try hostname only
  if (DOMAIN_TENANT_MAPPING[hostname]) {
    return DOMAIN_TENANT_MAPPING[hostname];
  }
  
  // Default fallback to Adwitha production tenant
  return {
    tenantId: '7f90e3a2-c7b7-4113-9ac9-d3a4d4d49f5c',
    dealerName: 'Adwitha Agros',
    theme: 'green'
  };
};

export default function CustomerRequest() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [ticketNumber, setTicketNumber] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [chassisPhoto, setChassisPhoto] = useState<File | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [chassisValidationMessage, setChassisValidationMessage] = useState("");
  const [tenantConfig, setTenantConfig] = useState(getTenantFromDomain());
  const { toast } = useToast();

  // Update tenant config if domain changes (for development)
  useEffect(() => {
    setTenantConfig(getTenantFromDomain());
  }, []);

  const form = useForm<ServiceRequestForm>({
    resolver: zodResolver(serviceRequestSchema),
    defaultValues: {
      type: undefined,
      customerName: "",
      chassisNumber: "WDH",
      currentLocation: "",
      customerPhone: "",
      alternatePhone: "",
      kmsDriven: 0,
      description: ""
    }
  });

  const selectedType = form.watch("type");
  const chassisNumber = form.watch("chassisNumber");

  // Auto-lookup customer details when chassis number is entered
  const lookupCustomer = async (chassis: string) => {
    if (chassis.length === 13 && chassis.startsWith("WDH")) {
      setIsLookingUp(true);
      setChassisValidationMessage("");
      
      try {
        const response = await fetch(`/api/lookup-customer/${tenantConfig.tenantId}/${chassis}`);
        if (response.ok) {
          const data = await response.json();
          if (data.customerName) {
            // Populate all customer details from database
            form.setValue("customerName", data.customerName);
            if (data.customerPhone) {
              form.setValue("customerPhone", data.customerPhone);
            }
            if (data.customerAlternatePhone) {
              form.setValue("alternatePhone", data.customerAlternatePhone);
            }
            // Don't auto-fill current location - customer should specify where vehicle is now
            
            setChassisValidationMessage("✓ Valid chassis number - Customer details loaded");
            toast({
              title: "Customer Found",
              description: `Customer details loaded for: ${data.customerName}`,
            });
          } else {
            // Chassis number not found in database
            setChassisValidationMessage("⚠ Invalid chassis number - Not registered with us");
            // Clear customer fields but keep current location for user to fill
            form.setValue("customerName", "");
            form.setValue("customerPhone", "");
            form.setValue("alternatePhone", "");
            
            toast({
              title: "Chassis Not Found",
              description: "This chassis number is not registered in our system",
              variant: "destructive"
            });
          }
        } else {
          setChassisValidationMessage("⚠ Invalid chassis number - Not registered with us");
          toast({
            title: "Validation Error",
            description: "Unable to validate chassis number",
            variant: "destructive"
          });
        }
      } catch (error) {
        console.error("Customer lookup failed:", error);
        setChassisValidationMessage("⚠ Error validating chassis number");
        toast({
          title: "Lookup Error",
          description: "Failed to validate chassis number",
          variant: "destructive"
        });
      } finally {
        setIsLookingUp(false);
      }
    } else if (chassis.length >= 3) {
      setChassisValidationMessage("⚠ Invalid format - Must be WDH followed by 10 digits");
    } else {
      setChassisValidationMessage("");
    }
  };

  // Handle chassis number input to maintain WDH prefix
  const handleChassisNumberChange = (value: string) => {
    // Always ensure WDH prefix
    if (!value.startsWith("WDH")) {
      value = "WDH" + value.replace(/^WDH/, "");
    }
    
    // Limit to 13 characters total (WDH + 10 digits)
    if (value.length > 13) {
      value = value.substring(0, 13);
    }
    
    // Only allow digits after WDH
    const prefix = "WDH";
    const digits = value.substring(3).replace(/\D/g, "");
    const newValue = prefix + digits;
    
    form.setValue("chassisNumber", newValue);
    
    // Trigger customer lookup when complete
    if (newValue.length === 13) {
      lookupCustomer(newValue);
    }
  };

  // Client-side image resizing utility
  const resizeImage = (file: File, maxWidth: number = 1200, maxHeight: number = 1200, quality: number = 0.8): Promise<File> => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        // Calculate new dimensions
        let { width, height } = img;
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
        if (height > maxHeight) {
          width = (width * maxHeight) / height;
          height = maxHeight;
        }

        canvas.width = width;
        canvas.height = height;

        // Draw and compress
        ctx!.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const resizedFile = new File([blob], file.name, {
                type: file.type,
                lastModified: Date.now(),
              });
              resolve(resizedFile);
            } else {
              resolve(file); // Fallback to original
            }
          },
          file.type,
          quality
        );
      };

      img.src = URL.createObjectURL(file);
    });
  };

  // Handle file selection with compression
  const handleFileSelection = async (files: FileList | null, setFileState: (file: File | File[]) => void, isMultiple: boolean = false) => {
    if (!files || files.length === 0) return;

    setIsCompressing(true);
    const fileArray = Array.from(files);
    const processedFiles: File[] = [];

    try {
      for (const file of fileArray) {
        if (file.type.startsWith('image/')) {
          // Compress images on client side
          const originalSize = file.size;
          const compressedFile = await resizeImage(file, 1200, 1200, 0.8);
          const compressionRatio = ((originalSize - compressedFile.size) / originalSize * 100).toFixed(1);
          
          console.log(`Client-side compression: ${file.name} reduced by ${compressionRatio}% (${originalSize} -> ${compressedFile.size} bytes)`);
          processedFiles.push(compressedFile);
        } else {
          // Keep non-image files as-is
          processedFiles.push(file);
        }
      }

      if (isMultiple) {
        setFileState(processedFiles);
      } else {
        setFileState(processedFiles[0]);
      }

      toast({
        title: "Images Compressed",
        description: `${processedFiles.length} file(s) optimized for upload`,
      });
    } catch (error) {
      console.error("File compression failed:", error);
      toast({
        title: "Compression Warning",
        description: "Using original files - compression failed",
        variant: "destructive"
      });
      // Fallback to original files
      if (isMultiple) {
        setFileState(fileArray);
      } else {
        setFileState(fileArray[0]);
      }
    } finally {
      setIsCompressing(false);
    }
  };

  const onSubmit = async (data: ServiceRequestForm) => {
    console.log("Form submitted with data:", data);
    console.log("Form validation errors:", form.formState.errors);
    console.log("Using tenant config:", tenantConfig);
    
    setIsSubmitting(true);
    
    try {
      // Create FormData to handle file uploads
      const formData = new FormData();
      
      // Add form fields
      Object.entries(data).forEach(([key, value]) => {
        formData.append(key, value.toString());
      });
      
      // Add files if they exist
      if (chassisPhoto) {
        console.log("Adding chassis photo:", chassisPhoto.name);
        formData.append('chassisPhoto', chassisPhoto);
      }
      
      selectedFiles.forEach((file, index) => {
        console.log(`Adding problem photo ${index}:`, file.name);
        formData.append(`problemPhoto${index}`, file);
      });
      
      console.log("Submitting FormData to tenant:", tenantConfig.tenantId);
      
      const response = await fetch(`/api/customer-service-request/${tenantConfig.tenantId}`, {
        method: "POST",
        body: formData // Don't set Content-Type header for FormData
      });

      console.log("Response status:", response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error("Server error:", errorText);
        throw new Error(`Failed to submit request: ${response.status}`);
      }

      const result = await response.json();
      console.log("Success result:", result);
      setTicketNumber(result.ticketNumber);
      setIsSubmitted(true);
      
      toast({
        title: "Request Submitted Successfully",
        description: `Your ticket number is ${result.ticketNumber}`,
      });

    } catch (error) {
      console.error("Error submitting request:", error);
      toast({
        title: "Error",
        description: `Failed to submit your request: ${error.message}`,
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
            <CardTitle className="text-2xl text-green-700 dark:text-green-400">Request Submitted!</CardTitle>
            <CardDescription>
              Your service request has been successfully submitted to Adwita Agros.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-400">Your Ticket Number</p>
              <p className="text-xl font-bold text-green-700 dark:text-green-400">{ticketNumber}</p>
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
              <p>• Save this ticket number for future reference</p>
              <p>• Our technician will contact you within 24 hours</p>
              <p>• You will receive updates on your alternate phone number</p>
            </div>
            <Button 
              onClick={() => window.location.reload()} 
              variant="outline" 
              className="w-full"
            >
              Submit Another Request
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Adwita Agros Service Request
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Thank you for contacting Adwita Agros. Please choose from the options below and provide the required details.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Service Request Form</CardTitle>
            <CardDescription>
              Please fill in all the details to help us serve you better
            </CardDescription>
            <div className={`border rounded-lg p-3 mt-4 ${
              tenantConfig.theme === 'blue' 
                ? 'bg-blue-50 border-blue-200' 
                : 'bg-green-50 border-green-200'
            }`}>
              <p className={`text-sm text-center ${
                tenantConfig.theme === 'blue' ? 'text-blue-800' : 'text-green-800'
              }`}>
                ✓ Submitting request to: <span className="font-semibold">{tenantConfig.dealerName}</span>
              </p>
            </div>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Service Type *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Please choose the service type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Object.entries(SERVICE_TYPES).map(([value, label]) => (
                            <SelectItem key={value} value={value}>
                              {label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {selectedType && (
                  <>
                    <FormField
                      control={form.control}
                      name="chassisNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Chassis Number *</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Input 
                                placeholder="WDH1234567890" 
                                value={field.value}
                                onChange={(e) => handleChassisNumberChange(e.target.value)}
                                className="font-mono"
                                maxLength={13}
                              />
                              {isLookingUp && (
                                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                  <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
                                </div>
                              )}
                            </div>
                          </FormControl>
                          <p className="text-sm text-gray-500">Enter 10 digits after WDH (e.g., WDH1234567890)</p>
                          {chassisValidationMessage && (
                            <p className={`text-sm mt-1 ${
                              chassisValidationMessage.includes('✓') 
                                ? 'text-green-600' 
                                : 'text-red-600'
                            }`}>
                              {chassisValidationMessage}
                            </p>
                          )}
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="customerName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Your Full Name *</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Input placeholder="Enter your full name" {...field} />
                              {isLookingUp && (
                                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                  <span className="text-sm text-blue-500">Looking up...</span>
                                </div>
                              )}
                            </div>
                          </FormControl>
                          <p className="text-sm text-gray-500">
                            {chassisNumber.length === 13 ? "Name will auto-populate if chassis number is found" : "Complete chassis number to auto-lookup customer name"}
                          </p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="file"
                          id="chassis-photo"
                          accept="image/*"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              setChassisPhoto(e.target.files[0]);
                            }
                          }}
                          className="hidden"
                        />
                        <Button 
                          type="button" 
                          variant="outline" 
                          size="sm" 
                          className="flex items-center gap-2"
                          onClick={() => document.getElementById('chassis-photo')?.click()}
                        >
                          <Camera className="w-4 h-4" />
                          Photo of Chassis Number
                        </Button>
                        <span className="text-xs text-gray-500">
                          (Optional - if you can't find the chassis number)
                        </span>
                      </div>
                      {chassisPhoto && (
                        <div className="text-sm text-green-600">
                          Photo selected: {chassisPhoto.name}
                        </div>
                      )}
                    </div>

                    <FormField
                      control={form.control}
                      name="kmsDriven"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Meter Reading *</FormLabel>
                          <FormControl>
                            <Input 
                              type="number"
                              placeholder="Current vehicle meter reading" 
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {selectedType && (
                      <FormField
                        control={form.control}
                        name="currentLocation"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Vehicle Current Location *</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Please provide detailed location (village, landmarks, etc.)" 
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}

                    <FormField
                      control={form.control}
                      name="customerPhone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Primary Phone Number *</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Auto-populated from database" 
                              {...field}
                              readOnly
                              className="bg-gray-50 text-gray-700"
                            />
                          </FormControl>
                          <p className="text-sm text-green-600">✓ This number is automatically loaded from our database</p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="alternatePhone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Alternate Contact Number (10 digits) *</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter alternate phone number" 
                              maxLength={10}
                              {...field} 
                            />
                          </FormControl>
                          <p className="text-sm text-blue-600">Please provide an alternate number where we can reach you</p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Describe the Issue *</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Please describe the problem in detail..."
                              className="min-h-24"
                              {...field} 
                            />
                          </FormControl>
                          <div className="space-y-2 mt-2">
                            <div className="flex items-center gap-2">
                              <input
                                type="file"
                                id="file-upload"
                                multiple
                                accept="image/*,video/*"
                                onChange={(e) => handleFileSelection(e.target.files, (files) => setSelectedFiles(files as File[]), true)}
                                className="hidden"
                              />
                              <Button 
                                type="button" 
                                variant="outline" 
                                size="sm" 
                                className="flex items-center gap-2"
                                onClick={() => document.getElementById('file-upload')?.click()}
                              >
                                <Upload className="w-4 h-4" />
                                Add Photo/Video
                              </Button>
                              <span className="text-xs text-gray-500">
                                (Optional - to help explain the issue)
                              </span>
                            </div>
                            {selectedFiles.length > 0 && (
                              <div className="text-sm text-green-600">
                                {selectedFiles.length} file(s) selected and optimized: {selectedFiles.map(f => f.name).join(', ')}
                              </div>
                            )}
                            {isCompressing && (
                              <div className="text-sm text-blue-600 flex items-center gap-2">
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Compressing images...
                              </div>
                            )}
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button 
                      type="submit" 
                      className="w-full bg-green-600 hover:bg-green-700" 
                      disabled={isSubmitting}
                      onClick={(e) => {
                        console.log("Submit button clicked");
                        console.log("Form valid:", form.formState.isValid);
                        console.log("Form errors:", form.formState.errors);
                      }}
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Submitting Request...
                        </>
                      ) : (
                        "Submit Service Request"
                      )}
                    </Button>
                  </>
                )}
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}