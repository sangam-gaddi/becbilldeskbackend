import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/database/mongoose';
import Payment from '@/database/models/Payment';
import Student from '@/database/models/Student';
import { getSession } from '@/lib/auth/session';

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { transactionHash, walletAddress, amount } = await req.json();

    if (!transactionHash || !walletAddress) {
      return NextResponse.json(
        { error: 'Transaction hash and wallet address required' },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const student = await Student.findOne({ usn: session.usn });

    if (!student) {
      return NextResponse.json(
        { error: 'Student not found' },
        { status: 404 }
      );
    }

    // Create payment record
    const payment = await Payment.create({
      studentId: student._id,
      usn: student.usn,
      feeCategories: {
        collegeFees: true,
        developmentFees: false,
        examinationFees: false,
        hostelFees: {
          selected: false
        }
      },
      totalAmount: amount || 0.01, // Demo amount
      paymentMethod: 'crypto',
      paymentStatus: 'Completed',
      transactionHash,
      walletAddress,
      network: 'sepolia',
      paidAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      payment: {
        id: payment._id,
        transactionHash: payment.transactionHash,
        amount: payment.totalAmount,
        status: payment.paymentStatus,
      },
    });

  } catch (error: any) {
    console.error('Crypto payment error:', error);
    return NextResponse.json(
      { error: 'Payment recording failed' },
      { status: 500 }
    );
  }
}
