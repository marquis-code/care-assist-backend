import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class PaymentsService {
  private readonly paystackUrl = 'https://api.paystack.co';
  private readonly secretKey: string;

  constructor(private configService: ConfigService) {
    this.secretKey = this.configService.get<string>('PAYSTACK_SECRET_KEY')!;
  }

  private get headers() {
    return {
      Authorization: `Bearer ${this.secretKey}`,
      'Content-Type': 'application/json',
    };
  }

  async createVirtualAccount(userData: { email: string; first_name: string; last_name: string; phone: string }) {
    try {
      // Step 1: Create a customer on Paystack
      const customerResponse = await axios.post(
        `${this.paystackUrl}/customer`,
        {
          email: userData.email,
          first_name: userData.first_name,
          last_name: userData.last_name,
          phone: userData.phone,
        },
        { headers: this.headers }
      );

      const customerCode = customerResponse.data.data.customer_code;

      // Step 2: Create a dedicated virtual account
      const accountResponse = await axios.post(
        `${this.paystackUrl}/dedicated_account`,
        {
          customer: customerCode,
          preferred_bank: 'wema-bank', // Example bank
        },
        { headers: this.headers }
      );

      return accountResponse.data.data;
    } catch (error) {
      console.error('Paystack Virtual Account Error:', error.response?.data || error.message);
      throw error;
    }
  }

  async verifyTransaction(reference: string) {
    const response = await axios.get(`${this.paystackUrl}/transaction/verify/${reference}`, {
      headers: this.headers,
    });
    return response.data.data;
  }

  async getBanks() {
    try {
      const response = await axios.get(`${this.paystackUrl}/bank`, {
        headers: this.headers,
      });
      return response.data.data;
    } catch (error) {
      console.error('Paystack Get Banks Error:', error.response?.data || error.message);
      throw error;
    }
  }

  async resolveAccountNumber(accountNumber: string, bankCode: string) {
    try {
      const response = await axios.get(
        `${this.paystackUrl}/bank/resolve?account_number=${accountNumber}&bank_code=${bankCode}`,
        { headers: this.headers }
      );
      return response.data.data;
    } catch (error) {
      console.error('Paystack Resolve Account Error:', error.response?.data || error.message);
      throw error;
    }
  }

  async initiatePayout(data: { amount: number; recipient: string; reason: string }) {
    // Note: In real life, you'd create a transfer recipient first, then initiate transfer.
    // This is a simplified version.
    try {
      const response = await axios.post(
        `${this.paystackUrl}/transfer`,
        {
          source: 'balance',
          amount: data.amount * 100, // Paystack uses kobo
          recipient: data.recipient,
          reason: data.reason,
        },
        { headers: this.headers }
      );
      return response.data.data;
    } catch (error) {
      console.error('Paystack Payout Error:', error.response?.data || error.message);
      throw error;
    }
  }
}
