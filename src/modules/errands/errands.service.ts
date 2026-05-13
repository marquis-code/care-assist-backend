import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Errand, ErrandDocument, ErrandStatus } from './schemas/errand.schema';
import { EmailService } from '../../common/services/email.service';

@Injectable()
export class ErrandsService {
  constructor(
    @InjectModel(Errand.name) private errandModel: Model<ErrandDocument>,
    private emailService: EmailService,
  ) {}

  async createErrand(errandData: Partial<Errand>): Promise<ErrandDocument> {
    const newErrand = new this.errandModel(errandData);
    return newErrand.save();
  }

  async findAll(): Promise<ErrandDocument[]> {
    return this.errandModel.find().populate('patient').populate('staff').exec();
  }

  async findByPatient(patientId: string): Promise<ErrandDocument[]> {
    return this.errandModel.find({ patient: patientId }).populate('staff').exec();
  }

  async findByStaff(staffId: string): Promise<ErrandDocument[]> {
    return this.errandModel.find({ staff: staffId }).populate('patient').exec();
  }

  async assignStaff(errandId: string, staffId: string): Promise<ErrandDocument | null> {
    return this.errandModel.findByIdAndUpdate(
      errandId,
      { staff: staffId, status: ErrandStatus.ASSIGNED },
      { new: true },
    ).exec();
  }

  async updateStatus(errandId: string, status: ErrandStatus): Promise<ErrandDocument | null> {
    const updateData: any = { status };
    if (status === ErrandStatus.COMPLETED) {
      updateData.completedAt = new Date();
    }
    
    const errand = await this.errandModel.findByIdAndUpdate(errandId, updateData, { new: true })
      .populate('patient')
      .exec();
    
    if (errand && errand.patient) {
      const patient: any = errand.patient;
      this.emailService.sendErrandStatusEmail(patient.email, patient.fullName, errand.title, status).catch(err =>
        console.error('Errand Status Email Error:', err)
      );
    }
    
    return errand;
  }
}
