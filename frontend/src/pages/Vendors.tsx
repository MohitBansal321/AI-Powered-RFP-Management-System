import { useState, useEffect } from 'react';
import { vendorApi } from '../services/api';
import { Plus, Search, Filter } from 'lucide-react';
import VendorCard from '../components/VendorCard';
import VendorForm from '../components/VendorForm';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const Vendors = () => {
  const [vendors, setVendors] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingVendor, setEditingVendor] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadVendors();
  }, []);

  const loadVendors = async () => {
    try {
      const response = await vendorApi.findAll();
      setVendors(response.data);
    } catch (error) {
      console.error('Failed to load vendors', error);
    }
  };

  const handleSubmit = async (data: any) => {
    try {
      if (editingVendor) {
        await vendorApi.update(editingVendor._id, data);
      } else {
        await vendorApi.create(data);
      }
      setShowForm(false);
      setEditingVendor(null);
      loadVendors();
    } catch (error) {
      console.error('Failed to save vendor', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      await vendorApi.delete(id);
      loadVendors();
    } catch (error) {
      console.error('Failed to delete vendor', error);
    }
  };

  const handleEdit = (vendor: any) => {
    setEditingVendor(vendor);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingVendor(null);
  };

  const filteredVendors = vendors.filter(v => 
    v.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    v.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Vendor Directory</h2>
          <p className="text-gray-500 text-sm mt-1">Manage your supplier relationships</p>
        </div>
        {!showForm && (
          <Button
            onClick={() => setShowForm(true)}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Add Vendor
          </Button>
        )}
      </div>

      {!showForm && (
        <div className="flex gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            <Input 
              placeholder="Search vendors..." 
              className="pl-14 py-2.5"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" leftIcon={<Filter className="w-4 h-4" />}>
            Filter
          </Button>
        </div>
      )}

      {showForm && (
        <div className="animate-in slide-in-from-top-4 duration-300">
          <VendorForm
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            initialData={editingVendor}
          />
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredVendors.map((vendor) => (
          <VendorCard
            key={vendor._id}
            vendor={vendor}
            onDelete={handleDelete}
            onEdit={handleEdit}
          />
        ))}
        {filteredVendors.length === 0 && !showForm && (
          <div className="col-span-full text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
            <p className="text-gray-500">No vendors found matching your search.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Vendors;
