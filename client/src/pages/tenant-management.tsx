import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Building2, Plus, Users, Calendar, Phone, Mail, Trash2, Edit2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

interface Tenant {
  id: string;
  name: string;
  domain: string;
  contactPerson: string;
  contactPhone: string;
  contactEmail: string;
  address: string;
  isActive: boolean;
  createdAt: string;
  userCount?: number;
}

export default function TenantManagement() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [tenantToDelete, setTenantToDelete] = useState<Tenant | null>(null);
  const [tenantToEdit, setTenantToEdit] = useState<Tenant | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    domain: "",
    contactPerson: "",
    contactPhone: "",
    contactEmail: "",
    address: "",
    adminUsername: "admin",
    adminPassword: "",
  });
  const [editFormData, setEditFormData] = useState({
    name: "",
    domain: "",
    contactPerson: "",
    contactPhone: "",
    contactEmail: "",
    address: "",
  });

  const { toast } = useToast();

  const { data: tenants = [], isLoading } = useQuery<Tenant[]>({
    queryKey: ["/api/tenants/all"],
  });

  const createTenantMutation = useMutation({
    mutationFn: async (data: any) => {
      const token = localStorage.getItem("authToken");
      if (!token) {
        throw new Error("Authentication required");
      }
      
      const response = await fetch("/api/tenants", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to create tenant");
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/tenants/all"] });
      setIsDialogOpen(false);
      setFormData({
        name: "",
        domain: "",
        contactPerson: "",
        contactPhone: "",
        contactEmail: "",
        address: "",
        adminUsername: "admin",
        adminPassword: "",
      });
      toast({
        title: "Success",
        description: `New dealer created successfully! Admin login: ${data.adminCredentials?.username} @ ${data.adminCredentials?.domain}`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create dealer",
        variant: "destructive",
      });
    },
  });

  const updateTenantMutation = useMutation({
    mutationFn: async (data: { id: string } & Partial<Tenant>) => {
      const token = localStorage.getItem("authToken");
      if (!token) {
        throw new Error("Authentication required");
      }
      
      const response = await fetch(`/api/tenants/${data.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update tenant");
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tenants/all"] });
      setIsEditDialogOpen(false);
      setTenantToEdit(null);
      toast({
        title: "Success",
        description: "Dealer updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update dealer",
        variant: "destructive",
      });
    },
  });

  const deleteTenantMutation = useMutation({
    mutationFn: async (tenantId: string) => {
      const token = localStorage.getItem("authToken");
      if (!token) {
        throw new Error("Authentication required");
      }
      
      const response = await fetch(`/api/tenants/${tenantId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to delete tenant");
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tenants/all"] });
      toast({
        title: "Success",
        description: "Dealer deleted successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.domain || !formData.contactPerson || !formData.adminPassword) {
      toast({
        title: "Error",
        description: "Please fill in all required fields including admin password",
        variant: "destructive",
      });
      return;
    }
    createTenantMutation.mutate(formData);
  };

  const handleDeleteTenant = () => {
    if (tenantToDelete && deleteConfirmation === tenantToDelete.name) {
      deleteTenantMutation.mutate(tenantToDelete.id);
      setTenantToDelete(null);
      setDeleteConfirmation("");
    }
  };

  const openDeleteDialog = (tenant: Tenant) => {
    setTenantToDelete(tenant);
    setDeleteConfirmation("");
  };

  const openEditDialog = (tenant: Tenant) => {
    setTenantToEdit(tenant);
    setEditFormData({
      name: tenant.name,
      domain: tenant.domain,
      contactPerson: tenant.contactPerson,
      contactPhone: tenant.contactPhone,
      contactEmail: tenant.contactEmail,
      address: tenant.address,
    });
    setIsEditDialogOpen(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editFormData.name || !editFormData.domain || !editFormData.contactPerson) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }
    if (tenantToEdit) {
      updateTenantMutation.mutate({
        id: tenantToEdit.id,
        ...editFormData,
      });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Dealer Management</h2>
          <p className="text-slate-600 mt-1">Manage dealers and their information</p>
        </div>
        <div className="animate-pulse space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-6 border border-slate-200">
              <div className="h-16"></div>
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
          <h2 className="text-2xl font-bold text-slate-900">Dealer Management</h2>
          <p className="text-slate-600 mt-1">Manage dealers and their information</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90">
              <Plus className="h-4 w-4 mr-2" />
              Add New Dealer
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create New Dealer</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Dealer Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter dealer name"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="domain">Domain *</Label>
                <Input
                  id="domain"
                  value={formData.domain}
                  onChange={(e) => setFormData(prev => ({ ...prev, domain: e.target.value }))}
                  placeholder="dealer-domain.com"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="contactPerson">Contact Person *</Label>
                <Input
                  id="contactPerson"
                  value={formData.contactPerson}
                  onChange={(e) => setFormData(prev => ({ ...prev, contactPerson: e.target.value }))}
                  placeholder="Contact person name"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="contactPhone">Phone Number</Label>
                <Input
                  id="contactPhone"
                  value={formData.contactPhone}
                  onChange={(e) => setFormData(prev => ({ ...prev, contactPhone: e.target.value }))}
                  placeholder="+1 (555) 123-4567"
                />
              </div>
              
              <div>
                <Label htmlFor="contactEmail">Email Address</Label>
                <Input
                  id="contactEmail"
                  type="email"
                  value={formData.contactEmail}
                  onChange={(e) => setFormData(prev => ({ ...prev, contactEmail: e.target.value }))}
                  placeholder="contact@dealer.com"
                />
              </div>
              
              <div>
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="Enter full address"
                  rows={3}
                />
              </div>

              {/* Admin User Credentials Section */}
              <div className="border-t pt-4 mt-6">
                <h4 className="text-lg font-semibold text-slate-900 mb-4">Admin User Setup</h4>
                
                <div>
                  <Label htmlFor="adminUsername">Admin Username *</Label>
                  <Input
                    id="adminUsername"
                    value={formData.adminUsername}
                    onChange={(e) => setFormData(prev => ({ ...prev, adminUsername: e.target.value }))}
                    placeholder="admin"
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="adminPassword">Admin Password *</Label>
                  <Input
                    id="adminPassword"
                    type="password"
                    value={formData.adminPassword}
                    onChange={(e) => setFormData(prev => ({ ...prev, adminPassword: e.target.value }))}
                    placeholder="Enter secure password"
                    required
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createTenantMutation.isPending}>
                  {createTenantMutation.isPending ? "Creating..." : "Create Dealer"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Dealers</p>
                <p className="text-2xl font-bold text-slate-900">{tenants.length}</p>
              </div>
              <Building2 className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Active Dealers</p>
                <p className="text-2xl font-bold text-green-600">
                  {tenants.filter(t => t.isActive !== false).length}
                </p>
              </div>
              <Users className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">This Month</p>
                <p className="text-2xl font-bold text-blue-600">
                  {tenants.filter(t => {
                    const created = new Date(t.createdAt);
                    const now = new Date();
                    return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
                  }).length}
                </p>
              </div>
              <Calendar className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Users</p>
                <p className="text-2xl font-bold text-purple-600">
                  {tenants.reduce((sum, t) => sum + (t.userCount || 0), 0)}
                </p>
              </div>
              <Users className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Dealers Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Dealers</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Dealer Name</TableHead>
                  <TableHead>Domain</TableHead>
                  <TableHead>Contact Person</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Users</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tenants.map((tenant) => (
                  <TableRow key={tenant.id}>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                          <span className="text-white font-bold text-sm">
                            {tenant.name.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{tenant.name}</p>
                          <p className="text-sm text-slate-500">{tenant.address}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <code className="text-sm bg-slate-100 px-2 py-1 rounded">
                        {tenant.domain}
                      </code>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{tenant.contactPerson}</p>
                        {tenant.contactEmail && (
                          <p className="text-sm text-slate-500 flex items-center">
                            <Mail className="h-3 w-3 mr-1" />
                            {tenant.contactEmail}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {tenant.contactPhone && (
                        <p className="text-sm flex items-center">
                          <Phone className="h-3 w-3 mr-1" />
                          {tenant.contactPhone}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={tenant.isActive !== false ? "default" : "secondary"}>
                        {tenant.isActive !== false ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-slate-600">
                        {formatDate(tenant.createdAt)}
                      </p>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm font-medium">
                        {tenant.userCount || 0}
                      </p>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                          onClick={() => openEditDialog(tenant)}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          disabled={deleteTenantMutation.isPending}
                          onClick={() => openDeleteDialog(tenant)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          
          {tenants.length === 0 && (
            <div className="text-center py-12">
              <Building2 className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-600">No dealers found</p>
              <p className="text-sm text-slate-400">Create your first dealer to get started</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Dealer Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Dealer</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div>
              <Label htmlFor="editName">Dealer Name *</Label>
              <Input
                id="editName"
                value={editFormData.name}
                onChange={(e) => setEditFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter dealer name"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="editDomain">Domain *</Label>
              <Input
                id="editDomain"
                value={editFormData.domain}
                onChange={(e) => setEditFormData(prev => ({ ...prev, domain: e.target.value }))}
                placeholder="dealer-domain.com"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="editContactPerson">Contact Person *</Label>
              <Input
                id="editContactPerson"
                value={editFormData.contactPerson}
                onChange={(e) => setEditFormData(prev => ({ ...prev, contactPerson: e.target.value }))}
                placeholder="Contact person name"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="editContactPhone">Phone Number</Label>
              <Input
                id="editContactPhone"
                value={editFormData.contactPhone}
                onChange={(e) => setEditFormData(prev => ({ ...prev, contactPhone: e.target.value }))}
                placeholder="+1 (555) 123-4567"
              />
            </div>
            
            <div>
              <Label htmlFor="editContactEmail">Email Address</Label>
              <Input
                id="editContactEmail"
                type="email"
                value={editFormData.contactEmail}
                onChange={(e) => setEditFormData(prev => ({ ...prev, contactEmail: e.target.value }))}
                placeholder="contact@dealer.com"
              />
            </div>
            
            <div>
              <Label htmlFor="editAddress">Address</Label>
              <Textarea
                id="editAddress"
                value={editFormData.address}
                onChange={(e) => setEditFormData(prev => ({ ...prev, address: e.target.value }))}
                placeholder="Enter full address"
                rows={3}
              />
            </div>
            
            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={updateTenantMutation.isPending}>
                {updateTenantMutation.isPending ? "Updating..." : "Update Dealer"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!tenantToDelete} onOpenChange={() => {
        setTenantToDelete(null);
        setDeleteConfirmation("");
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-red-600">⚠️ Permanently Delete Dealer</AlertDialogTitle>
            <AlertDialogDescription>
              <div className="space-y-4">
                <p>
                  You are about to permanently delete <strong>"{tenantToDelete?.name}"</strong> and ALL associated data including:
                </p>
                <ul className="list-disc list-inside text-sm space-y-1 ml-4">
                  <li>All user accounts and credentials</li>
                  <li>Customer records and contact information</li>
                  <li>Vehicle registrations and service history</li>
                  <li>Service requests and job cards</li>
                  <li>Inventory and parts data</li>
                  <li>Employee evaluations and logs</li>
                  <li>All uploaded files and media</li>
                </ul>
                <p className="font-semibold text-red-600">
                  This action cannot be undone and will result in complete data loss for this dealer.
                </p>
                <div className="mt-4">
                  <Label htmlFor="confirmDelete" className="text-sm font-medium">
                    Type the dealer name <span className="font-mono bg-slate-100 px-1 rounded">"{tenantToDelete?.name}"</span> to confirm deletion:
                  </Label>
                  <Input
                    id="confirmDelete"
                    type="text"
                    value={deleteConfirmation}
                    onChange={(e) => setDeleteConfirmation(e.target.value)}
                    placeholder={`Type "${tenantToDelete?.name}" here`}
                    className="mt-2"
                  />
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => {
              setTenantToDelete(null);
              setDeleteConfirmation("");
            }}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteTenant}
              disabled={deleteConfirmation !== tenantToDelete?.name || deleteTenantMutation.isPending}
              className="bg-red-600 hover:bg-red-700 disabled:bg-slate-300"
            >
              {deleteTenantMutation.isPending ? "Deleting..." : "Delete Dealer Permanently"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}