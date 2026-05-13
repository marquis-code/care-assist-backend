import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ErrandsService } from './errands.service';
import { ErrandsController } from './errands.controller';
import { Errand, ErrandSchema } from './schemas/errand.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Errand.name, schema: ErrandSchema }]),
  ],
  controllers: [ErrandsController],
  providers: [ErrandsService],
  exports: [ErrandsService],
})
export class ErrandsModule {}
