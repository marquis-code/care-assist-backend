import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Wallet, WalletDocument } from './schemas/wallet.schema';
import { Transaction, TransactionDocument, TransactionType, TransactionStatus } from './schemas/transaction.schema';
import { PaymentsService } from '../payments/payments.service';
import { EmailService } from '../../common/services/email.service';

@Injectable()
export class WalletService {
  constructor(
    @InjectModel(Wallet.name) private walletModel: Model<WalletDocument>,
    @InjectModel(Transaction.name) private transactionModel: Model<TransactionDocument>,
    private paymentsService: PaymentsService,
    private emailService: EmailService,
  ) {}

  async createWallet(userId: string, userData: { email: string; fullName: string; phoneNumber: string }): Promise<WalletDocument> {
    const nameParts = userData.fullName.split(' ');
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(' ') || 'User';

    const virtualAccount = await this.paymentsService.createVirtualAccount({
      email: userData.email,
      first_name: firstName,
      last_name: lastName,
      phone: userData.phoneNumber,
    });

    const newWallet = new this.walletModel({
      user: userId,
      balance: 0,
      accountNumber: virtualAccount.account_number,
      bankName: virtualAccount.bank.name,
      accountName: virtualAccount.account_name,
    });

    return newWallet.save();
  }

  async getWalletByUserId(userId: string): Promise<WalletDocument | null> {
    return this.walletModel.findOne({ user: userId }).exec();
  }

  async addFunds(userId: string, amount: number, reference: string, description: string): Promise<void> {
    const wallet = await this.getWalletByUserId(userId);
    if (!wallet) throw new Error('Wallet not found');

    wallet.balance += amount;
    await wallet.save();

    const transaction = new this.transactionModel({
      user: userId,
      amount,
      type: TransactionType.DEPOSIT,
      status: TransactionStatus.SUCCESS,
      reference,
      description,
    });
    await transaction.save();
  }

  async deductFunds(userId: string, amount: number, description: string): Promise<void> {
    const wallet = await this.getWalletByUserId(userId);
    if (!wallet || wallet.balance < amount) throw new Error('Insufficient funds');

    wallet.balance -= amount;
    await wallet.save();

    const transaction = new this.transactionModel({
      user: userId,
      amount,
      type: TransactionType.PAYMENT,
      status: TransactionStatus.SUCCESS,
      description,
    });
    await transaction.save();
  }

  async withdraw(userId: string, data: { amount: number; accountNumber: string; bankCode: string }) {
    const wallet = await this.walletModel.findOne({ user: userId }).populate('user');
    if (!wallet || wallet.balance < data.amount) {
      throw new Error('Insufficient funds');
    }

    // Initiate Paystack Payout
    const account = await this.paymentsService.resolveAccountNumber(data.accountNumber, data.bankCode);
    
    // Deduct funds
    wallet.balance -= data.amount;
    await wallet.save();

    const transaction = new this.transactionModel({
      user: userId,
      amount: data.amount,
      type: TransactionType.WITHDRAWAL,
      status: TransactionStatus.SUCCESS,
      description: `Withdrawal to ${account.account_name} (${data.accountNumber})`,
    });
    await transaction.save();

    // Send Notification Email
    const user: any = wallet.user;
    if (user && user.email) {
      this.emailService.sendWithdrawalEmail(user.email, user.fullName, data.amount).catch(err =>
        console.error('Withdrawal Email Error:', err)
      );
    }

    return { message: 'Withdrawal successful', amount: data.amount };
  }
}
