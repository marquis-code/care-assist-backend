import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get('banks')
  @ApiOperation({ summary: 'Get list of banks from Paystack' })
  async getBanks() {
    return this.paymentsService.getBanks();
  }

  @Get('resolve-account')
  @ApiOperation({ summary: 'Resolve bank account number' })
  async resolveAccount(@Query('accountNumber') accountNumber: string, @Query('bankCode') bankCode: string) {
    return this.paymentsService.resolveAccountNumber(accountNumber, bankCode);
  }
}
