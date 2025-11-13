import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth/session';
import { connectToDatabase } from '@/database/mongoose';
import Student from '@/database/models/Student';
import Payment from '@/database/models/Payment';
import LogoutButton from './LogoutButton';
import Link from 'next/link';

export default async function DashboardPage() {
  const session = await getSession();

  if (!session) {
    redirect('/');
  }

  await connectToDatabase();
  const student = await Student.findOne({ usn: session.usn }).lean();
  const payments = await Payment.find({ usn: session.usn }).sort({ createdAt: -1 }).lean();

  if (!student) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-8 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-700">Student data not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-6 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Student Dashboard</h1>
            <p className="text-blue-100 mt-1">Welcome, {student.studentName}!</p>
          </div>
          <LogoutButton />
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Student Details Card */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-800">Student Details</h2>
              <span className="text-2xl">🎓</span>
            </div>

            <div className="space-y-3">
              <div className="border-b pb-2">
                <p className="text-xs text-gray-500">USN</p>
                <p className="font-semibold text-gray-800">{student.usn}</p>
              </div>

              <div className="border-b pb-2">
                <p className="text-xs text-gray-500">Name</p>
                <p className="font-semibold text-gray-800">{student.studentName}</p>
              </div>

              <div className="border-b pb-2">
                <p className="text-xs text-gray-500">Email</p>
                <p className="font-semibold text-gray-800">{student.email || 'Not set'}</p>
              </div>
            </div>
          </div>

          {/* Academic Info Card */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-800">Academic Info</h2>
              <span className="text-2xl">📚</span>
            </div>

            <div className="space-y-3">
              <div className="border-b pb-2">
                <p className="text-xs text-gray-500">Department</p>
                <p className="font-semibold text-gray-800">{student.department}</p>
              </div>

              <div className="border-b pb-2">
                <p className="text-xs text-gray-500">Semester</p>
                <p className="font-semibold text-gray-800">{student.semester}</p>
              </div>

              <div className="border-b pb-2">
                <p className="text-xs text-gray-500">Category</p>
                <p className="font-semibold text-gray-800">{student.paymentCategory}</p>
              </div>
            </div>
          </div>

          {/* Fee Info Card */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-800">Fee Information</h2>
              <span className="text-2xl">💰</span>
            </div>

            <div className="space-y-3">
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-gray-700 mb-2">Demo Amount:</p>
                <p className="text-2xl font-bold text-blue-600">0.01 ETH</p>
                <p className="text-xs text-gray-600 mt-1">(Sepolia Testnet)</p>
              </div>

              <Link href="/payment">
                <button className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition mt-4">
                  💳 Pay with Crypto
                </button>
              </Link>
            </div>
          </div>
        </div>

        {/* Payment History Section */}
        <div className="mt-6 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Payment History</h2>
          
          {payments.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p className="text-lg">No payment records yet.</p>
              <p className="text-sm mt-2">Make your first crypto payment to see it here.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-4">Date</th>
                    <th className="text-left py-2 px-4">Method</th>
                    <th className="text-left py-2 px-4">Amount</th>
                    <th className="text-left py-2 px-4">Status</th>
                    <th className="text-left py-2 px-4">Transaction</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment: any) => (
                    <tr key={payment._id.toString()} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm">
                        {new Date(payment.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-sm capitalize">{payment.paymentMethod}</td>
                      <td className="py-3 px-4 text-sm font-semibold">
                        {payment.totalAmount} ETH
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          payment.paymentStatus === 'Completed' ? 'bg-green-100 text-green-800' :
                          payment.paymentStatus === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {payment.paymentStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm">
                        {payment.transactionHash ? (
                          <a
                            href={`https://sepolia.etherscan.io/tx/${payment.transactionHash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline"
                          >
                            View →
                          </a>
                        ) : (
                          '-'
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
