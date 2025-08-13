import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Download, Plus, Search } from "lucide-react";
import { StatsCard } from "@/components/common/stats-card";
import { InventoryTable } from "@/components/inventory/inventory-table";
import { Package, AlertTriangle, TrendingUp, IndianRupee } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Inventory, InsertInventory } from "@shared/schema";

export default function Inventory() {
  const [filters, setFilters] = useState({
    search: "",
    category: "",
    status: "",
    supplier: "",
  });
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newPart, setNewPart] = useState<Omit<InsertInventory, 'tenantId'>>({
    partNumber: "",
    partName: "",
    category: "",
    currentStock: 0,
    minStock: 0,
    supplier: "",
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: inventoryItems = [], isLoading } = useQuery<Inventory[]>({
    queryKey: ["/api/inventory"],
  });

  const { data: stats } = useQuery<{
    totalParts: number;
    lowStockCount: number;
    partsUsedMonth: number;
    stockValue: number;
  }>({
    queryKey: ["/api/dashboard/stats"],
  });

  const addPartMutation = useMutation({
    mutationFn: async (partData: Omit<InsertInventory, 'tenantId'>) => {
      const token = localStorage.getItem("token");
      
      if (!token || token === 'null' || token === 'undefined') {
        throw new Error("Please login first to add parts to inventory");
      }

      const response = await fetch("/api/inventory", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(partData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (response.status === 401 || response.status === 403) {
          throw new Error("Authentication failed. Please login again.");
        }
        throw new Error(errorData.message || "Failed to add part");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      setShowAddDialog(false);
      setNewPart({
        partNumber: "",
        partName: "",
        category: "",
        currentStock: 0,
        minStock: 0,
        supplier: "",
      });
      toast({
        title: "Success",
        description: "Part added to inventory successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add part to inventory",
        variant: "destructive",
      });
    },
  });

  const handleAddPart = () => {
    if (!newPart.partNumber || !newPart.partName || !newPart.category) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    addPartMutation.mutate(newPart);
  };

  // Filter inventory items
  const filteredItems = inventoryItems.filter((item: Inventory) => {
    if (filters.search && !item.partName.toLowerCase().includes(filters.search.toLowerCase()) &&
        !item.partNumber.toLowerCase().includes(filters.search.toLowerCase())) {
      return false;
    }
    if (filters.category && filters.category !== "all" && item.category !== filters.category) {
      return false;
    }
    if (filters.supplier && filters.supplier !== "all" && (item.supplier || '') !== filters.supplier) {
      return false;
    }
    if (filters.status && filters.status !== "all") {
      const currentStock = item.currentStock || 0;
      const minStock = item.minStock || 0;
      const stockStatus = currentStock <= minStock ? 'low_stock' : 
                         currentStock === 0 ? 'out_of_stock' : 'in_stock';
      if (stockStatus !== filters.status) {
        return false;
      }
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Inventory Management</h2>
          <p className="text-slate-600 mt-1">Track spare parts, stock levels, and usage across all service requests</p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-part">
                <Plus className="h-4 w-4 mr-2" />
                Add Part
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Add New Part to Inventory</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="partNumber">Part Number *</Label>
                    <Input
                      id="partNumber"
                      data-testid="input-part-number"
                      value={newPart.partNumber}
                      onChange={(e) => setNewPart(prev => ({ ...prev, partNumber: e.target.value }))}
                      placeholder="e.g., YM-001"
                    />
                  </div>
                  <div>
                    <Label htmlFor="partName">Part Name *</Label>
                    <Input
                      id="partName"
                      data-testid="input-part-name"
                      value={newPart.partName}
                      onChange={(e) => setNewPart(prev => ({ ...prev, partName: e.target.value }))}
                      placeholder="e.g., Air Filter"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="category">Category *</Label>
                  <Select value={newPart.category} onValueChange={(value) => setNewPart(prev => ({ ...prev, category: value }))}>
                    <SelectTrigger data-testid="select-category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Engine Parts">Engine Parts</SelectItem>
                      <SelectItem value="Hydraulic Parts">Hydraulic Parts</SelectItem>
                      <SelectItem value="Transmission">Transmission</SelectItem>
                      <SelectItem value="Electrical">Electrical</SelectItem>
                      <SelectItem value="Filters & Oils">Filters & Oils</SelectItem>
                      <SelectItem value="Brakes">Brakes</SelectItem>
                      <SelectItem value="Belts & Hoses">Belts & Hoses</SelectItem>
                      <SelectItem value="Cooling System">Cooling System</SelectItem>
                      <SelectItem value="Fuel System">Fuel System</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="currentStock">Current Stock</Label>
                    <Input
                      id="currentStock"
                      type="number"
                      min="0"
                      data-testid="input-current-stock"
                      value={newPart.currentStock || 0}
                      onChange={(e) => setNewPart(prev => ({ ...prev, currentStock: parseInt(e.target.value) || 0 }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="minStock">Minimum Stock</Label>
                    <Input
                      id="minStock"
                      type="number"
                      min="0"
                      data-testid="input-min-stock"
                      value={newPart.minStock || 0}
                      onChange={(e) => setNewPart(prev => ({ ...prev, minStock: parseInt(e.target.value) || 0 }))}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="supplier">Supplier</Label>
                  <Input
                    id="supplier"
                    data-testid="input-supplier"
                    value={newPart.supplier || ''}
                    onChange={(e) => setNewPart(prev => ({ ...prev, supplier: e.target.value }))}
                    placeholder="e.g., Mahindra Parts Co."
                  />
                </div>
                <div className="flex space-x-2 pt-4">
                  <Button 
                    onClick={handleAddPart} 
                    disabled={addPartMutation.isPending}
                    data-testid="button-save-part"
                    className="flex-1"
                  >
                    {addPartMutation.isPending ? "Adding..." : "Add Part"}
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setShowAddDialog(false)}
                    data-testid="button-cancel-add"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Inventory Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatsCard
          title="Total Parts"
          value={stats?.totalParts || 0}
          icon={Package}
          iconColor="bg-blue-100 text-blue-600"
        />
        <StatsCard
          title="Low Stock"
          value={stats?.lowStockCount || 0}
          icon={AlertTriangle}
          iconColor="bg-red-100 text-red-600"
          valueColor="text-red-600"
        />
        <StatsCard
          title="Parts Used (Month)"
          value={stats?.partsUsedMonth || 0}
          icon={TrendingUp}
          iconColor="bg-green-100 text-green-600"
          valueColor="text-green-600"
        />
        <StatsCard
          title="Stock Value"
          value={`₹${((stats?.stockValue || 0) / 100000).toFixed(1)}L`}
          icon={IndianRupee}
          iconColor="bg-amber-100 text-amber-600"
        />
      </div>

      {/* Inventory Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="search">Search Parts</Label>
              <div className="relative">
                <Input
                  id="search"
                  placeholder="Part name, code..."
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  className="pl-10"
                />
                <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              </div>
            </div>
            <div>
              <Label htmlFor="category">Category</Label>
              <Select value={filters.category} onValueChange={(value) => setFilters(prev => ({ ...prev, category: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="Engine Parts">Engine Parts</SelectItem>
                  <SelectItem value="Hydraulic Parts">Hydraulic Parts</SelectItem>
                  <SelectItem value="Transmission">Transmission</SelectItem>
                  <SelectItem value="Electrical">Electrical</SelectItem>
                  <SelectItem value="Filters & Oils">Filters & Oils</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="status">Stock Status</Label>
              <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="All Stock" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Stock</SelectItem>
                  <SelectItem value="in_stock">In Stock</SelectItem>
                  <SelectItem value="low_stock">Low Stock</SelectItem>
                  <SelectItem value="out_of_stock">Out of Stock</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="supplier">Supplier</Label>
              <Select value={filters.supplier} onValueChange={(value) => setFilters(prev => ({ ...prev, supplier: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="All Suppliers" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Suppliers</SelectItem>
                  <SelectItem value="Mahindra OEM">Mahindra OEM</SelectItem>
                  <SelectItem value="Escorts Parts">Escorts Parts</SelectItem>
                  <SelectItem value="Universal Parts Co.">Universal Parts Co.</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Inventory Table */}
      <InventoryTable items={filteredItems} isLoading={isLoading} />
    </div>
  );
}
