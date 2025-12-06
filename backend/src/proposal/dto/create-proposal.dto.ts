import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProposalDto {
  @ApiProperty({ description: 'The ID of the RFP this proposal is for' })
  @IsString()
  @IsNotEmpty()
  rfpId: string;

  @ApiProperty({ description: 'The ID of the vendor submitting the proposal' })
  @IsString()
  @IsNotEmpty()
  vendorId: string;

  @ApiProperty({
    description: 'The raw email content or text of the proposal',
    example: 'We can supply the laptops for $1800 each with 3 years warranty.',
  })
  @IsString()
  @IsNotEmpty()
  rawContent: string;
}
