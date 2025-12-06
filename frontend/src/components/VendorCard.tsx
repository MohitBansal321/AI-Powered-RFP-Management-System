import React from 'react';
import { Trash2, Mail, Phone, MapPin, Edit } from 'lucide-react';

interface Vendor {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
}

interface VendorCardProps {
  vendor: Vendor;
  onDelete: (id: string) => void;
  onEdit?: (vendor: Vendor) => void;
}

const VendorCard: React.FC<VendorCardProps> = ({ vendor, onDelete, onEdit }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold text-lg">
          {vendor.name.charAt(0).toUpperCase()}
        </div>
        <div className="flex gap-2">
          {onEdit && (
            <button
              onClick={() => onEdit(vendor)}
              className="text-gray-400 hover:text-indigo-500 transition-colors"
            >
              <Edit className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => onDelete(vendor._id)}
            className="text-gray-400 hover:text-red-500 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{vendor.name}</h3>
      <div className="space-y-2 text-sm text-gray-500">
        <div className="flex items-center gap-2">
          <Mail className="w-4 h-4" />
          {vendor.email}
        </div>
        {vendor.phone && (
          <div className="flex items-center gap-2">
            <Phone className="w-4 h-4" />
            {vendor.phone}
          </div>
        )}
        {vendor.address && (
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            {vendor.address}
          </div>
        )}
      </div>
    </div>
  );
};

export default VendorCard;
