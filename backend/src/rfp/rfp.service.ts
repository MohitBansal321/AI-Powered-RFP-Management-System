import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateRfpDto } from './dto/create-rfp.dto';
import { Rfp, RfpDocument } from './schemas/rfp.schema';
import { Vendor, VendorDocument } from '../vendor/schemas/vendor.schema';
import { AiService } from '../ai/ai.service';

import { EmailService } from '../email/email.service';

@Injectable()
export class RfpService {
  constructor(
    @InjectModel(Rfp.name) private rfpModel: Model<RfpDocument>,
    @InjectModel(Vendor.name) private vendorModel: Model<VendorDocument>,
    private aiService: AiService,
    private emailService: EmailService,
  ) { }

  async create(createRfpDto: CreateRfpDto): Promise<Rfp> {
    const structuredData = await this.aiService.parseRfpRequest(createRfpDto.request);
    console.log(structuredData);
    const rfp = new this.rfpModel({
      title: structuredData.title || 'Untitled RFP',
      originalRequest: createRfpDto.request,
      structuredData: structuredData,
      status: 'Draft',
    });

    return rfp.save();
  }

  async findAll(): Promise<Rfp[]> {
    return this.rfpModel.find().populate('vendors').exec();
  }

  async findOne(id: string): Promise<Rfp | null> {
    return this.rfpModel.findById(id).populate('vendors').exec();
  }

  async sendToVendors(id: string, vendorIds: string[]): Promise<any> {
    const rfp = await this.rfpModel.findById(id).exec();
    if (!rfp) {
      throw new Error('RFP not found');
    }

    // Identify new vendors
    const currentVendorIds = rfp.vendors.map((v: any) => v.toString());
    const newVendorIds = vendorIds.filter(id => !currentVendorIds.includes(id));

    if (newVendorIds.length === 0) {
      return { message: 'No new vendors to send to.', rfp };
    }

    // Update the RFP status
    rfp.status = 'Sent';
    rfp.lastSentAt = new Date();
    
    // Update vendors list (merge existing and new, ensure uniqueness)
    const updatedVendorIds = [...new Set([...currentVendorIds, ...newVendorIds])];
    rfp.vendors = updatedVendorIds as any;
    
    await rfp.save();

    const { structuredData } = rfp;

    // Format items rows for HTML table
    const itemsRows = structuredData.items
      ? structuredData.items.map((item: any) => `
        <tr>
          <td style="padding: 10px; border-bottom: 1px solid #ddd;">${item.name}</td>
          <td style="padding: 10px; border-bottom: 1px solid #ddd;">${item.quantity}</td>
          <td style="padding: 10px; border-bottom: 1px solid #ddd;">${item.specs}</td>
        </tr>
      `).join('')
      : '<tr><td colspan="3" style="padding: 10px;">No specific items listed.</td></tr>';

    // Format requirements list for HTML
    const requirementsList = structuredData.requirements
      ? structuredData.requirements.map((req: string) => `<li style="margin-bottom: 5px;">${req}</li>`).join('')
      : '<li>No additional requirements specified.</li>';

    const subject = `RFP Invitation: ${rfp.title}`;

    const htmlBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
        <div style="background-color: #0056b3; color: white; padding: 20px; text-align: center;">
          <h1 style="margin: 0; font-size: 24px;">Request for Proposal</h1>
        </div>
        <div style="padding: 20px; color: #333;">
          <p>Dear Vendor,</p>
          <p>We are pleased to invite you to submit a proposal for the following requirement:</p>
          
          <h2 style="color: #0056b3; border-bottom: 2px solid #eee; padding-bottom: 10px; margin-top: 0;">${rfp.title}</h2>
          
          <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #555; font-size: 16px;">Description</h3>
            <p style="margin-bottom: 0; line-height: 1.5;">${rfp.originalRequest}</p>
          </div>

          <h3 style="color: #555; font-size: 18px;">Items Required</h3>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 14px;">
            <thead>
              <tr style="background-color: #eee;">
                <th style="padding: 10px; text-align: left; border-bottom: 1px solid #ddd;">Item</th>
                <th style="padding: 10px; text-align: left; border-bottom: 1px solid #ddd;">Quantity</th>
                <th style="padding: 10px; text-align: left; border-bottom: 1px solid #ddd;">Specifications</th>
              </tr>
            </thead>
            <tbody>
              ${itemsRows}
            </tbody>
          </table>

          <div style="background-color: #f0f8ff; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
            <p style="margin: 5px 0;"><strong>Budget:</strong> ${structuredData.budget || 'Negotiable'}</p>
            <p style="margin: 5px 0;"><strong>Deadline:</strong> ${structuredData.deadline || 'ASAP'}</p>
          </div>

          <h3 style="color: #555; font-size: 18px;">Additional Requirements</h3>
          <ul style="padding-left: 20px;">
            ${requirementsList}
          </ul>

          <p style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">Please review the details and reply to this email with your formal proposal.</p>
          
          <p>Best regards,<br><strong>Procurement Team</strong></p>
        </div>
        <div style="background-color: #f1f1f1; padding: 10px; text-align: center; font-size: 12px; color: #777;">
          &copy; ${new Date().getFullYear()} Procurement System. All rights reserved.
        </div>
      </div>
    `;

    // Plain text fallback
    const textBody = `
      RFP Invitation: ${rfp.title}
      
      Dear Vendor,
      
      We are inviting you to submit a proposal for: ${rfp.title}
      
      Description:
      ${rfp.originalRequest}
      
      Please check the HTML version of this email for full details including items table and requirements.
      
      Regards,
      Procurement Team
    `;

    // Fetch vendor details for NEW vendors only
    const vendors = await this.vendorModel.find({ _id: { $in: newVendorIds } }).exec();

    // Send emails to each vendor and capture Message-IDs
    const sentMessageIds: string[] = [];

    const emailPromises = vendors.map(async (vendor) => {
      if (vendor.email) {
        const info = await this.emailService.sendEmail(vendor.email, subject, textBody, htmlBody);
        if (info.messageId) {
          sentMessageIds.push(info.messageId);
        }
        return info;
      }
      return Promise.resolve();
    });

    await Promise.all(emailPromises);

    // Store the Message-IDs in the RFP document
    if (sentMessageIds.length > 0) {
      rfp.messageIds = [...(rfp.messageIds || []), ...sentMessageIds];
      await rfp.save();
    }

    return { message: `RFP sent to ${newVendorIds.length} new vendors`, rfp };
  }
}
