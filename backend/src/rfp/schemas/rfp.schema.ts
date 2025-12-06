import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Vendor } from '../../vendor/schemas/vendor.schema';

export type RfpDocument = Rfp & Document;

@Schema()
export class Rfp {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  originalRequest: string;

  @Prop({ type: Object })
  structuredData: any;

  @Prop({ default: 'Draft' })
  status: string;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Vendor' }] })
  vendors: Vendor[];

  @Prop({ default: Date.now })
  createdAt: Date;

  @Prop({ type: [String], default: [] })
  messageIds: string[];

  @Prop({ type: Date })
  lastSentAt: Date;

  @Prop({ type: Object })
  comparisonAnalysis: any;
}

export const RfpSchema = SchemaFactory.createForClass(Rfp);
