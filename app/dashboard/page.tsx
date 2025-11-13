import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { connectToDatabase } from "@/database/mongoose";
import Student from "@/database/models/Student";
import Payment from "@/database/models/Payment";
import { DashboardContent } from "./components/DashboardContent";

export default async function DashboardPage() {
  const session = await getSession();

  if (!session) {
    redirect("/");
  }

  await connectToDatabase();

  const student = await Student.findOne({ usn: session.usn }).lean();
  const payments = await Payment.find({ studentUsn: session.usn })
    .sort({ createdAt: -1 })
    .limit(10)
    .lean();

  if (!student) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-muted-foreground">Student data not found</p>
        </div>
      </div>
    );
  }

  // Calculate payment statistics
  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalFeeAmount = 150500; // Total of all fees

  return (
    <DashboardContent
      student={JSON.parse(JSON.stringify(student))}
      payments={JSON.parse(JSON.stringify(payments))}
      totalPaid={totalPaid}
      totalFeeAmount={totalFeeAmount}
    />
  );
}
