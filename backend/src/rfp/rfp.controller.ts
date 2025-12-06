import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { RfpService } from './rfp.service';
import { CreateRfpDto } from './dto/create-rfp.dto';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

import { SendRfpDto } from './dto/send-rfp.dto';

@ApiTags('rfps')
@Controller('rfps')
export class RfpController {
  constructor(private readonly rfpService: RfpService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new RFP from natural language' })
  @ApiResponse({ status: 201, description: 'The RFP has been successfully created.' })
  create(@Body() createRfpDto: CreateRfpDto) {
    return this.rfpService.create(createRfpDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all RFPs' })
  @ApiResponse({ status: 200, description: 'Return all RFPs.' })
  findAll() {
    return this.rfpService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific RFP by ID' })
  @ApiResponse({ status: 200, description: 'Return the RFP.' })
  @ApiResponse({ status: 404, description: 'RFP not found.' })
  findOne(@Param('id') id: string) {
    return this.rfpService.findOne(id);
  }

  @Post(':id/send')
  @ApiOperation({ summary: 'Send RFP to vendors' })
  @ApiResponse({ status: 200, description: 'RFP sent successfully.' })
  send(@Param('id') id: string, @Body() sendRfpDto: SendRfpDto) {
    return this.rfpService.sendToVendors(id, sendRfpDto.vendorIds);
  }
}
