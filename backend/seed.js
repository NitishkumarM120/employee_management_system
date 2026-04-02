const seedEmployees = require('./seed/seedEmployees');

console.log('🚀 Starting employee seeding...');

seedEmployees()
  .then(() => {
    console.log('✅ Seeding complete!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  });

