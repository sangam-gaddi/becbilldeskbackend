import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IPayment extends Document {
  studentId: mongoose.Types.ObjectId;
  usn: string;
  feeCategories: {
    collegeFees: boolean;
    developmentFees: boolean;
    examinationFees: boolean;
    hostelFees: {
      selected: boolean;
      blockType?: 'N-Block' | 'V-Block' | 'PG';
    };
  };
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: 'Pending' | 'Completed' | 'Failed';
  transactionId?: string;
  invoiceUrl?: string;
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema: Schema = new Schema({
  studentId: { 
    type: Schema.Types.ObjectId, 
    ref: 'Student', 
    required: true 
  },
  usn: { type: String, required: true },
  feeCategories: {
    collegeFees: { type: Boolean, default: false },
    developmentFees: { type: Boolean, default: false },
    examinationFees: { type: Boolean, default: false },
    hostelFees: {
      selected: { type: Boolean, default: false },
      blockType: { 
        type: String, 
        enum: ['N-Block', 'V-Block', 'PG'] 
      }
    }
  },
  totalAmount: { type: Number, required: true },
  paymentMethod: { type: String, required: true },
  paymentStatus: { 
    type: String, 
    enum: ['Pending', 'Completed', 'Failed'], 
    default: 'Pending' 
  },
  transactionId: { type: String },
  invoiceUrl: { type: String },
  paidAt: { type: Date }
}, { timestamps: true });

const Payment: Model<IPayment> = mongoose.models.Payment || mongoose.model<IPayment>('Payment', PaymentSchema);

export default Payment;
