import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Message, MessageDocument } from './schemas/message.schema';

@Injectable()
export class ChatService {
  constructor(@InjectModel(Message.name) private messageModel: Model<MessageDocument>) {}

  async createMessage(messageData: any): Promise<MessageDocument> {
    const newMessage = new this.messageModel(messageData);
    return newMessage.save();
  }

  async findByErrand(errandId: string): Promise<MessageDocument[]> {
    return this.messageModel.find({ errand: errandId }).sort({ createdAt: 1 }).exec();
  }

  async markAsRead(messageId: string): Promise<MessageDocument | null> {
    return this.messageModel.findByIdAndUpdate(messageId, { isRead: true }, { new: true }).exec();
  }
}
