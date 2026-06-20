import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IConversationDocument extends Document {
  _id: mongoose.Types.ObjectId;
  participants: mongoose.Types.ObjectId[];
  lastMessage?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface IConversationModel extends Model<IConversationDocument> {}

const conversationSchema = new Schema<IConversationDocument>(
  {
    participants: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
    ],
    lastMessage: {
      type: Schema.Types.ObjectId,
      ref: 'Message',
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        delete ret['__v'];
        return ret;
      },
    },
  }
);

// Fast lookup: "give me all conversations that include userId"
conversationSchema.index({ participants: 1 });
// Default sort order
conversationSchema.index({ updatedAt: -1 });

const Conversation: IConversationModel = mongoose.model<
  IConversationDocument,
  IConversationModel
>('Conversation', conversationSchema);

export default Conversation;
