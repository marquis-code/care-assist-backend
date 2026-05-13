import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CloudinaryService } from './services/cloudinary.service';
import { RedisService } from './services/redis.service';
import { EmailService } from './services/email.service';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [CloudinaryService, RedisService, EmailService],
  exports: [CloudinaryService, RedisService, EmailService],
})
export class CommonModule {}
