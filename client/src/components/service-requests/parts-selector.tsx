import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Check, ChevronsUpDown, Plus, Minus, Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface Part {
  id: string;
  part_number: string;
  part_name: string;
  category: string;
  current_stock: number;
}

interface SelectedPart {
  partId: string;
  partNumber: string;
  partName: string;
  quantity: number;
}

interface PartsSelectorProps {
  selectedParts: SelectedPart[];
  onPartsChange: (parts: SelectedPart[]) => void;
  disabled?: boolean;
}

export function PartsSelector({ selectedParts, onPartsChange, disabled = false }: PartsSelectorProps) {
  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  const { data: inventory = [] } = useQuery<Part[]>({
    queryKey: ["/api/inventory"],
  });

  // Filter inventory based on search
  const filteredInventory = inventory.filter(part =>
    part.part_name.toLowerCase().includes(searchValue.toLowerCase()) ||
    part.part_number.toLowerCase().includes(searchValue.toLowerCase()) ||
    part.category.toLowerCase().includes(searchValue.toLowerCase())
  );

  const addPart = (part: Part) => {
    const existingPartIndex = selectedParts.findIndex(p => p.partId === part.id);
    
    if (existingPartIndex >= 0) {
      // Increase quantity if part already selected
      const updatedParts = [...selectedParts];
      updatedParts[existingPartIndex].quantity += 1;
      onPartsChange(updatedParts);
    } else {
      // Add new part
      const newPart: SelectedPart = {
        partId: part.id,
        partNumber: part.part_number,
        partName: part.part_name,
        quantity: 1
      };
      onPartsChange([...selectedParts, newPart]);
    }
    setOpen(false);
    setSearchValue("");
  };

  const updateQuantity = (partId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      // Remove part if quantity is 0 or less
      onPartsChange(selectedParts.filter(p => p.partId !== partId));
    } else {
      // Update quantity
      const updatedParts = selectedParts.map(p =>
        p.partId === partId ? { ...p, quantity: newQuantity } : p
      );
      onPartsChange(updatedParts);
    }
  };

  const removePart = (partId: string) => {
    onPartsChange(selectedParts.filter(p => p.partId !== partId));
  };

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="parts-selector">Spare Parts Required</Label>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={open}
              className="w-full justify-between"
              disabled={disabled}
            >
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4" />
                Search parts by name, code, or category...
              </div>
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-full p-0" style={{ width: "var(--radix-popover-trigger-width)" }}>
            <Command>
              <CommandInput 
                placeholder="Search parts..." 
                value={searchValue}
                onValueChange={setSearchValue}
              />
              <CommandEmpty>No parts found.</CommandEmpty>
              <CommandList className="max-h-[300px]">
                <CommandGroup>
                  {filteredInventory.map((part) => (
                    <CommandItem
                      key={part.id}
                      value={`${part.part_name} ${part.part_number} ${part.category}`}
                      onSelect={() => addPart(part)}
                      className="cursor-pointer"
                    >
                      <div className="flex items-center justify-between w-full">
                        <div className="flex-1">
                          <div className="font-medium">{part.part_name}</div>
                          <div className="text-sm text-muted-foreground">
                            {part.part_number} • {part.category}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            Stock: {part.current_stock}
                          </Badge>
                          <Check
                            className={cn(
                              "ml-2 h-4 w-4",
                              selectedParts.some(p => p.partId === part.id)
                                ? "opacity-100"
                                : "opacity-0"
                            )}
                          />
                        </div>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>

      {/* Selected Parts Display */}
      {selectedParts.length > 0 && (
        <div className="space-y-2">
          <Label>Selected Parts ({selectedParts.length})</Label>
          <div className="space-y-2 max-h-[200px] overflow-y-auto">
            {selectedParts.map((part) => (
              <Card key={part.partId} className="p-3">
                <CardContent className="p-0">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="font-medium text-sm">{part.partName}</div>
                      <div className="text-xs text-muted-foreground">{part.partNumber}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateQuantity(part.partId, part.quantity - 1)}
                        disabled={disabled}
                        className="h-8 w-8 p-0"
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="text-sm font-medium w-8 text-center">
                        {part.quantity}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateQuantity(part.partId, part.quantity + 1)}
                        disabled={disabled}
                        className="h-8 w-8 p-0"
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => removePart(part.partId)}
                        disabled={disabled}
                        className="h-8 w-8 p-0 ml-2"
                      >
                        ×
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}