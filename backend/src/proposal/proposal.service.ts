import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateProposalDto } from './dto/create-proposal.dto';
import { Proposal, ProposalDocument } from './schemas/proposal.schema';
import { AiService } from '../ai/ai.service';
import { EmailService } from '../email/email.service';
import { VendorService } from '../vendor/vendor.service';
import { Rfp, RfpDocument } from '../rfp/schemas/rfp.schema';
import { RfpService } from '../rfp/rfp.service';

@Injectable()
export class ProposalService {
  private readonly logger = new Logger(ProposalService.name);

  constructor(
    @InjectModel(Proposal.name) private proposalModel: Model<ProposalDocument>,
    @InjectModel(Rfp.name) private rfpModel: Model<RfpDocument>,
    private aiService: AiService,
    private emailService: EmailService,
    private vendorService: VendorService,
    private rfpService: RfpService,
  ) { }

  async create(createProposalDto: CreateProposalDto): Promise<Proposal> {
    const parsedData = await this.aiService.parseProposal(createProposalDto.rawContent);

    const proposal = new this.proposalModel({
      rfp: createProposalDto.rfpId,
      vendor: createProposalDto.vendorId,
      rawContent: createProposalDto.rawContent,
      parsedData: parsedData,
    });

    return proposal.save();
  }

  async findAll(): Promise<Proposal[]> {
    return this.proposalModel.find().populate('rfp').populate('vendor').exec();
  }

  async findOne(id: string): Promise<Proposal | null> {
    return this.proposalModel.findById(id).populate('rfp').populate('vendor').exec();
  }

  async findByRfpId(rfpId: string): Promise<Proposal[]> {
    return this.proposalModel.find({ rfp: rfpId }).populate('vendor').exec();
  }

  @Cron(CronExpression.EVERY_MINUTE)
  async checkAndProcessEmails() {
    this.logger.log('Checking for new emails...');
    // Optimize: Fetch all unseen emails and filter by headers/subject locally
    const emails = await this.emailService.checkEmails(['UNSEEN', ['SUBJECT', 'RFP']]);
    this.logger.log(`Found ${emails.length} new proposal emails`);
    this.logger.log(emails);
    await Promise.all(
      emails.map(async (email) => {
        try {
          this.logger.log(`Processing email from ${email.from}: ${email.subject}`);

          if (!email.subject) {
            this.logger.warn(`Email from ${email.from} has no subject. Skipping.`);
            return;
          }

          // Try to find RFP by Message-ID (In-Reply-To or References)
          let rfp: any = null;
          const messageIdsToCheck: string[] = [];

          if (email.inReplyTo) {
            console.log(email.inReplyTo);
            messageIdsToCheck.push(email.inReplyTo);
          }

          if (email.references) {
            if (Array.isArray(email.references)) {
              messageIdsToCheck.push(...email.references);
            } else if (typeof email.references === 'string') {
              messageIdsToCheck.push(email.references);
            }
          }

          if (messageIdsToCheck.length > 0) {
            rfp = await this.rfpModel.findOne({ messageIds: { $in: messageIdsToCheck } });
          }

          // Fallback: Extract RFP ID from subject: [ID:xxxxxxxx]
          if (!rfp) {
            const rfpIdMatch = email.subject.match(/\[ID:([a-f0-9]+)\]/i);
            if (rfpIdMatch) {
              const rfpId = rfpIdMatch[1];
              rfp = await this.rfpService.findOne(rfpId);
            }
          }

          if (!rfp) {
            this.logger.warn(`No matching RFP found for email: ${email.subject}`);
            return;
          }

          const rfpId = rfp._id.toString();

          // Find Vendor by email
          // Extract email address from "Name <email@example.com>" format if needed
          const emailAddressMatch = email.from.match(/<(.+)>/);
          const emailAddress = emailAddressMatch ? emailAddressMatch[1] : email.from;

          let vendor = await this.vendorService.findByEmail(emailAddress);

          if (!vendor) {
            this.logger.log(`Vendor not found for email ${emailAddress}, creating new vendor...`);
            // Create a new vendor if not found
            // We might want to parse the name from the email "From" field
            const nameMatch = email.from.match(/^([^<]+)/);
            const vendorName = nameMatch ? nameMatch[1].trim() : 'Unknown Vendor';

            vendor = await this.vendorService.create({
              name: vendorName,
              email: emailAddress,
              // contactPerson and categories are not in CreateVendorDto
              // phone: '', 
            });
          }

          // Parse Proposal Content using AI
          const parsedData = await this.aiService.parseProposal(email.text);

          // Create Proposal
          await this.create({
            rfpId: rfpId,
            vendorId: (vendor as any)._id.toString(),
            rawContent: email.text,
          });

          this.logger.log(`Created proposal for RFP ${rfpId} from vendor ${vendor.name}`);
        } catch (error) {
          this.logger.error(`Error processing email ${email.subject}:`, error);
        }
      }),
    );
  }

  async compareProposals(rfpId: string) {
    const rfp = await this.rfpService.findOne(rfpId);
    const proposals = await this.proposalModel.find({ rfp: rfpId }).populate('vendor').exec();

    if (!rfp || proposals.length === 0) {
      return { error: 'RFP not found or no proposals received' };
    }

    const analysis = await this.aiService.compareProposals(rfp.structuredData, proposals.map(p => ({
      vendor: p.vendor.name,
      ...p.parsedData
    })));

    // Save analysis to RFP
    // Save analysis to RFP
    await this.rfpModel.findByIdAndUpdate(rfpId, { comparisonAnalysis: analysis });

    return analysis;
  }
}
