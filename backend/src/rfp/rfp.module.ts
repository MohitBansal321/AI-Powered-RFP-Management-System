import { Module } from '@nestjs/common';
import { RfpService } from './rfp.service';
import { RfpController } from './rfp.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Rfp, RfpSchema } from './schemas/rfp.schema';
import { Vendor, VendorSchema } from '../vendor/schemas/vendor.schema';
import { AiModule } from '../ai/ai.module';
import { EmailModule } from '../email/email.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Rfp.name, schema: RfpSchema },
      { name: Vendor.name, schema: VendorSchema },
    ]),
    AiModule,
    EmailModule,
  ],
  controllers: [RfpController],
  providers: [RfpService],
  exports: [RfpService],
})
export class RfpModule {}
