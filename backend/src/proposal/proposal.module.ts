import { Module } from '@nestjs/common';
import { ProposalService } from './proposal.service';
import { ProposalController } from './proposal.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Proposal, ProposalSchema } from './schemas/proposal.schema';
import { AiModule } from '../ai/ai.module';
import { EmailModule } from '../email/email.module';
import { VendorModule } from '../vendor/vendor.module';
import { RfpModule } from '../rfp/rfp.module';
import { Rfp, RfpSchema } from '../rfp/schemas/rfp.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Proposal.name, schema: ProposalSchema },
      { name: Rfp.name, schema: RfpSchema },
    ]),
    AiModule,
    EmailModule,
    VendorModule,
    RfpModule,
  ],
  controllers: [ProposalController],
  providers: [ProposalService],
})
export class ProposalModule { }
