import { db } from '@/db';
import { historicalEmissions } from '@/db/schema';

async function main() {
    const sampleData = [
        {
            user_id: '87uxgGsqbZVPCLCnzCCJCJdTYnNvU33L',
            year: 2024,
            month: 7,
            electricity_kwh: 11500,
            gas_m3: 750,
            water_liters: 75000,
            waste_kg: 3200,
            transport_km: 1850,
            total_co2e: 70.8,
            renewable_percentage: 32,
            efficiency_score: 72,
            waste_diversion_rate: 42,
            created_at: new Date('2024-07-15T12:00:00Z').toISOString(),
        },
        {
            user_id: '87uxgGsqbZVPCLCnzCCJCJdTYnNvU33L',
            year: 2024,
            month: 8,
            electricity_kwh: 11000,
            gas_m3: 720,
            water_liters: 72000,
            waste_kg: 3050,
            transport_km: 1750,
            total_co2e: 67.4,
            renewable_percentage: 35,
            efficiency_score: 74,
            waste_diversion_rate: 45,
            created_at: new Date('2024-08-15T12:00:00Z').toISOString(),
        },
        {
            user_id: '87uxgGsqbZVPCLCnzCCJCJdTYnNvU33L',
            year: 2024,
            month: 9,
            electricity_kwh: 10500,
            gas_m3: 690,
            water_liters: 68000,
            waste_kg: 2900,
            transport_km: 1650,
            total_co2e: 63.9,
            renewable_percentage: 38,
            efficiency_score: 76,
            waste_diversion_rate: 48,
            created_at: new Date('2024-09-15T12:00:00Z').toISOString(),
        },
        {
            user_id: '87uxgGsqbZVPCLCnzCCJCJdTYnNvU33L',
            year: 2024,
            month: 10,
            electricity_kwh: 10000,
            gas_m3: 660,
            water_liters: 65000,
            waste_kg: 2750,
            transport_km: 1550,
            total_co2e: 60.7,
            renewable_percentage: 40,
            efficiency_score: 79,
            waste_diversion_rate: 52,
            created_at: new Date('2024-10-15T12:00:00Z').toISOString(),
        },
        {
            user_id: '87uxgGsqbZVPCLCnzCCJCJdTYnNvU33L',
            year: 2024,
            month: 11,
            electricity_kwh: 9500,
            gas_m3: 630,
            water_liters: 62000,
            waste_kg: 2600,
            transport_km: 1450,
            total_co2e: 57.6,
            renewable_percentage: 42,
            efficiency_score: 81,
            waste_diversion_rate: 55,
            created_at: new Date('2024-11-15T12:00:00Z').toISOString(),
        },
        {
            user_id: '87uxgGsqbZVPCLCnzCCJCJdTYnNvU33L',
            year: 2024,
            month: 12,
            electricity_kwh: 9000,
            gas_m3: 600,
            water_liters: 58000,
            waste_kg: 2450,
            transport_km: 1350,
            total_co2e: 54.4,
            renewable_percentage: 45,
            efficiency_score: 84,
            waste_diversion_rate: 58,
            created_at: new Date('2024-12-15T12:00:00Z').toISOString(),
        },
    ];

    await db.insert(historicalEmissions).values(sampleData);
    
    console.log('✅ Historical emissions seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});