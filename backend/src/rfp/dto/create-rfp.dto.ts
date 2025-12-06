import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRfpDto {
  @ApiProperty({
    description: 'The natural language request for the RFP',
    example: 'I need 20 laptops with 16GB RAM. Budget is $40k.',
  })
  @IsString()
  @IsNotEmpty()
  request: string;
}
