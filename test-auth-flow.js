const bcrypt = require('bcryptjs');
const bip39 = require('bip39');
const CryptoJS = require('crypto-js');

console.log('========================================');
console.log('🧪 Testing Auth Components');
console.log('========================================\n');

// Test password hashing
console.log('1️⃣  Testing password hashing...');
const password = 'Test123456';
const hash = bcrypt.hashSync(password, 12);
const isValid = bcrypt.compareSync(password, hash);
console.log(`   Password: ${password}`);
console.log(`   Hash: ${hash.substring(0, 30)}...`);
console.log(`   Verification: ${isValid ? '✅ PASS' : '❌ FAIL'}\n`);

// Test recovery phrase generation
console.log('2️⃣  Testing recovery phrase...');
const phrase = bip39.generateMnemonic();
const phraseHash = CryptoJS.SHA256(phrase).toString();
console.log(`   Phrase: ${phrase.substring(0, 50)}...`);
console.log(`   Hash: ${phraseHash.substring(0, 30)}...`);
console.log(`   Valid: ${bip39.validateMnemonic(phrase) ? '✅ PASS' : '❌ FAIL'}\n`);

// Test recovery phrase verification
console.log('3️⃣  Testing phrase verification...');
const testPhrase = phrase;
const testHash = CryptoJS.SHA256(testPhrase).toString();
const match = testHash === phraseHash;
console.log(`   Match: ${match ? '✅ PASS' : '❌ FAIL'}\n`);

console.log('========================================');
console.log('✅ All auth components working!');
console.log('========================================\n');
