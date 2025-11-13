import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth/session';
import { connectToDatabase } from '@/database/mongoose';
import Student from '@/database/models/Student';
import LogoutButton from './LogoutButton';

export default async function DashboardPage() {
  const session = await getSession();
  
  if (!session) {
    redirect('/');
  }

  await connectToDatabase();
  const student = await Student.findOne({ usn: session.usn }).lean();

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
                <p className="text-xs text-gray-500">CSN</p>
                <p className="font-semibold text-gray-800">{student.csn}</p>
              </div>
              
              <div className="border-b pb-2">
                <p className="text-xs text-gray-500">ID Number</p>
                <p className="font-semibold text-gray-800">{student.idNo}</p>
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
                <p className="text-xs text-gray-500">Degree</p>
                <p className="font-semibold text-gray-800">{student.degree}</p>
              </div>
              
              <div className="border-b pb-2">
                <p className="text-xs text-gray-500">Student Type</p>
                <p className="font-semibold text-gray-800">{student.stdType}</p>
              </div>
              
              <div className="border-b pb-2">
                <p className="text-xs text-gray-500">Category</p>
                <p className="font-semibold text-gray-800">{student.casteCat}</p>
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
              <div className="border-b pb-2">
                <p className="text-xs text-gray-500">Payment Category</p>
                <p className="font-semibold text-gray-800">{student.paymentCategory}</p>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg mt-4">
                <p className="text-sm text-gray-700 mb-2">Total College Fees:</p>
                <p className="text-2xl font-bold text-blue-600">
                  ₹{student.paymentCategory === 'KCET' ? '110,000' : 
                     student.paymentCategory === 'COMEDK' ? '162,332' : '239,410'}
                </p>
              </div>
              
              <button className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition mt-4">
                Pay Fees
              </button>
            </div>
          </div>
        </div>

        {/* Payment History Section */}
        <div className="mt-6 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Payment History</h2>
          <div className="text-center py-8 text-gray-500">
            <p className="text-lg">No payment records yet.</p>
            <p className="text-sm mt-2">Your payment history will appear here once you make your first payment.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
