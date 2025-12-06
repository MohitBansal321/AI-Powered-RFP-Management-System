import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ProposalService } from './proposal.service';
import { CreateProposalDto } from './dto/create-proposal.dto';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('proposals')
@Controller('proposals')
export class ProposalController {
  constructor(private readonly proposalService: ProposalService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new proposal manually' })
  @ApiResponse({ status: 201, description: 'The proposal has been successfully created.' })
  create(@Body() createProposalDto: CreateProposalDto) {
    return this.proposalService.create(createProposalDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all proposals' })
  @ApiResponse({ status: 200, description: 'Return all proposals.' })
  findAll() {
    return this.proposalService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific proposal by ID' })
  @ApiResponse({ status: 200, description: 'Return the proposal.' })
  @ApiResponse({ status: 404, description: 'Proposal not found.' })
  findOne(@Param('id') id: string) {
    return this.proposalService.findOne(id);
  }

  @Get('rfp/:rfpId')
  @ApiOperation({ summary: 'Get all proposals for a specific RFP' })
  @ApiResponse({ status: 200, description: 'Return all proposals for the RFP.' })
  findByRfpId(@Param('rfpId') rfpId: string) {
    return this.proposalService.findByRfpId(rfpId);
  }

  @Post('check-emails')
  @ApiOperation({ summary: 'Trigger email check for new proposals' })
  @ApiResponse({ status: 200, description: 'Email check triggered successfully.' })
  checkEmails() {
    return this.proposalService.checkAndProcessEmails();
  }

  @Get('compare/:rfpId')
  @ApiOperation({ summary: 'Compare proposals for a specific RFP' })
  @ApiResponse({ status: 200, description: 'Return comparison results.' })
  compare(@Param('rfpId') rfpId: string) {
    return this.proposalService.compareProposals(rfpId);
  }
}
