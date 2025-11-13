import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth/session';
import { connectToDatabase } from '@/database/mongoose';
import Student from '@/database/models/Student';
import { CryptoPayButton } from './CryptoPayButton';
import Link from 'next/link';

export default async function PaymentPage() {
  const session = await getSession();

  if (!session) {
    redirect('/');
  }

  await connectToDatabase();
  const student = await Student.findOne({ usn: session.usn }).lean();

  if (!student) {
    return <div>Student not found</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Crypto Payment</h1>
              <p className="text-gray-600 mt-1">Pay your college fees with cryptocurrency</p>
            </div>
            <Link href="/dashboard" className="text-blue-600 hover:underline">
              ← Back to Dashboard
            </Link>
          </div>
        </div>

        {/* Student Info */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Student Details</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">USN</p>
              <p className="font-semibold">{student.usn}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Name</p>
              <p className="font-semibold">{student.studentName}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Department</p>
              <p className="font-semibold">{student.department}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Category</p>
              <p className="font-semibold">{student.paymentCategory}</p>
            </div>
          </div>
        </div>

        {/* Payment Info */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Payment Information</h2>
          
          <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg mb-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-700">Demo Amount:</span>
              <span className="text-2xl font-bold text-blue-600">
                {process.env.NEXT_PUBLIC_DEMO_AMOUNT} ETH
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              * This is a demo amount on Sepolia testnet (not real money)
            </p>
          </div>

          <div className="space-y-2 text-sm text-gray-600">
            <p>• Network: <span className="font-semibold">Sepolia Testnet</span></p>
            <p>• Wallet: <span className="font-semibold">MetaMask or any Web3 wallet</span></p>
            <p>• Gas fees: <span className="font-semibold">~$0.01 (testnet)</span></p>
          </div>
        </div>

        {/* Crypto Payment Button */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Connect Wallet & Pay</h2>
          <CryptoPayButton />
        </div>

        {/* Instructions */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mt-6">
          <h3 className="font-semibold text-yellow-900 mb-3">📝 How to Pay:</h3>
          <ol className="list-decimal list-inside space-y-2 text-sm text-yellow-800">
            <li>Click "Connect Wallet" to connect your MetaMask</li>
            <li>Make sure you're on the <strong>Sepolia Testnet</strong></li>
            <li>Click "Pay 0.01 ETH" to initiate payment</li>
            <li>Confirm the transaction in MetaMask</li>
            <li>Wait for confirmation (~15 seconds)</li>
            <li>Payment will be recorded automatically</li>
          </ol>
        </div>

        {/* Get Test ETH */}
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-6 mt-6">
          <h3 className="font-semibold text-purple-900 mb-3">💰 Need Sepolia Test ETH?</h3>
          <p className="text-sm text-purple-800 mb-3">
            Get free Sepolia ETH from these faucets:
          </p>
          <div className="space-y-2">
            <a
              href="https://www.alchemy.com/faucets/ethereum-sepolia"
              target="_blank"
              rel="noopener noreferrer"
              className="block text-purple-600 hover:underline text-sm"
            >
              🔗 Alchemy Sepolia Faucet →
            </a>
            <a
              href="https://sepoliafaucet.com"
              target="_blank"
              rel="noopener noreferrer"
              className="block text-purple-600 hover:underline text-sm"
            >
              🔗 Sepolia Faucet →
            </a>
            <a
              href="https://cloud.google.com/application/web3/faucet/ethereum/sepolia"
              target="_blank"
              rel="noopener noreferrer"
              className="block text-purple-600 hover:underline text-sm"
            >
              🔗 Google Cloud Faucet →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
