import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Errand, ErrandDocument, ErrandStatus } from '../errands/schemas/errand.schema';
import { User, UserDocument, UserRole } from '../users/schemas/user.schema';

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel(Errand.name) private errandModel: Model<ErrandDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async getStats() {
    const totalErrands = await this.errandModel.countDocuments();
    const totalUsers = await this.userModel.countDocuments();
    const activeStaff = await this.userModel.countDocuments({ role: UserRole.STAFF, isActive: true } as any);
    
    // Calculate total revenue (sum of fees of completed errands)
    const completedErrands = await this.errandModel.find({ status: ErrandStatus.COMPLETED } as any);
    const totalRevenue = completedErrands.reduce((sum, errand) => sum + (errand.fee || 0), 0);

    return {
      totalErrands,
      totalUsers,
      activeStaff,
      totalRevenue,
    };
  }
}
