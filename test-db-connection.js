require('dotenv').config({ path: '.env.local' });
const mongoose = require('mongoose');

async function testConnection() {
  try {
    console.log('🔄 Connecting to MongoDB...');
    
    await mongoose.connect(process.env.MONGODB_URI);
    
    console.log('✅ MongoDB connected successfully!');
    
    const Student = mongoose.model('Student', new mongoose.Schema({}, { strict: false }));
    const count = await Student.countDocuments();
    
    console.log(`📊 Total students in database: ${count}`);
    
    if (count > 0) {
      const sample = await Student.findOne().lean();
      console.log('📋 Sample student:', {
        usn: sample.usn,
        name: sample.studentName,
        department: sample.department
      });
    }
    
    await mongoose.disconnect();
    console.log('✅ Test complete!');
    
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }
}

testConnection();
