import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsString } from 'class-validator';

export class SendRfpDto {
  @ApiProperty({
    description: 'List of vendor IDs to send the RFP to',
    example: ['65a123...', '65a456...'],
  })
  @IsArray()
  @IsString({ each: true })
  vendorIds: string[];
}
