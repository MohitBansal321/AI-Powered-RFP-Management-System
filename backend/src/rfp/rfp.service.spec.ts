import { Test, TestingModule } from '@nestjs/testing';
import { RfpService } from './rfp.service';
import { getModelToken } from '@nestjs/mongoose';
import { Rfp } from './schemas/rfp.schema';
import { Vendor } from '../vendor/schemas/vendor.schema';
import { AiService } from '../ai/ai.service';
import { EmailService } from '../email/email.service';

describe('RfpService', () => {
  let service: RfpService;
  let rfpModel: any;
  let vendorModel: any;
  let emailService: any;

  const mockRfp = {
    _id: 'rfp1',
    title: 'Test RFP',
    originalRequest: 'Test Request',
    structuredData: {
      items: [{ name: 'Item 1', quantity: 10, specs: 'Spec 1' }],
      requirements: ['Req 1'],
      budget: '1000',
      deadline: '2023-12-31',
    },
    vendors: [] as string[],
    messageIds: [] as string[],
    status: 'Draft',
    lastSentAt: null,
    save: jest.fn().mockResolvedValue(true),
  };

  const mockVendor1 = { _id: 'v1', email: 'v1@example.com', name: 'Vendor 1' };
  const mockVendor2 = { _id: 'v2', email: 'v2@example.com', name: 'Vendor 2' };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RfpService,
        {
          provide: getModelToken(Rfp.name),
          useValue: {
            findById: jest.fn().mockReturnValue({
              exec: jest.fn().mockResolvedValue(mockRfp),
            }),
          },
        },
        {
          provide: getModelToken(Vendor.name),
          useValue: {
            find: jest.fn().mockReturnValue({
              exec: jest.fn().mockResolvedValue([mockVendor1, mockVendor2]),
            }),
          },
        },
        {
          provide: AiService,
          useValue: {},
        },
        {
          provide: EmailService,
          useValue: {
            sendEmail: jest.fn().mockResolvedValue({ messageId: 'msg1' }),
          },
        },
      ],
    }).compile();

    service = module.get<RfpService>(RfpService);
    rfpModel = module.get(getModelToken(Rfp.name));
    vendorModel = module.get(getModelToken(Vendor.name));
    emailService = module.get(EmailService);

    // Reset mocks
    mockRfp.vendors = [];
    mockRfp.messageIds = [];
    mockRfp.status = 'Draft';
    mockRfp.lastSentAt = null;
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('sendToVendors', () => {
    it('should send emails to new vendors and update RFP', async () => {
      // Setup: RFP has no vendors initially
      mockRfp.vendors = [];
      
      // Mock finding vendors returns v1
      vendorModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue([mockVendor1]),
      });

      await service.sendToVendors('rfp1', ['v1']);

      // Verify email sent to v1
      expect(emailService.sendEmail).toHaveBeenCalledWith(
        'v1@example.com',
        expect.stringContaining('RFP Invitation'),
        expect.any(String),
        expect.any(String),
      );
      expect(emailService.sendEmail).toHaveBeenCalledTimes(1);

      // Verify RFP updated
      expect(mockRfp.status).toBe('Sent');
      expect(mockRfp.lastSentAt).toBeInstanceOf(Date);
      expect(mockRfp.vendors).toContain('v1');
      expect(mockRfp.save).toHaveBeenCalled();
    });

    it('should NOT send emails to existing vendors', async () => {
      // Setup: RFP already has v1
      mockRfp.vendors = ['v1'];
      
      // Mock finding vendors returns v2 (since we only query for new ones)
      vendorModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue([mockVendor2]),
      });

      // Call with v1 (existing) and v2 (new)
      await service.sendToVendors('rfp1', ['v1', 'v2']);

      // Verify email sent ONLY to v2
      expect(emailService.sendEmail).toHaveBeenCalledWith(
        'v2@example.com',
        expect.stringContaining('RFP Invitation'),
        expect.any(String),
        expect.any(String),
      );
      expect(emailService.sendEmail).toHaveBeenCalledTimes(1);

      // Verify RFP updated
      expect(mockRfp.vendors).toContain('v1');
      expect(mockRfp.vendors).toContain('v2');
      expect(mockRfp.vendors.length).toBe(2);
    });

    it('should do nothing if no new vendors', async () => {
      // Setup: RFP already has v1
      mockRfp.vendors = ['v1'];

      const result = await service.sendToVendors('rfp1', ['v1']);

      expect(result.message).toBe('No new vendors to send to.');
      expect(emailService.sendEmail).not.toHaveBeenCalled();
      // save should NOT be called in this case (optimization) or if it is, it shouldn't change much. 
      // In my implementation, I return early.
      expect(mockRfp.save).not.toHaveBeenCalled(); 
    });
  });
});
