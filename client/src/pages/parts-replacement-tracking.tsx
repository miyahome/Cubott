import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Package, Clock, CheckCircle, XCircle, Truck, User, Calendar, Filter, Eye, ImageIcon, Camera, Upload } from 'lucide-react';
import { format } from 'date-fns';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface PartsReplacementRecord {
  id: string;
  partNumber: string;
  partName: string;
  quantity: number;
  status: string;
  serviceRequestId: string;
  ticketNumber: string;
  customerName: string;
  chassisNumber: string;
  usedBy: string;
  usedByName: string;
  manufacturerApprovedAt: string | null;
  warehouseIssuedAt: string | null;
  collectedAt: string | null;
  collectedBy: string | null;
  notes: string | null;
  rejectionReason: string | null; // Add rejection reason field
  createdAt: string;
  // Installation confirmation fields
  installationConfirmed: string | null;
  installationDate: string | null;
  installationNotes: string | null;
  installationPhotoPath: string | null;
  confirmedBy: string | null;
  confirmedByName: string | null;
}

export default function PartsReplacementTracking() {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showWarehouseDetails, setShowWarehouseDetails] = useState(false);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [showUsageConfirmation, setShowUsageConfirmation] = useState(false);
  const [selectedPartForConfirmation, setSelectedPartForConfirmation] = useState<PartsReplacementRecord | null>(null);
  const [showInstallationDetails, setShowInstallationDetails] = useState(false);
  const [selectedInstallationRecord, setSelectedInstallationRecord] = useState<PartsReplacementRecord | null>(null);
  const [installationData, setInstallationData] = useState({
    installationDate: new Date().toISOString().split('T')[0],
    chassisNumber: '',
    installationNotes: '',
    installationPhotoPath: ''
  });
  const { toast } = useToast();

  const { data: partsData = [], isLoading } = useQuery<PartsReplacementRecord[]>({
    queryKey: ['/api/parts-replacement-tracking'],
    refetchInterval: 30000, // Auto-refresh every 30 seconds
    refetchIntervalInBackground: true
  });

  // Get warehouse details for selected part
  const { data: warehouseDetails } = useQuery({
    queryKey: ['/api/parts', selectedPartId, 'warehouse-details'],
    enabled: !!selectedPartId && showWarehouseDetails,
  });

  // Acknowledge part collection mutation
  const acknowledgeCollectionMutation = useMutation({
    mutationFn: (partId: string) => apiRequest("POST", `/api/parts/${partId}/acknowledge-collection`),
    onSuccess: () => {
      // Invalidate all related queries for real-time updates
      queryClient.invalidateQueries({ queryKey: ['/api/parts-replacement-tracking'] });
      queryClient.invalidateQueries({ queryKey: ['/api/warehouse/approved-parts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/warehouse/operations'] });
      queryClient.invalidateQueries({ queryKey: ['/api/service-requests'] });
      toast({ title: "Part collection acknowledged successfully" });
    },
    onError: () => {
      toast({ title: "Failed to acknowledge collection", variant: "destructive" });
    },
  });

  // Create installation confirmation mutation
  const createInstallationConfirmationMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const token = localStorage.getItem("authToken");
      const response = await fetch("/api/parts-confirmation", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
        body: formData, // FormData for file upload
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to create confirmation");
      }
      
      return response.json();
    },
    onSuccess: () => {
      // Invalidate all related queries for real-time updates
      queryClient.invalidateQueries({ queryKey: ['/api/parts-replacement-tracking'] });
      queryClient.invalidateQueries({ queryKey: ['/api/warehouse/approved-parts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/warehouse/operations'] });
      queryClient.invalidateQueries({ queryKey: ['/api/service-requests'] });
      setShowUsageConfirmation(false);
      setSelectedPartForConfirmation(null);
      setInstallationData({
        installationDate: new Date().toISOString().split('T')[0],
        chassisNumber: '',
        installationNotes: '',
        installationPhotoPath: ''
      });
      toast({ title: "Installation confirmation recorded successfully" });
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to record installation confirmation", 
        description: error.message,
        variant: "destructive" 
      });
    },
  });

  const getStatusBadge = (record: PartsReplacementRecord) => {
    // Check if installation is confirmed first
    if (record.installationConfirmed) {
      return <Badge className="bg-emerald-100 text-emerald-800">Installed Part</Badge>;
    }
    
    const variants: Record<string, { className: string; label: string }> = {
      'used_during_service': { className: 'bg-blue-100 text-blue-800', label: 'Used During Service' },
      'awaiting_manufacturer_approval': { className: 'bg-yellow-100 text-yellow-800', label: 'Awaiting Approval' },
      'approved_by_manufacturer': { className: 'bg-green-100 text-green-800', label: 'Manufacturer Approved' },
      'rejected_by_manufacturer': { className: 'bg-red-100 text-red-800', label: 'Manufacturer Rejected' },
      'awaiting_warehouse_distribution': { className: 'bg-orange-100 text-orange-800', label: 'Awaiting Distribution' },
      'issued_from_warehouse': { className: 'bg-purple-100 text-purple-800', label: 'Issued from Warehouse' },
      'collected_by_customer': { className: 'bg-teal-100 text-teal-800', label: 'Collected by Customer' },
      'collected_by_adwita': { className: 'bg-teal-100 text-teal-800', label: 'Collected by Dealer' },
    };
    
    const variant = variants[record.status] || { className: 'bg-gray-100 text-gray-800', label: record.status.replace(/_/g, ' ') };
    return <Badge className={variant.className}>{variant.label}</Badge>;
  };

  const getStatusIcon = (record: PartsReplacementRecord) => {
    if (record.collectedAt) {
      return <CheckCircle className="h-4 w-4 text-green-600" />;
    } else if (record.warehouseIssuedAt) {
      return <Truck className="h-4 w-4 text-purple-600" />;
    } else if (record.manufacturerApprovedAt) {
      return <CheckCircle className="h-4 w-4 text-green-600" />;
    } else if (record.status === 'manufacturer_rejected') {
      return <XCircle className="h-4 w-4 text-red-600" />;
    } else {
      return <Clock className="h-4 w-4 text-yellow-600" />;
    }
  };

  const filteredData = partsData.filter(record => {
    const matchesStatus = statusFilter === 'all' || record.status === statusFilter;
    const matchesSearch = 
      record.partNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.partName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.ticketNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesStatus && matchesSearch;
  });

  const stats = {
    total: partsData.length,
    pending: partsData.filter(p => p.status === 'used_during_service').length,
    approved: partsData.filter(p => p.status === 'manufacturer_approved').length,
    rejected: partsData.filter(p => p.status === 'manufacturer_rejected').length,
    collected: partsData.filter(p => p.collectedAt).length,
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">Parts Replacement Tracking</h1>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-slate-500">Loading parts tracking data...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Parts Replacement Tracking</h1>
        <div className="flex items-center space-x-2">
          <Package className="h-5 w-5 text-slate-600" />
          <span className="text-sm text-slate-600">Complete Audit Trail</span>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Package className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-sm text-slate-600">Total Parts</p>
                <p className="text-xl font-bold text-slate-900">{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-yellow-600" />
              <div>
                <p className="text-sm text-slate-600">Pending Review</p>
                <p className="text-xl font-bold text-slate-900">{stats.pending}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-sm text-slate-600">Approved</p>
                <p className="text-xl font-bold text-slate-900">{stats.approved}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <XCircle className="h-4 w-4 text-red-600" />
              <div>
                <p className="text-sm text-slate-600">Rejected</p>
                <p className="text-xl font-bold text-slate-900">{stats.rejected}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <User className="h-4 w-4 text-teal-600" />
              <div>
                <p className="text-sm text-slate-600">Collected</p>
                <p className="text-xl font-bold text-slate-900">{stats.collected}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="h-5 w-5 mr-2" />
            Filters & Search
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Search</Label>
              <Input
                placeholder="Search by part number, name, or ticket..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div>
              <Label>Status Filter</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="used_during_service">Pending Review</SelectItem>
                  <SelectItem value="manufacturer_approved">Approved</SelectItem>
                  <SelectItem value="manufacturer_rejected">Rejected</SelectItem>
                  <SelectItem value="warehouse_issued">Warehouse Issued</SelectItem>
                  <SelectItem value="collected_by_customer">Collected by Customer</SelectItem>
                  <SelectItem value="collected_by_adwita">Collected by Adwita</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button 
                variant="outline" 
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('all');
                }}
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Parts Tracking Table */}
      <Card>
        <CardHeader>
          <CardTitle>Parts Replacement Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredData.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              No parts found matching your criteria.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Status</TableHead>
                    <TableHead>Part Details</TableHead>
                    <TableHead>Service Request</TableHead>
                    <TableHead>Used By</TableHead>
                    <TableHead>Manufacturer Review</TableHead>
                    <TableHead>Warehouse Issue</TableHead>
                    <TableHead>Collection</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredData.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(record)}
                          {getStatusBadge(record)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{record.partNumber}</p>
                          <p className="text-sm text-slate-600">{record.partName}</p>
                          <p className="text-xs text-slate-500">Qty: {record.quantity}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-mono text-sm font-medium">{record.ticketNumber}</p>
                          <p className="text-sm text-slate-600">{record.customerName}</p>
                          <p className="text-xs text-slate-500">{record.chassisNumber}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="text-sm">{record.usedByName}</p>
                          <p className="text-xs text-slate-500">
                            {format(new Date(record.createdAt), 'MMM dd, yyyy')}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        {record.status === 'rejected_by_manufacturer' ? (
                          <div className="text-red-600">
                            <p className="text-sm">✗ Rejected</p>
                            {record.rejectionReason && (
                              <p className="text-xs bg-red-50 p-1 rounded mt-1 border border-red-200">
                                <strong>Reason:</strong> {record.rejectionReason}
                              </p>
                            )}
                          </div>
                        ) : record.status === 'approved_by_manufacturer' || record.manufacturerApprovedAt ? (
                          <div className="text-green-600">
                            <p className="text-sm">✓ Approved</p>
                            <p className="text-xs">
                              {record.manufacturerApprovedAt ? format(new Date(record.manufacturerApprovedAt), 'MMM dd, yyyy') : 'Date not recorded'}
                            </p>
                          </div>
                        ) : (
                          <div className="text-yellow-600">
                            <p className="text-sm">⏳ Pending</p>
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        {record.warehouseIssuedAt ? (
                          <div className="text-purple-600">
                            <p className="text-sm">✓ Issued</p>
                            <p className="text-xs">
                              {format(new Date(record.warehouseIssuedAt), 'MMM dd, yyyy')}
                            </p>
                          </div>
                        ) : record.status === 'approved_by_manufacturer' || (record.manufacturerApprovedAt && record.status !== 'rejected_by_manufacturer') ? (
                          <div className="text-yellow-600">
                            <p className="text-sm">⏳ Awaiting Issue</p>
                          </div>
                        ) : record.status === 'rejected_by_manufacturer' ? (
                          <div className="text-slate-400">
                            <p className="text-sm">N/A (Rejected)</p>
                          </div>
                        ) : (
                          <div className="text-slate-400">
                            <p className="text-sm">—</p>
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        {record.collectedAt ? (
                          <div className="text-teal-600">
                            <p className="text-sm">✓ Collected</p>
                            <p className="text-xs">
                              {format(new Date(record.collectedAt), 'MMM dd, yyyy')}
                            </p>
                          </div>
                        ) : record.warehouseIssuedAt ? (
                          <div className="text-yellow-600">
                            <p className="text-sm">⏳ Pending Collection</p>
                          </div>
                        ) : (
                          <div className="text-slate-400">
                            <p className="text-sm">—</p>
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          {record.warehouseIssuedAt && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedPartId(record.id);
                                setShowWarehouseDetails(true);
                              }}
                            >
                              <Eye className="h-3 w-3 mr-1" />
                              Details
                            </Button>
                          )}
                          {record.warehouseIssuedAt && !record.collectedAt && (
                            <Button
                              size="sm"
                              onClick={() => acknowledgeCollectionMutation.mutate(record.id)}
                              disabled={acknowledgeCollectionMutation.isPending}
                            >
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Acknowledge
                            </Button>
                          )}
                          {record.collectedAt && !record.installationConfirmed && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                console.log('Record data:', record);
                                console.log('Chassis from record:', record.chassisNumber);
                                console.log('Record keys:', Object.keys(record));
                                setSelectedPartForConfirmation(record);
                                setInstallationData({
                                  installationDate: new Date().toISOString().split('T')[0],
                                  chassisNumber: record.chassisNumber || '', // Auto-populate chassis number
                                  installationNotes: '',
                                  installationPhotoPath: ''
                                });
                                setShowUsageConfirmation(true);
                              }}
                            >
                              <Camera className="h-3 w-3 mr-1" />
                              Confirm Install
                            </Button>
                          )}
                          {record.installationConfirmed && (
                            <div className="flex items-center space-x-2">
                              <div className="text-green-600 text-sm">
                                <p className="flex items-center">
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  Installation Confirmed
                                </p>
                                {record.installationDate && (
                                  <p className="text-xs">
                                    {format(new Date(record.installationDate), 'MMM dd, yyyy')}
                                  </p>
                                )}
                              </div>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedInstallationRecord(record);
                                  setShowInstallationDetails(true);
                                }}
                              >
                                <Eye className="h-3 w-3 mr-1" />
                                View Details
                              </Button>
                            </div>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Warehouse Details Dialog */}
      <Dialog open={showWarehouseDetails} onOpenChange={setShowWarehouseDetails}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Warehouse Operation Details</DialogTitle>
          </DialogHeader>
          
          {warehouseDetails ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-slate-600">Operation Type</Label>
                  <p className="text-sm capitalize">{(warehouseDetails as any).operationType?.replace('_', ' ')}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-slate-600">Issued By</Label>
                  <p className="text-sm">{(warehouseDetails as any).issuedByName}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-slate-600">Recipient Name</Label>
                  <p className="text-sm">{(warehouseDetails as any).recipientName}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-slate-600">Recipient Phone</Label>
                  <p className="text-sm">{(warehouseDetails as any).recipientPhone || 'Not provided'}</p>
                </div>
                <div className="col-span-2">
                  <Label className="text-sm font-medium text-slate-600">Verification Notes</Label>
                  <p className="text-sm">{(warehouseDetails as any).verificationNotes || 'No notes provided'}</p>
                </div>
                <div className="col-span-2">
                  <Label className="text-sm font-medium text-slate-600">Issue Date</Label>
                  <p className="text-sm">{format(new Date((warehouseDetails as any).createdAt), 'PPP p')}</p>
                </div>
              </div>
              
              {(warehouseDetails as any).photoPath && (
                <div>
                  <Label className="text-sm font-medium text-slate-600">Handover Photo</Label>
                  <div className="mt-2 border rounded-lg p-4">
                    <img 
                      src={`/uploads/${(warehouseDetails as any).photoPath}`}
                      alt="Part handover verification"
                      className="max-w-full h-auto rounded"
                      onError={(e) => {
                        const target = e.currentTarget as HTMLImageElement;
                        const nextSibling = target.nextElementSibling as HTMLElement;
                        target.style.display = 'none';
                        if (nextSibling) nextSibling.style.display = 'block';
                      }}
                    />
                    <div className="hidden text-center text-slate-500 py-8">
                      <ImageIcon className="h-8 w-8 mx-auto mb-2" />
                      <p>Photo not available</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500">
              Loading warehouse details...
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Installation Details Dialog */}
      <Dialog open={showInstallationDetails} onOpenChange={setShowInstallationDetails}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Installation Confirmation Details</DialogTitle>
          </DialogHeader>
          
          {selectedInstallationRecord && (
            <div className="space-y-6">
              <div className="bg-slate-50 p-4 rounded-lg">
                <h3 className="font-medium mb-2">Part Information</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <Label className="text-slate-600">Part Number</Label>
                    <p className="font-mono">{selectedInstallationRecord.partNumber}</p>
                  </div>
                  <div>
                    <Label className="text-slate-600">Part Name</Label>
                    <p>{selectedInstallationRecord.partName}</p>
                  </div>
                  <div>
                    <Label className="text-slate-600">Quantity</Label>
                    <p>{selectedInstallationRecord.quantity}</p>
                  </div>
                  <div>
                    <Label className="text-slate-600">Service Ticket</Label>
                    <p className="font-mono">{selectedInstallationRecord.ticketNumber}</p>
                  </div>
                </div>
              </div>

              <div className="bg-green-50 p-4 rounded-lg">
                <h3 className="font-medium mb-2 text-green-800">Installation Confirmation</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <Label className="text-slate-600">Installation Date</Label>
                    <p>{selectedInstallationRecord.installationDate ? format(new Date(selectedInstallationRecord.installationDate), 'MMM dd, yyyy') : 'N/A'}</p>
                  </div>
                  <div>
                    <Label className="text-slate-600">Confirmed By</Label>
                    <p>{selectedInstallationRecord.confirmedByName || 'N/A'}</p>
                  </div>
                  <div className="col-span-2">
                    <Label className="text-slate-600">Machine Chassis Number</Label>
                    <p className="font-mono">{selectedInstallationRecord.chassisNumber}</p>
                  </div>
                  {selectedInstallationRecord.installationNotes && (
                    <div className="col-span-2">
                      <Label className="text-slate-600">Installation Notes</Label>
                      <p>{selectedInstallationRecord.installationNotes}</p>
                    </div>
                  )}
                </div>
              </div>

              {selectedInstallationRecord.installationPhotoPath && (
                <div>
                  <Label className="text-slate-600">Installation Photo</Label>
                  <div className="mt-2 border rounded-lg overflow-hidden">
                    <img
                      src={`/uploads/${selectedInstallationRecord.installationPhotoPath}`}
                      alt="Installation confirmation photo"
                      className="w-full h-auto max-h-96 object-contain"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Installation Confirmation Dialog */}
      <Dialog open={showUsageConfirmation} onOpenChange={setShowUsageConfirmation}>
        <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Confirm Part Installation</DialogTitle>
          </DialogHeader>
          
          {selectedPartForConfirmation && (
            <div className="space-y-6 overflow-y-auto flex-1 pr-2">
              <div className="bg-slate-50 p-4 rounded-lg">
                <h3 className="font-medium mb-2">Part Details</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <Label className="text-slate-600">Part Number</Label>
                    <p className="font-mono">{selectedPartForConfirmation.partNumber}</p>
                  </div>
                  <div>
                    <Label className="text-slate-600">Part Name</Label>
                    <p>{selectedPartForConfirmation.partName}</p>
                  </div>
                  <div>
                    <Label className="text-slate-600">Quantity</Label>
                    <p>{selectedPartForConfirmation.quantity}</p>
                  </div>
                  <div>
                    <Label className="text-slate-600">Service Ticket</Label>
                    <p className="font-mono">{selectedPartForConfirmation.ticketNumber}</p>
                  </div>
                  <div>
                    <Label className="text-slate-600">Customer</Label>
                    <p>{selectedPartForConfirmation.customerName}</p>
                  </div>
                  <div>
                    <Label className="text-slate-600">Current Chassis</Label>
                    <p className="font-mono text-sm">{selectedPartForConfirmation.chassisNumber || 'Not recorded'}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="installation-date">Installation Date *</Label>
                  <Input
                    id="installation-date"
                    type="date"
                    value={installationData.installationDate}
                    onChange={(e) => setInstallationData({
                      ...installationData,
                      installationDate: e.target.value
                    })}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="chassis-number">Machine Chassis Number *</Label>
                  <div className="relative">
                    <Input
                      id="chassis-number"
                      value={installationData.chassisNumber || ""}
                      onChange={(e) => setInstallationData({
                        ...installationData,
                        chassisNumber: e.target.value
                      })}
                      placeholder="Enter chassis number where part was installed"
                      className={installationData.chassisNumber ? "bg-green-50 border-green-200" : ""}
                      required
                    />
                    {installationData.chassisNumber && (
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      </div>
                    )}
                  </div>
                  {installationData.chassisNumber && (
                    <p className="text-xs text-green-600 mt-1">
                      ✓ Auto-populated from service request
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="installation-notes">Installation Notes</Label>
                  <Textarea
                    id="installation-notes"
                    value={installationData.installationNotes}
                    onChange={(e) => setInstallationData({
                      ...installationData,
                      installationNotes: e.target.value
                    })}
                    placeholder="Any notes about the installation process..."
                    rows={3}
                  />
                </div>

                <div>
                  <Label>Installation Photo *</Label>
                  <p className="text-sm text-slate-600 mb-2">
                    Required for audit trail - photo showing the installed part on the machine
                  </p>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        // Create a temporary URL for display
                        const url = URL.createObjectURL(file);
                        setInstallationData({
                          ...installationData,
                          installationPhotoPath: url
                        });
                      }
                    }}
                    required
                    className="mb-2"
                  />
                  {installationData.installationPhotoPath && (
                    <div className="border rounded-lg p-2">
                      <img 
                        src={installationData.installationPhotoPath}
                        alt="Installation preview"
                        className="max-w-full h-32 object-cover rounded"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowUsageConfirmation(false);
                    setSelectedPartForConfirmation(null);
                    setInstallationData({
                      installationDate: new Date().toISOString().split('T')[0],
                      chassisNumber: '',
                      installationNotes: '',
                      installationPhotoPath: ''
                    });
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={async () => {
                    if (!installationData.installationDate || !installationData.chassisNumber || !installationData.installationPhotoPath) {
                      toast({
                        title: "Missing required fields",
                        description: "Please fill in installation date, chassis number, and upload a photo.",
                        variant: "destructive"
                      });
                      return;
                    }
                    
                    // Handle file upload and confirmation creation
                    const formData = new FormData();
                    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
                    if (fileInput?.files?.[0]) {
                      formData.append('photo', fileInput.files[0]);
                      formData.append('servicePartsUsageId', selectedPartForConfirmation.id);
                      formData.append('installationDate', installationData.installationDate);
                      formData.append('chassisNumber', installationData.chassisNumber);
                      formData.append('installationNotes', installationData.installationNotes);
                      
                      createInstallationConfirmationMutation.mutate(formData);
                    }
                  }}
                  disabled={createInstallationConfirmationMutation.isPending}
                >
                  {createInstallationConfirmationMutation.isPending ? 'Confirming...' : 'Confirm Installation'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}