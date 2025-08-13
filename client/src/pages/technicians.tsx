import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Search, Phone, MapPin, Clock, Wrench } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Technicians() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [showProfileDialog, setShowProfileDialog] = useState(false);
  const [selectedTechnician, setSelectedTechnician] = useState<any>(null);
  const [selectedRequestId, setSelectedRequestId] = useState("");
  const [newTechnician, setNewTechnician] = useState({
    fullName: "",
    username: "",
    password: "",
    email: "",
    phone: "",
    role: "technician"
  });
  const { toast } = useToast();

  const { data: technicianUsers = [], isLoading } = useQuery({
    queryKey: ["/api/users/technicians"],
  });

  const { data: availableRequests = [] } = useQuery({
    queryKey: ["/api/service-requests"],
    select: (data: any[]) => data.filter(req => req.status === 'pending' || req.status === 'approved'),
  });

  const filteredTechnicians = technicianUsers.filter((tech: any) => {
    const matchesSearch = tech.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tech.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tech.phone?.includes(searchTerm);
    
    const matchesStatus = statusFilter === "all" || 
                         (statusFilter === "active" && tech.isActive) ||
                         (statusFilter === "inactive" && !tech.isActive);
    
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (isActive: boolean) => {
    return isActive ? (
      <Badge className="bg-green-100 text-green-800">Available</Badge>
    ) : (
      <Badge variant="secondary">Offline</Badge>
    );
  };

  const getInitials = (name: string) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'T';
  };

  const createTechnicianMutation = useMutation({
    mutationFn: (technicianData: any) => apiRequest("POST", "/api/users", technicianData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      setShowCreateDialog(false);
      setNewTechnician({
        fullName: "",
        username: "",
        password: "",
        email: "",
        phone: "",
        role: "technician"
      });
      toast({ title: "Technician created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create technician", variant: "destructive" });
    },
  });

  const assignJobMutation = useMutation({
    mutationFn: ({ requestId, technicianId }: { requestId: string; technicianId: string }) =>
      apiRequest("PATCH", `/api/service-requests/${requestId}/assign`, { technicianId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/service-requests"] });
      setShowAssignDialog(false);
      setSelectedTechnician(null);
      setSelectedRequestId("");
      toast({ title: "Job assigned successfully" });
    },
    onError: () => {
      toast({ title: "Failed to assign job", variant: "destructive" });
    },
  });

  const handleCreateTechnician = () => {
    if (!newTechnician.fullName || !newTechnician.username || !newTechnician.password) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }
    createTechnicianMutation.mutate(newTechnician);
  };

  const handleAssignJob = () => {
    if (!selectedRequestId) {
      toast({ title: "Please select a service request", variant: "destructive" });
      return;
    }
    assignJobMutation.mutate({ 
      requestId: selectedRequestId, 
      technicianId: selectedTechnician.id 
    });
  };

  const openAssignDialog = (technician: any) => {
    setSelectedTechnician(technician);
    setShowAssignDialog(true);
  };

  const openProfileDialog = (technician: any) => {
    setSelectedTechnician(technician);
    setShowProfileDialog(true);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-slate-200 rounded w-64 mb-2"></div>
          <div className="h-4 bg-slate-200 rounded w-48"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-6 animate-pulse">
              <div className="h-32"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Technicians</h2>
          <p className="text-slate-600 mt-1">Manage your field service technicians and their assignments</p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Technician
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Technicians</p>
                <p className="text-2xl font-bold text-slate-900">{technicianUsers.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Wrench className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Available</p>
                <p className="text-2xl font-bold text-green-600">
                  {technicianUsers.filter(t => t.isActive).length}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Clock className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">On Assignment</p>
                <p className="text-2xl font-bold text-amber-600">
                  {Math.floor(technicianUsers.length * 0.7)}
                </p>
              </div>
              <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                <MapPin className="h-6 w-6 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Completed Today</p>
                <p className="text-2xl font-bold text-purple-600">12</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Wrench className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="search">Search Technicians</Label>
              <div className="relative">
                <Input
                  id="search"
                  placeholder="Name, username, or phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
                <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              </div>
            </div>
            <div>
              <Label htmlFor="status">Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="active">Available</SelectItem>
                  <SelectItem value="inactive">Offline</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Technicians Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTechnicians.length === 0 ? (
          <div className="col-span-full">
            <Card>
              <CardContent className="p-8 text-center">
                <Wrench className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                <p className="text-slate-600">No technicians found matching your criteria.</p>
              </CardContent>
            </Card>
          </div>
        ) : (
          filteredTechnicians.map((technician: any) => (
            <Card key={technician.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4 mb-4">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="bg-primary text-white">
                      {getInitials(technician.fullName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h3 className="font-semibold text-slate-900">{technician.fullName}</h3>
                    <p className="text-sm text-slate-600">@{technician.username}</p>
                  </div>
                  {getStatusBadge(technician.isActive)}
                </div>

                {technician.phone && (
                  <div className="flex items-center text-sm text-slate-600 mb-2">
                    <Phone className="h-4 w-4 mr-2" />
                    {technician.phone}
                  </div>
                )}

                <div className="flex items-center text-sm text-slate-600 mb-4">
                  <MapPin className="h-4 w-4 mr-2" />
                  Current Location: Field
                </div>

                <div className="grid grid-cols-2 gap-4 text-center border-t pt-4">
                  <div>
                    <p className="text-sm text-slate-600">Active Jobs</p>
                    <p className="font-semibold text-slate-900">2</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600">Completed</p>
                    <p className="font-semibold text-slate-900">24</p>
                  </div>
                </div>

                <div className="mt-4 flex space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    onClick={() => openProfileDialog(technician)}
                  >
                    View Profile
                  </Button>
                  <Button 
                    size="sm" 
                    className="flex-1"
                    onClick={() => openAssignDialog(technician)}
                  >
                    Assign Job
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Create Technician Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Technician</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="fullName">Full Name *</Label>
              <Input
                id="fullName"
                value={newTechnician.fullName}
                onChange={(e) => setNewTechnician({...newTechnician, fullName: e.target.value})}
                placeholder="Enter full name"
              />
            </div>
            <div>
              <Label htmlFor="username">Username *</Label>
              <Input
                id="username"
                value={newTechnician.username}
                onChange={(e) => setNewTechnician({...newTechnician, username: e.target.value})}
                placeholder="Enter username"
              />
            </div>
            <div>
              <Label htmlFor="password">Password *</Label>
              <Input
                id="password"
                type="password"
                value={newTechnician.password}
                onChange={(e) => setNewTechnician({...newTechnician, password: e.target.value})}
                placeholder="Enter password"
              />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={newTechnician.email}
                onChange={(e) => setNewTechnician({...newTechnician, email: e.target.value})}
                placeholder="Enter email"
              />
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={newTechnician.phone}
                onChange={(e) => setNewTechnician({...newTechnician, phone: e.target.value})}
                placeholder="Enter phone number"
              />
            </div>
            <div className="flex space-x-2 pt-4">
              <Button onClick={handleCreateTechnician} disabled={createTechnicianMutation.isPending}>
                {createTechnicianMutation.isPending ? "Creating..." : "Create Technician"}
              </Button>
              <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Profile Dialog */}
      <Dialog open={showProfileDialog} onOpenChange={setShowProfileDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Technician Profile</DialogTitle>
          </DialogHeader>
          
          {selectedTechnician && (
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <Avatar className="w-16 h-16">
                  <AvatarFallback className="bg-primary text-white text-xl">
                    {getInitials(selectedTechnician.fullName)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-semibold">{selectedTechnician.fullName}</h3>
                  <p className="text-slate-600">{selectedTechnician.email}</p>
                  {getStatusBadge(selectedTechnician.isActive)}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardContent className="p-4">
                    <h4 className="font-medium mb-3">Contact Information</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center space-x-2">
                        <Phone className="h-4 w-4 text-slate-400" />
                        <span>{selectedTechnician.phone || 'Not provided'}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-slate-600">Username:</span>
                        <span>{selectedTechnician.username}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <h4 className="font-medium mb-3">Work Statistics</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-600">Active Jobs:</span>
                        <span className="font-semibold">2</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Completed:</span>
                        <span className="font-semibold text-green-600">24</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Rating:</span>
                        <span className="font-semibold">4.8/5</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Assign Job Dialog */}
      <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Assign Job to {selectedTechnician?.fullName}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="serviceRequest">Select Service Request</Label>
              <Select value={selectedRequestId} onValueChange={setSelectedRequestId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a service request" />
                </SelectTrigger>
                <SelectContent>
                  {availableRequests.map((request: any) => (
                    <SelectItem key={request.id} value={request.id}>
                      {request.ticketNumber} - {request.type.replace('_', ' ')} ({request.customerName})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedRequestId && (
              <div className="p-3 bg-slate-50 rounded-lg">
                <h4 className="font-medium text-sm mb-2">Request Details:</h4>
                {(() => {
                  const selectedRequest = availableRequests.find((r: any) => r.id === selectedRequestId);
                  return selectedRequest ? (
                    <div className="text-sm text-slate-600">
                      <p><strong>Customer:</strong> {selectedRequest.customerName}</p>
                      <p><strong>Type:</strong> {selectedRequest.type.replace('_', ' ')}</p>
                      <p><strong>Priority:</strong> {selectedRequest.priority}</p>
                      <p><strong>Location:</strong> {selectedRequest.currentLocation}</p>
                    </div>
                  ) : null;
                })()}
              </div>
            )}

            <div className="flex space-x-3 pt-4">
              <Button 
                variant="outline" 
                onClick={() => setShowAssignDialog(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleAssignJob}
                disabled={!selectedRequestId || assignJobMutation.isPending}
                className="flex-1"
              >
                {assignJobMutation.isPending ? "Assigning..." : "Assign Job"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}