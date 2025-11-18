import { db } from '@/db';
import { leaderboard } from '@/db/schema';

async function main() {
    const sampleLeaderboard = [
        {
            companyName: 'EcoTech Solutions',
            credits: 2450,
            rank: 1,
            isDemoUser: 0,
        },
        {
            companyName: 'GreenVentures Inc',
            credits: 2280,
            rank: 2,
            isDemoUser: 0,
        },
        {
            companyName: 'Sustainable Systems',
            credits: 2150,
            rank: 3,
            isDemoUser: 0,
        },
        {
            companyName: 'CleanTech Corp',
            credits: 920,
            rank: 44,
            isDemoUser: 0,
        },
        {
            companyName: 'EarthFirst Ltd',
            credits: 905,
            rank: 45,
            isDemoUser: 0,
        },
        {
            companyName: 'Green Innovations',
            credits: 892,
            rank: 46,
            isDemoUser: 0,
        },
        {
            companyName: 'Your Company',
            credits: 0,
            rank: 47,
            isDemoUser: 1,
        },
        {
            companyName: 'Sustainable Co',
            credits: 875,
            rank: 48,
            isDemoUser: 0,
        },
        {
            companyName: 'EcoWorks Global',
            credits: 860,
            rank: 49,
            isDemoUser: 0,
        },
        {
            companyName: 'GreenPath Industries',
            credits: 845,
            rank: 50,
            isDemoUser: 0,
        },
    ];

    await db.insert(leaderboard).values(sampleLeaderboard);
    
    console.log('✅ Leaderboard seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});