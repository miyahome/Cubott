import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Wrench, CheckCircle, Clock, Package } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface PartUsage {
  id: string;
  partNumber: string;
  partName: string;
  quantity: number;
  status: string;
  createdAt: string;
  serviceRequestId: string;
  ticketNumber?: string;
}

export default function PartsUsage() {
  const { toast } = useToast();
  const [showAddForm, setShowAddForm] = useState(false);
  const [newPart, setNewPart] = useState({
    partNumber: "",
    partName: "",
    quantity: 1,
    serviceRequestId: ""
  });

  // Get all service requests for dropdown selection
  const { data: serviceRequests = [] } = useQuery({
    queryKey: ["/api/service-requests"],
  });

  // Get all parts usage records
  const { data: partsUsage = [], isLoading } = useQuery({
    queryKey: ["/api/parts-usage"],
  });

  const addPartMutation = useMutation({
    mutationFn: (partData: any) => apiRequest("/api/parts-usage", {
      method: "POST",
      body: partData,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/parts-usage"] });
      setShowAddForm(false);
      setNewPart({ partNumber: "", partName: "", quantity: 1, serviceRequestId: "" });
      toast({ title: "Part added successfully" });
    },
    onError: () => {
      toast({ title: "Failed to add part", variant: "destructive" });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "used_during_service": return "bg-blue-100 text-blue-800";
      case "awaiting_manufacturer_approval": return "bg-yellow-100 text-yellow-800";
      case "approved_by_manufacturer": return "bg-green-100 text-green-800";
      case "rejected_by_manufacturer": return "bg-red-100 text-red-800";
      case "issued_from_warehouse": return "bg-purple-100 text-purple-800";
      case "collected_by_customer": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const handleAddPart = () => {
    if (!newPart.partNumber || !newPart.partName || !newPart.serviceRequestId) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }

    addPartMutation.mutate(newPart);
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">Loading parts usage...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Parts Usage Management</h2>
          <p className="text-slate-600 mt-1">Record spare parts used by technicians during service</p>
        </div>
        <Button onClick={() => setShowAddForm(!showAddForm)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Parts Used
        </Button>
      </div>

      {/* Add Parts Form */}
      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Wrench className="h-5 w-5 mr-2" />
              Record Parts Used by Technician
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <Label htmlFor="serviceRequest">Service Request</Label>
                <select
                  id="serviceRequest"
                  value={newPart.serviceRequestId}
                  onChange={(e) => setNewPart({...newPart, serviceRequestId: e.target.value})}
                  className="w-full p-2 border border-slate-300 rounded-md"
                >
                  <option value="">Select Service Request</option>
                  {serviceRequests.map((req: any) => (
                    <option key={req.id} value={req.id}>
                      {req.ticketNumber} - {req.customerName} ({req.vehicleModel})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="partNumber">Part Number</Label>
                  <Input
                    id="partNumber"
                    value={newPart.partNumber}
                    onChange={(e) => setNewPart({...newPart, partNumber: e.target.value})}
                    placeholder="e.g., YM-001"
                  />
                </div>
                <div>
                  <Label htmlFor="partName">Part Name</Label>
                  <Input
                    id="partName"
                    value={newPart.partName}
                    onChange={(e) => setNewPart({...newPart, partName: e.target.value})}
                    placeholder="e.g., Air Filter"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="quantity">Quantity Used</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  value={newPart.quantity}
                  onChange={(e) => setNewPart({...newPart, quantity: parseInt(e.target.value) || 1})}
                />
              </div>
            </div>
            <div className="flex space-x-2">
              <Button onClick={handleAddPart} disabled={addPartMutation.isPending}>
                {addPartMutation.isPending ? "Adding..." : "Add Part"}
              </Button>
              <Button variant="outline" onClick={() => setShowAddForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Parts Usage List - Complete Audit Trail */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Package className="h-5 w-5 mr-2" />
            Complete Parts Audit Trail
          </CardTitle>
        </CardHeader>
        <CardContent>
          {partsUsage.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              No parts usage recorded yet. Add parts to start tracking.
            </div>
          ) : (
            <div className="space-y-4">
              {partsUsage.map((part: PartUsage) => (
                <div key={part.id} className="border border-slate-200 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-semibold text-slate-900">{part.partNumber}</h3>
                        <Badge className={getStatusColor(part.status)}>
                          {part.status.replace(/_/g, ' ').toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-slate-600 mb-1">{part.partName}</p>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm text-slate-600">
                        <div>
                          <span className="font-medium">Quantity:</span> {part.quantity}
                        </div>
                        <div>
                          <span className="font-medium">Used:</span> {new Date(part.createdAt).toLocaleDateString()}
                        </div>
                        <div>
                          <span className="font-medium">Status:</span> {part.status.replace(/_/g, ' ')}
                        </div>
                      </div>
                      {part.ticketNumber && (
                        <p className="text-sm text-blue-600 mt-1">Service: {part.ticketNumber}</p>
                      )}
                    </div>
                    <div className="flex space-x-2">
                      {part.status === "used_during_service" && (
                        <Button size="sm" variant="outline">
                          <Clock className="h-4 w-4 mr-1" />
                          Send for Approval
                        </Button>
                      )}
                      <Button size="sm" variant="outline">
                        View Timeline
                      </Button>
                      {part.status === "approved_by_manufacturer" && (
                        <Button size="sm" variant="outline">
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Issue from Warehouse
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}