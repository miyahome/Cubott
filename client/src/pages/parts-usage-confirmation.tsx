import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Camera, Package, Check, Calendar, ImageIcon, Upload } from 'lucide-react';
import { format } from 'date-fns';
import { ObjectUploader } from '@/components/ObjectUploader';
import { apiRequest, queryClient } from '@/lib/queryClient';

interface AvailablePart {
  id: string;
  servicePartsUsageId: string;
  operationType: string;
  recipientName: string;
  partNumber: string;
  partName: string;
  quantity: number;
  ticketNumber: string;
  customerName: string;
  chassisNumber: string;
  createdAt: string;
}

interface UsageConfirmation {
  id: string;
  servicePartsUsageId: string;
  warehouseOperationId: string;
  confirmedBy: string;
  confirmedByName: string;
  installationPhotoPath: string;
  chassisNumber: string;
  installationNotes: string;
  installationDate: string;
  createdAt: string;
  partNumber: string;
  partName: string;
  quantity: number;
  ticketNumber: string;
  customerName: string;
}

export default function PartsUsageConfirmation() {
  const { toast } = useToast();
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [selectedPart, setSelectedPart] = useState<AvailablePart | null>(null);
  const [confirmationData, setConfirmationData] = useState({
    installationDate: new Date().toISOString().split('T')[0],
    chassisNumber: '',
    installationNotes: '',
    installationPhotoPath: ''
  });

  // Get parts available for confirmation
  const { data: availableParts = [], isLoading: isLoadingAvailable } = useQuery<AvailablePart[]>({
    queryKey: ['/api/parts-confirmation/available'],
  });

  // Get confirmed usage records
  const { data: confirmedUsage = [], isLoading: isLoadingConfirmed } = useQuery<UsageConfirmation[]>({
    queryKey: ['/api/parts-confirmation/confirmed'],
  });

  // Create confirmation mutation
  const createConfirmationMutation = useMutation({
    mutationFn: async (data: any) => {
      const token = localStorage.getItem("authToken");
      const response = await fetch("/api/parts-confirmation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { "Authorization": `Bearer ${token}` })
        },
        body: JSON.stringify(data)
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(`${response.status}: ${error.message}`);
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/parts-confirmation/available'] });
      queryClient.invalidateQueries({ queryKey: ['/api/parts-confirmation/confirmed'] });
      setShowConfirmDialog(false);
      setSelectedPart(null);
      setConfirmationData({
        installationDate: new Date().toISOString().split('T')[0],
        chassisNumber: '',
        installationNotes: '',
        installationPhotoPath: ''
      });
      toast({ title: "Part usage confirmed successfully with photo" });
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to confirm part usage", 
        description: error.message,
        variant: "destructive" 
      });
    },
  });

  const handleGetUploadParameters = async () => {
    const token = localStorage.getItem("authToken");
    const response = await fetch("/api/objects/upload", {
      method: "POST",
      headers: {
        ...(token && { "Authorization": `Bearer ${token}` })
      }
    });
    
    if (!response.ok) {
      throw new Error("Failed to get upload URL");
    }
    
    const { uploadURL } = await response.json();
    return {
      method: "PUT" as const,
      url: uploadURL,
    };
  };

  const handleUploadComplete = (result: any) => {
    if (result.successful && result.successful.length > 0) {
      const uploadedFile = result.successful[0];
      setConfirmationData(prev => ({
        ...prev,
        installationPhotoPath: uploadedFile.uploadURL
      }));
      toast({ title: "Photo uploaded successfully" });
    }
  };

  const handleConfirmPart = (part: AvailablePart) => {
    setSelectedPart(part);
    setConfirmationData({
      installationDate: new Date().toISOString().split('T')[0],
      chassisNumber: part.chassisNumber || '',
      installationNotes: '',
      installationPhotoPath: ''
    });
    setShowConfirmDialog(true);
  };

  const handleSubmitConfirmation = () => {
    if (!selectedPart || !confirmationData.installationPhotoPath) {
      toast({ 
        title: "Missing required information", 
        description: "Please upload a photo showing the part installed in the machine",
        variant: "destructive" 
      });
      return;
    }

    createConfirmationMutation.mutate({
      warehouseOperationId: selectedPart.id,
      servicePartsUsageId: selectedPart.servicePartsUsageId,
      installationDate: confirmationData.installationDate,
      chassisNumber: confirmationData.chassisNumber,
      installationNotes: confirmationData.installationNotes,
      installationPhotoPath: confirmationData.installationPhotoPath
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Parts Usage Confirmation</h1>
        <Badge variant="outline" className="text-sm">
          Photo Documentation Required
        </Badge>
      </div>

      <div className="text-sm text-slate-600">
        Confirm when spare parts received from warehouse are actually installed in customer machines. 
        Photo documentation is required for audit trail.
      </div>

      <Tabs defaultValue="available" className="space-y-4">
        <TabsList>
          <TabsTrigger value="available" data-testid="tab-available">
            Parts to Confirm ({availableParts.length})
          </TabsTrigger>
          <TabsTrigger value="confirmed" data-testid="tab-confirmed">
            Confirmed Usage ({confirmedUsage.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="available" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Package className="h-5 w-5 mr-2" />
                Parts Received from Warehouse
              </CardTitle>
              <CardDescription>
                Parts that have been issued from warehouse and need usage confirmation with photos
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingAvailable ? (
                <div className="text-center py-8 text-slate-500">Loading available parts...</div>
              ) : availableParts.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  <Package className="h-8 w-8 mx-auto mb-2" />
                  <p>No parts awaiting confirmation</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Part Details</TableHead>
                        <TableHead>Service Info</TableHead>
                        <TableHead>Recipient</TableHead>
                        <TableHead>Received Date</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {availableParts.map((part) => (
                        <TableRow key={part.id} data-testid={`row-available-part-${part.id}`}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{part.partName}</p>
                              <p className="text-sm text-slate-500">#{part.partNumber}</p>
                              <p className="text-sm text-slate-500">Qty: {part.quantity}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{part.ticketNumber}</p>
                              <p className="text-sm text-slate-500">{part.customerName}</p>
                              <p className="text-sm text-slate-500">Chassis: {part.chassisNumber}</p>
                            </div>
                          </TableCell>
                          <TableCell>{part.recipientName}</TableCell>
                          <TableCell>{format(new Date(part.createdAt), 'MMM d, yyyy')}</TableCell>
                          <TableCell>
                            <Button
                              size="sm"
                              onClick={() => handleConfirmPart(part)}
                              data-testid={`button-confirm-${part.id}`}
                            >
                              <Camera className="h-3 w-3 mr-1" />
                              Confirm Usage
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="confirmed" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Check className="h-5 w-5 mr-2" />
                Confirmed Parts Usage
              </CardTitle>
              <CardDescription>
                Parts that have been confirmed as installed with photo documentation
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingConfirmed ? (
                <div className="text-center py-8 text-slate-500">Loading confirmed usage...</div>
              ) : confirmedUsage.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  <Check className="h-8 w-8 mx-auto mb-2" />
                  <p>No confirmed usage records yet</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Part Details</TableHead>
                        <TableHead>Installation Info</TableHead>
                        <TableHead>Confirmed By</TableHead>
                        <TableHead>Installation Date</TableHead>
                        <TableHead>Photo</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {confirmedUsage.map((usage) => (
                        <TableRow key={usage.id} data-testid={`row-confirmed-usage-${usage.id}`}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{usage.partName}</p>
                              <p className="text-sm text-slate-500">#{usage.partNumber}</p>
                              <p className="text-sm text-slate-500">Qty: {usage.quantity}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{usage.ticketNumber}</p>
                              <p className="text-sm text-slate-500">{usage.customerName}</p>
                              <p className="text-sm text-slate-500">Chassis: {usage.chassisNumber}</p>
                              {usage.installationNotes && (
                                <p className="text-sm text-slate-500 mt-1">{usage.installationNotes}</p>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>{usage.confirmedByName}</TableCell>
                          <TableCell>{format(new Date(usage.installationDate), 'MMM d, yyyy')}</TableCell>
                          <TableCell>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => window.open(usage.installationPhotoPath, '_blank')}
                              data-testid={`button-view-photo-${usage.id}`}
                            >
                              <ImageIcon className="h-3 w-3 mr-1" />
                              View Photo
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Confirm Part Usage with Photo</DialogTitle>
          </DialogHeader>
          
          {selectedPart && (
            <div className="space-y-6">
              <div className="bg-slate-50 p-4 rounded-lg">
                <h3 className="font-medium mb-2">Part Information</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <Label className="text-slate-600">Part Name</Label>
                    <p className="font-medium">{selectedPart.partName}</p>
                  </div>
                  <div>
                    <Label className="text-slate-600">Part Number</Label>
                    <p className="font-medium">{selectedPart.partNumber}</p>
                  </div>
                  <div>
                    <Label className="text-slate-600">Quantity</Label>
                    <p className="font-medium">{selectedPart.quantity}</p>
                  </div>
                  <div>
                    <Label className="text-slate-600">Service Ticket</Label>
                    <p className="font-medium">{selectedPart.ticketNumber}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="installationDate">Installation Date *</Label>
                  <Input
                    id="installationDate"
                    type="date"
                    value={confirmationData.installationDate}
                    onChange={(e) => setConfirmationData(prev => ({ ...prev, installationDate: e.target.value }))}
                    data-testid="input-installation-date"
                  />
                </div>

                <div>
                  <Label htmlFor="chassisNumber">Machine Chassis Number *</Label>
                  <Input
                    id="chassisNumber"
                    value={confirmationData.chassisNumber}
                    onChange={(e) => setConfirmationData(prev => ({ ...prev, chassisNumber: e.target.value }))}
                    placeholder="Enter chassis number where part was installed"
                    data-testid="input-chassis-number"
                  />
                </div>

                <div>
                  <Label htmlFor="installationNotes">Installation Notes</Label>
                  <Textarea
                    id="installationNotes"
                    value={confirmationData.installationNotes}
                    onChange={(e) => setConfirmationData(prev => ({ ...prev, installationNotes: e.target.value }))}
                    placeholder="Optional notes about the installation"
                    rows={3}
                    data-testid="textarea-installation-notes"
                  />
                </div>

                <div>
                  <Label>Installation Photo * (Required for audit trail)</Label>
                  <div className="mt-2">
                    <ObjectUploader
                      maxNumberOfFiles={1}
                      maxFileSize={10485760}
                      onGetUploadParameters={handleGetUploadParameters}
                      onComplete={handleUploadComplete}
                      buttonClassName="w-full"
                    >
                      <div className="flex items-center justify-center gap-2">
                        <Upload className="h-4 w-4" />
                        {confirmationData.installationPhotoPath ? "Photo Uploaded ✓" : "Upload Installation Photo"}
                      </div>
                    </ObjectUploader>
                    {confirmationData.installationPhotoPath && (
                      <p className="text-sm text-green-600 mt-2">✓ Photo uploaded successfully</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setShowConfirmDialog(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleSubmitConfirmation}
                  disabled={createConfirmationMutation.isPending || !confirmationData.installationPhotoPath}
                  data-testid="button-submit-confirmation"
                >
                  {createConfirmationMutation.isPending ? "Confirming..." : "Confirm Usage"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}