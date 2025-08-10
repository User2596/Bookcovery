// Seed all data - books and users
const seedBooks = require('./seedBooks');
const seedUsers = require('./seedUsers');

const seedAll = async () => {
    try {
        console.log('🌱 Starting complete data seeding...\n');

        console.log('📚 Seeding books...');
        await seedBooks();

        console.log('\n👥 Seeding users...');
        await seedUsers();

        console.log('\n🎉 All data seeded successfully!');
        console.log('═'.repeat(60));
        console.log('🚀 Your Bookcovery database is ready!');
        console.log('═'.repeat(60));

    } catch (error) {
        console.error('❌ Error during seeding:', error);
        process.exit(1);
    }
};

if (require.main === module) {
    seedAll();
}

module.exports = seedAll;
