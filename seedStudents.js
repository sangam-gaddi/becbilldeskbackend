const mongoose = require('mongoose');
const fs = require('fs');

// MongoDB Connection
const MONGODB_URI = "mongodb+srv://sangamgaddi17_db_user:t40u66Bbhq6vgLOe@cluster0.nxerwv5.mongodb.net/college-fee-payment?retryWrites=true&w=majority";

// Student Schema
const StudentSchema = new mongoose.Schema({
  usn: { type: String, required: true, unique: true, uppercase: true },
  csn: { type: String, required: true },
  idNo: { type: String, required: true },
  studentName: { type: String, required: true },
  paymentCategory: { 
    type: String, 
    enum: ['KCET', 'COMEDK', 'Management'], 
    required: true 
  },
  degree: { type: String, default: 'B.E' },
  stdType: { type: String, default: 'Regular' },
  casteCat: { type: String, required: true },
  department: { type: String, required: true },
  semester: { type: Number, required: true },
  admissionID: { type: String },
  email: { type: String, unique: true, sparse: true, lowercase: true },
  password: { type: String },
  isRegistered: { type: Boolean, default: false },
}, { timestamps: true });

const Student = mongoose.model('Student', StudentSchema);

async function seedDatabase() {
  try {
    console.log('🚀 Starting MongoDB Upload...\n');
    
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB Atlas!\n');
    
    // Read student data
    const studentData = JSON.parse(fs.readFileSync('studentData.json', 'utf-8'));
    console.log(`📊 Found ${studentData.length} students to upload\n`);
    
    // Clear existing students
    console.log('🗑️  Clearing existing data...');
    await Student.deleteMany({});
    console.log('✅ Cleared!\n');
    
    // Insert students
    let success = 0;
    let failed = 0;
    
    for (const student of studentData) {
      try {
        await Student.create({
          usn: student.USN,
          csn: student.CSN,
          idNo: student.IdNo,
          studentName: student.StudentName,
          paymentCategory: student.PaymentCategory,
          degree: student.Degree,
          stdType: student.StdType,
          casteCat: student.CasteCat,
          department: student.Department,
          semester: student.Semester,
          admissionID: student.AdmissionID,
          isRegistered: false
        });
        console.log(`✅ ${student.USN} - ${student.StudentName}`);
        success++;
      } catch (error) {
        console.log(`❌ ${student.USN} - ${error.message}`);
        failed++;
      }
    }
    
    console.log('\n==========================================');
    console.log('📊 UPLOAD COMPLETE!');
    console.log('==========================================');
    console.log(`✅ Success: ${success} students`);
    console.log(`❌ Failed: ${failed} students`);
    console.log('==========================================\n');
    
    // Show summary
    const all = await Student.find({});
    console.log(`📋 Total in Database: ${all.length} students\n`);
    
    console.log('🎯 Next Steps:');
    console.log('  1. Run: npm install');
    console.log('  2. Run: npm run dev');
    console.log('  3. Test signup with USN: 2BA23IS083\n');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('👋 Disconnected from MongoDB\n');
    process.exit(0);
  }
}

seedDatabase();
