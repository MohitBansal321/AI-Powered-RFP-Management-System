import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateVendorDto } from './dto/create-vendor.dto';
import { Vendor, VendorDocument } from './schemas/vendor.schema';

@Injectable()
export class VendorService {
  constructor(@InjectModel(Vendor.name) private vendorModel: Model<VendorDocument>) {}

  async create(createVendorDto: CreateVendorDto): Promise<Vendor> {
    const createdVendor = new this.vendorModel(createVendorDto);
    return createdVendor.save();
  }

  async findAll(): Promise<Vendor[]> {
    return this.vendorModel.find().exec();
  }

  async findOne(id: string): Promise<Vendor | null> {
    return this.vendorModel.findById(id).exec();
  }

  async update(id: string, updateVendorDto: CreateVendorDto): Promise<Vendor | null> {
    return this.vendorModel.findByIdAndUpdate(id, updateVendorDto, { new: true }).exec();
  }

  async remove(id: string): Promise<Vendor | null> {
    return this.vendorModel.findByIdAndDelete(id).exec();
  }

  async findByEmail(email: string): Promise<Vendor | null> {
    return this.vendorModel.findOne({ email }).exec();
  }
}
