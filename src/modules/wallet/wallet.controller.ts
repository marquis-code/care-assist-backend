import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { WalletService } from './wallet.service';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('wallet')
@Controller('wallet')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Get()
  @ApiOperation({ summary: 'Get current user wallet' })
  async getWallet(@Request() req: any) {
    return this.walletService.getWalletByUserId(req.user.userId);
  }

  @Post('deposit')
  @ApiOperation({ summary: 'Add funds to wallet' })
  async deposit(@Request() req: any, @Body() data: { amount: number; reference: string; description: string }) {
    return this.walletService.addFunds(req.user.userId, data.amount, data.reference, data.description);
  }

  @Post('withdraw')
  @ApiOperation({ summary: 'Withdraw funds from wallet (Staff)' })
  async withdraw(@Request() req: any, @Body() data: { amount: number; accountNumber: string; bankCode: string }) {
    return this.walletService.withdraw(req.user.userId, data);
  }
}
