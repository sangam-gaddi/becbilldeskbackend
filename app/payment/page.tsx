import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth/session';
import { connectToDatabase } from '@/database/mongoose';
import Student from '@/database/models/Student';
import { PaymentButton } from './PaymentButton';
import Link from 'next/link';
import { ArrowLeft, Shield, Zap, Globe, Info } from 'lucide-react';

export default async function PaymentPage() {
  const session = await getSession();

  if (!session) {
    redirect('/');
  }

  await connectToDatabase();
  const student = await Student.findOne({ usn: session.usn }).lean();

  if (!student) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-8 rounded-xl shadow-lg">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-700">Student data not found</p>
        </div>
      </div>
    );
  }

  const paymentAmount = process.env.NEXT_PUBLIC_PAYMENT_AMOUNT_ETH || '0.0001';
  const collegeWallet = process.env.NEXT_PUBLIC_COLLEGE_WALLET_ADDRESS as `0x${string}`;
  const networkName = process.env.NEXT_PUBLIC_NETWORK_NAME || 'Sepolia Testnet';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="mb-8">
          <Link 
            href="/dashboard" 
            className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-semibold mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>
          
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-blue-100">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Crypto Payment</h1>
                <p className="text-gray-600 mt-1">Secure blockchain-based college fee payment</p>
              </div>
            </div>
          </div>
        </div>

        {/* Student Information */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
            <Info className="w-5 h-5 text-blue-600" />
            <span>Student Information</span>
          </h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-200">
              <p className="text-xs text-blue-600 font-semibold mb-1">USN</p>
              <p className="font-bold text-gray-900">{student.usn}</p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-xl border border-purple-200">
              <p className="text-xs text-purple-600 font-semibold mb-1">Name</p>
              <p className="font-bold text-gray-900 truncate">{student.studentName}</p>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-teal-50 p-4 rounded-xl border border-green-200">
              <p className="text-xs text-green-600 font-semibold mb-1">Department</p>
              <p className="font-bold text-gray-900">{student.department}</p>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-yellow-50 p-4 rounded-xl border border-orange-200">
              <p className="text-xs text-orange-600 font-semibold mb-1">Category</p>
              <p className="font-bold text-gray-900">{student.paymentCategory}</p>
            </div>
          </div>
        </div>

        {/* Payment Details */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Payment Details</h2>
          
          <div className="space-y-4">
            {/* Amount Display */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 rounded-xl text-white">
              <p className="text-sm opacity-90 mb-1">Total Amount</p>
              <div className="flex items-baseline space-x-2">
                <span className="text-5xl font-bold">{paymentAmount}</span>
                <span className="text-2xl font-semibold">ETH</span>
              </div>
              <p className="text-sm opacity-75 mt-2">≈ $0.00 USD (Testnet)</p>
            </div>

            {/* Network Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start space-x-3 p-4 bg-gray-50 rounded-xl">
                <Globe className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-gray-900">Network</p>
                  <p className="text-sm text-gray-600">{networkName}</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3 p-4 bg-gray-50 rounded-xl">
                <Shield className="w-5 h-5 text-green-600 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-gray-900">Security</p>
                  <p className="text-sm text-gray-600">Blockchain verified</p>
                </div>
              </div>
            </div>

            {/* Fee Breakdown */}
            <div className="border-t pt-4">
              <p className="text-sm font-semibold text-gray-900 mb-3">Transaction Breakdown</p>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Payment Amount</span>
                  <span className="font-semibold text-gray-900">{paymentAmount} ETH</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Gas Fee (est.)</span>
                  <span className="font-semibold text-gray-900">~0.0001-0.0002 ETH</span>
                </div>
                <div className="flex justify-between text-sm pt-2 border-t">
                  <span className="text-gray-900 font-bold">Total Cost</span>
                  <span className="font-bold text-blue-600">~{(parseFloat(paymentAmount) + 0.00015).toFixed(5)} ETH</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Action */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Make Payment</h2>
          <PaymentButton amount={paymentAmount} recipient={collegeWallet} />
        </div>

        {/* Instructions */}
        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-300 rounded-xl p-6 mb-6">
          <h3 className="font-bold text-yellow-900 text-lg mb-3">📝 Payment Instructions</h3>
          <ol className="list-decimal list-inside space-y-2 text-sm text-yellow-800">
            <li>Click <strong>"Connect Wallet"</strong> to connect your MetaMask or other Web3 wallet</li>
            <li>Ensure you're on the <strong>Sepolia Testnet</strong> network</li>
            <li>Click <strong>"Pay {paymentAmount} ETH"</strong> to initiate the transaction</li>
            <li>Confirm the transaction in your wallet popup</li>
            <li>Wait for blockchain confirmation (~15-30 seconds)</li>
            <li>Payment will be automatically recorded upon confirmation</li>
            <li>You'll be redirected to your dashboard</li>
          </ol>
        </div>

        {/* Get Test ETH */}
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-300 rounded-xl p-6">
          <h3 className="font-bold text-purple-900 text-lg mb-3 flex items-center space-x-2">
            <span>💰</span>
            <span>Need Sepolia Test ETH?</span>
          </h3>
          <p className="text-sm text-purple-800 mb-4">
            Get free Sepolia ETH from these faucets (you only need ~0.001 ETH total):
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <a
              href="https://www.alchemy.com/faucets/ethereum-sepolia"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center space-x-2 bg-white border-2 border-purple-300 text-purple-700 px-4 py-3 rounded-lg hover:bg-purple-50 transition-colors font-semibold text-sm"
            >
              <span>🔗</span>
              <span>Alchemy Faucet</span>
            </a>
            <a
              href="https://sepoliafaucet.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center space-x-2 bg-white border-2 border-purple-300 text-purple-700 px-4 py-3 rounded-lg hover:bg-purple-50 transition-colors font-semibold text-sm"
            >
              <span>🔗</span>
              <span>Sepolia Faucet</span>
            </a>
            <a
              href="https://cloud.google.com/application/web3/faucet/ethereum/sepolia"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center space-x-2 bg-white border-2 border-purple-300 text-purple-700 px-4 py-3 rounded-lg hover:bg-purple-50 transition-colors font-semibold text-sm"
            >
              <span>🔗</span>
              <span>Google Faucet</span>
            </a>
          </div>
          <p className="text-xs text-purple-700 mt-3 text-center">
            💡 Tip: 0.5 ETH from faucet = ~2000 test payments!
          </p>
        </div>

      </div>
    </div>
  );
}
