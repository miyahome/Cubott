import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Camera, MapPin, Upload, Images, Video } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { PartsSelector } from "./parts-selector";

const newRequestSchema = z.object({
  customerName: z.string().min(1, "Customer name is required"),
  customerPhone: z.string().min(10, "Valid phone number is required"),
  alternatePhone: z.string().optional(),
  customerEmail: z.string().email().optional().or(z.literal("")),
  chassisNumber: z.string().length(13, "Chassis number must be exactly 13 characters"),
  vehicleModel: z.string().optional(),
  yearOfPurchase: z.number().min(2000).max(2024).optional(),
  type: z.enum(["oil_change", "breakdown", "warranty_claim", "other"]),
  priority: z.enum(["normal", "high", "urgent"]).default("normal"),
  currentLocation: z.string().min(1, "Current location is required"),
  description: z.string().min(10, "Description is required (min 10 characters)"),
});

interface SelectedPart {
  partId: string;
  partNumber: string;
  partName: string;
  quantity: number;
}

type NewRequestFormData = z.infer<typeof newRequestSchema>;

interface NewRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function NewRequestModal({ isOpen, onClose }: NewRequestModalProps) {
  const [chassisPhoto, setChassisPhoto] = useState<File | null>(null);
  const [issuePhotos, setIssuePhotos] = useState<File[]>([]);
  const [issueVideos, setIssueVideos] = useState<File[]>([]);
  const [selectedParts, setSelectedParts] = useState<SelectedPart[]>([]);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<NewRequestFormData>({
    resolver: zodResolver(newRequestSchema),
    defaultValues: {
      customerName: "",
      customerPhone: "",
      alternatePhone: "",
      customerEmail: "",
      chassisNumber: "",
      vehicleModel: "",
      type: "other",
      priority: "normal",
      currentLocation: "",
      description: "",
    },
  });

  const createRequestMutation = useMutation({
    mutationFn: async (data: NewRequestFormData) => {
      // First create customer
      const customerResponse = await apiRequest("POST", "/api/customers", {
        name: data.customerName,
        phone: data.customerPhone,
        alternatePhone: data.alternatePhone,
        email: data.customerEmail,
      });
      const customer = await customerResponse.json();

      // Then create vehicle
      const vehicleResponse = await apiRequest("POST", "/api/vehicles", {
        customerId: customer.id,
        chassisNumber: data.chassisNumber,
        model: data.vehicleModel,
        yearOfPurchase: data.yearOfPurchase,
      });
      const vehicle = await vehicleResponse.json();

      // Finally create service request
      const requestResponse = await apiRequest("POST", "/api/service-requests", {
        customerId: customer.id,
        vehicleId: vehicle.id,
        type: data.type,
        priority: data.priority,
        description: data.description,
        currentLocation: data.currentLocation,
      });
      return requestResponse.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/service-requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: "Success",
        description: "Service request created successfully",
      });
      form.reset();
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create service request",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: NewRequestFormData) => {
    createRequestMutation.mutate(data);
  };

  const handleGPSLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          form.setValue("currentLocation", `${latitude}, ${longitude}`);
          toast({
            title: "Location captured",
            description: "GPS coordinates added to location field",
          });
        },
        (error) => {
          toast({
            title: "Location error",
            description: "Could not get your location",
            variant: "destructive",
          });
        }
      );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>New Service Request</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Customer Information */}
            <Card>
              <CardContent className="p-6">
                <h4 className="text-lg font-semibold text-slate-900 mb-4">Customer Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="customerName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Customer Name *</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter customer name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="customerPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number *</FormLabel>
                        <FormControl>
                          <Input placeholder="+91 12345 67890" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="alternatePhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Alternate Contact</FormLabel>
                        <FormControl>
                          <Input placeholder="+91 09876 54321" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="customerEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="customer@example.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Vehicle Information */}
            <Card>
              <CardContent className="p-6">
                <h4 className="text-lg font-semibold text-slate-900 mb-4">Vehicle Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <FormField
                      control={form.control}
                      name="chassisNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Chassis Number *</FormLabel>
                          <div className="flex space-x-4">
                            <FormControl>
                              <Input placeholder="Enter 13-digit chassis number (e.g. WDH2404560235)" {...field} />
                            </FormControl>
                            <Button type="button" variant="secondary">
                              <Camera className="h-4 w-4 mr-2" />
                              Photo OCR
                            </Button>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="vehicleModel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Vehicle Model</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select Model" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="mahindra-575">Mahindra Tractor 575 DI</SelectItem>
                            <SelectItem value="john-deere-5405">John Deere 5405</SelectItem>
                            <SelectItem value="sonalika-745">Sonalika DI 745 III</SelectItem>
                            <SelectItem value="escorts-45">Escorts Farmtrac 45</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="yearOfPurchase"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Year of Purchase</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="2023" 
                            min="2000" 
                            max="2024"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Service Request Details */}
            <Card>
              <CardContent className="p-6">
                <h4 className="text-lg font-semibold text-slate-900 mb-4">Service Request Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Request Type *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select Request Type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="oil_change">Oil Change</SelectItem>
                            <SelectItem value="breakdown">Breakdown</SelectItem>
                            <SelectItem value="warranty_claim">Warranty Claim</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="priority"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Priority</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select Priority" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="normal">Normal</SelectItem>
                            <SelectItem value="high">High</SelectItem>
                            <SelectItem value="urgent">Urgent</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="md:col-span-2">
                    <FormField
                      control={form.control}
                      name="currentLocation"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Current Location *</FormLabel>
                          <div className="flex space-x-4">
                            <FormControl>
                              <Input placeholder="Enter current location or address" {...field} />
                            </FormControl>
                            <Button type="button" onClick={handleGPSLocation}>
                              <MapPin className="h-4 w-4 mr-2" />
                              GPS
                            </Button>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Issue Description *</FormLabel>
                          <FormControl>
                            <Textarea 
                              rows={4} 
                              placeholder="Describe the issue in detail..." 
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Parts Selection */}
            <Card>
              <CardContent className="p-6">
                <h4 className="text-lg font-semibold text-slate-900 mb-4">Required Spare Parts</h4>
                <PartsSelector
                  selectedParts={selectedParts}
                  onPartsChange={setSelectedParts}
                  disabled={createRequestMutation.isPending}
                />
                {selectedParts.length > 0 && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-md">
                    <p className="text-sm text-blue-700">
                      <strong>{selectedParts.length}</strong> part(s) selected. 
                      These will be added to the service request for tracking.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Form Actions */}
            <div className="flex items-center justify-end space-x-4 pt-6 border-t border-slate-200">
              <Button type="button" variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={createRequestMutation.isPending}>
                {createRequestMutation.isPending ? "Creating..." : "Create Service Request"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
