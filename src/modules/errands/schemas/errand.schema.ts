import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ErrandDocument = Errand & Document;

export enum ErrandStatus {
  PENDING = 'pending',
  ASSIGNED = 'assigned',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

@Schema({ timestamps: true })
export class Errand {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  patient: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  staff?: Types.ObjectId;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  fee: number;

  @Prop({ required: true, enum: ErrandStatus, default: ErrandStatus.PENDING })
  status: ErrandStatus;

  @Prop()
  hospitalLocation?: string;

  @Prop()
  deliveryLocation?: string;

  @Prop()
  completedAt?: Date;
}

export const ErrandSchema = SchemaFactory.createForClass(Errand);
