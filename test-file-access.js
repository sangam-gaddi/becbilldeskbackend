const fs = require('fs');
const path = require('path');

const filesToCheck = [
    'app/dashboard/page.tsx',
    'app/dashboard/LogoutButton.tsx',
    'app/api/auth/logout/route.ts',
    'app/page.tsx',
    'app/signup/page.tsx',
];

console.log('Testing file access...\n');

let allReadable = true;

filesToCheck.forEach(file => {
    try {
        const content = fs.readFileSync(file, 'utf8');
        const lines = content.split('\n').length;
        const size = content.length;
        console.log(`✅ ${file}`);
        console.log(`   Lines: ${lines}, Size: ${size} bytes`);
    } catch (error) {
        console.log(`❌ ${file} - ${error.message}`);
        allReadable = false;
    }
});

console.log('');

if (allReadable) {
    console.log('✅ All files are readable!');
} else {
    console.log('❌ Some files cannot be read!');
}
