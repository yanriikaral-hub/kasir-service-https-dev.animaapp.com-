import { useState } from 'react';
import { useMutation } from '@animaapp/playground-react-sdk';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

interface AddProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AddProductDialog({ open, onOpenChange }: AddProductDialogProps) {
  const { toast } = useToast();
  const { create, isPending } = useMutation('Product');
  
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: '',
    stock: 0,
    price: 0,
    costPrice: 0,
    lowStockThreshold: 5,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.sku || !formData.price) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all required fields.',
        variant: 'destructive',
      });
      return;
    }

    try {
      await create({
        ...formData,
        isActive: true
      });

      toast({
        title: 'Product Added',
        description: 'New product has been added to inventory.',
      });

      setFormData({
        name: '',
        sku: '',
        category: '',
        stock: 0,
        price: 0,
        costPrice: 0,
        lowStockThreshold: 5,
      });
      onOpenChange(false);
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to add product. Please try again.',
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card text-card-foreground border-border">
        <DialogHeader>
          <DialogTitle className="text-card-foreground text-h2 font-semibold">Add New Product</DialogTitle>
          <DialogDescription className="text-muted-foreground text-body font-normal">
            Enter product details to add to inventory.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="prod-name" className="text-foreground text-body-sm font-normal mb-2 block">
              Product Name *
            </Label>
            <Input
              id="prod-name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. iPhone 13 LCD Original"
              className="bg-background text-foreground border-input"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="prod-sku" className="text-foreground text-body-sm font-normal mb-2 block">
                SKU / Code *
              </Label>
              <Input
                id="prod-sku"
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                placeholder="LCD-IP13-ORG"
                className="bg-background text-foreground border-input"
                required
              />
            </div>
            <div>
              <Label htmlFor="prod-category" className="text-foreground text-body-sm font-normal mb-2 block">
                Category
              </Label>
              <Input
                id="prod-category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                placeholder="Sparepart"
                className="bg-background text-foreground border-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="prod-price" className="text-foreground text-body-sm font-normal mb-2 block">
                Selling Price *
              </Label>
              <Input
                id="prod-price"
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                className="bg-background text-foreground border-input"
                required
              />
            </div>
            <div>
              <Label htmlFor="prod-cost" className="text-foreground text-body-sm font-normal mb-2 block">
                Cost Price (Modal)
              </Label>
              <Input
                id="prod-cost"
                type="number"
                value={formData.costPrice}
                onChange={(e) => setFormData({ ...formData, costPrice: Number(e.target.value) })}
                className="bg-background text-foreground border-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="prod-stock" className="text-foreground text-body-sm font-normal mb-2 block">
                Initial Stock
              </Label>
              <Input
                id="prod-stock"
                type="number"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                className="bg-background text-foreground border-input"
              />
            </div>
            <div>
              <Label htmlFor="prod-threshold" className="text-foreground text-body-sm font-normal mb-2 block">
                Low Stock Alert
              </Label>
              <Input
                id="prod-threshold"
                type="number"
                value={formData.lowStockThreshold}
                onChange={(e) => setFormData({ ...formData, lowStockThreshold: Number(e.target.value) })}
                className="bg-background text-foreground border-input"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              disabled={isPending}
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary-hover font-normal"
            >
              {isPending ? 'Adding...' : 'Add Product'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 bg-secondary text-secondary-foreground border-border hover:bg-secondary-hover font-normal"
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
