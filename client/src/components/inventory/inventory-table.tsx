import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface InventoryTableProps {
  items: any[];
  isLoading: boolean;
}

const getStockStatus = (currentStock: number, minStock: number) => {
  if (currentStock === 0) {
    return { label: "Out of Stock", variant: "destructive" as const };
  } else if (currentStock <= minStock) {
    return { label: "Low Stock", variant: "secondary" as const };
  } else {
    return { label: "In Stock", variant: "default" as const };
  }
};

export function InventoryTable({ items, isLoading }: InventoryTableProps) {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-slate-200 rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (items.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-slate-600">No inventory items found.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Part Code</TableHead>
              <TableHead>Part Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Current Stock</TableHead>
              <TableHead>Min Stock</TableHead>
              <TableHead>Unit Price</TableHead>
              <TableHead>Supplier</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => {
              const stockStatus = getStockStatus(item.currentStock, item.minStock);
              return (
                <TableRow key={item.id}>
                  <TableCell>
                    <span className="font-mono text-sm font-semibold">{item.partCode}</span>
                  </TableCell>
                  <TableCell>
                    <span className="font-medium text-slate-900">{item.partName}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-slate-600">{item.category}</span>
                  </TableCell>
                  <TableCell>
                    <span className={`text-sm font-medium ${item.currentStock <= item.minStock ? 'text-red-600' : ''}`}>
                      {item.currentStock}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-slate-600">{item.minStock}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm font-medium">₹{Number(item.unitPrice).toLocaleString()}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-slate-600">{item.supplier}</span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={stockStatus.variant}>{stockStatus.label}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Button variant="ghost" size="sm">
                        Edit
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className={item.currentStock <= item.minStock ? 'text-red-600 hover:text-red-700' : 'text-blue-600 hover:text-blue-700'}
                      >
                        {item.currentStock <= item.minStock ? 'Urgent Restock' : 'Restock'}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
