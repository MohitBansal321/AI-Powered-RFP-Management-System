import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Rfp } from '../../rfp/schemas/rfp.schema';
import { Vendor } from '../../vendor/schemas/vendor.schema';

export type ProposalDocument = Proposal & Document;

@Schema()
export class Proposal {
  @Prop({ type: Types.ObjectId, ref: 'Rfp', required: true })
  rfp: Rfp;

  @Prop({ type: Types.ObjectId, ref: 'Vendor', required: true })
  vendor: Vendor;

  @Prop({ required: true })
  rawContent: string;

  @Prop({ type: Object })
  parsedData: any;

  @Prop()
  score: number;

  @Prop()
  analysis: string;

  @Prop({ default: Date.now })
  receivedAt: Date;
}

export const ProposalSchema = SchemaFactory.createForClass(Proposal);
