import { useState } from 'react';
import { useQuery, useMutation } from '@animaapp/playground-react-sdk';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, Plus, Package, AlertTriangle, Edit2, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import AddProductDialog from '@/components/AddProductDialog';
import EditProductDialog from '@/components/EditProductDialog';

export default function Inventory() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);

  const { data: products, isPending, error } = useQuery('Product', {
    orderBy: { name: 'asc' }
  });

  const { remove, isPending: isDeleting } = useMutation('Product');

  const filteredProducts = products?.filter((product) =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.category.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const handleDeleteProduct = async (productId: string, productName: string) => {
    if (!confirm(`Are you sure you want to delete ${productName}?`)) return;

    try {
      await remove(productId);
      toast({
        title: 'Product Deleted',
        description: 'Product has been removed from inventory.',
      });
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to delete product.',
        variant: 'destructive',
      });
    }
  };

  if (isPending) {
    return (
      <div className="max-w-[1440px] mx-auto px-6 py-8">
        <div className="flex items-center justify-center h-96">
          <div className="text-muted-foreground text-h3">Loading inventory...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-[1440px] mx-auto px-6 py-8">
        <div className="flex items-center justify-center h-96">
          <div className="text-error text-h3">Error loading inventory: {error.message}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-card-foreground text-h1 font-semibold mb-2">Inventory Management</h1>
          <p className="text-muted-foreground text-body font-normal">Track stock, prices, and spare parts</p>
        </div>
        <Button 
          onClick={() => setIsAddDialogOpen(true)}
          className="bg-primary text-primary-foreground hover:bg-primary-hover font-normal"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Product
        </Button>
      </div>

      {/* Search */}
      <Card className="p-6 bg-card border-border mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, SKU, or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-background text-foreground border-input"
          />
        </div>
      </Card>

      {/* Products List */}
      {filteredProducts.length === 0 ? (
        <Card className="p-12 bg-card border-border text-center">
          <div className="max-w-md mx-auto">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Package className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-card-foreground text-h3 font-semibold mb-2">No products found</h3>
            <p className="text-muted-foreground text-body font-normal mb-6">
              {searchQuery ? 'Try adjusting your search criteria' : 'Get started by adding your first product'}
            </p>
            <Button 
              onClick={() => setIsAddDialogOpen(true)}
              className="bg-primary text-primary-foreground hover:bg-primary-hover font-normal"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add New Product
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => {
            const isLowStock = product.stock <= product.lowStockThreshold;

            return (
              <Card key={product.id} className="p-6 bg-card border-border hover:shadow-lg hover:-translate-y-1 transition-all duration-250">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-card-foreground text-h4 font-semibold">{product.name}</h3>
                      {isLowStock && (
                        <Badge className="bg-destructive/10 text-destructive border-destructive/30">
                          Low Stock
                        </Badge>
                      )}
                    </div>
                    <p className="text-muted-foreground text-body-sm font-normal font-mono">{product.sku}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={() => setEditingProduct(product)}
                      className="bg-secondary text-secondary-foreground border-border hover:bg-secondary-hover"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={() => handleDeleteProduct(product.id, product.name)}
                      disabled={isDeleting}
                      className="bg-destructive/10 text-destructive border-destructive/30 hover:bg-destructive/20"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center p-2 bg-muted/30 rounded">
                    <span className="text-muted-foreground text-sm">Stock</span>
                    <span className={`font-bold ${isLowStock ? 'text-destructive' : 'text-foreground'}`}>
                      {product.stock} units
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground text-sm">Selling Price</span>
                    <span className="font-semibold text-success">Rp {product.price.toLocaleString()}</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground text-sm">Cost Price</span>
                    <span className="text-muted-foreground">Rp {product.costPrice.toLocaleString()}</span>
                  </div>

                  <div className="pt-3 border-t border-border flex justify-between items-center">
                    <Badge variant="outline" className="font-normal">
                      {product.category || 'Uncategorized'}
                    </Badge>
                    {isLowStock && (
                      <div className="flex items-center gap-1 text-destructive text-xs">
                        <AlertTriangle className="w-3 h-3" />
                        <span>Restock Needed</span>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <AddProductDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
      />

      {editingProduct && (
        <EditProductDialog
          product={editingProduct}
          open={!!editingProduct}
          onOpenChange={(open) => !open && setEditingProduct(null)}
        />
      )}
    </div>
  );
}
