import { db } from '@/db';
import { industryComparisons } from '@/db/schema';

async function main() {
    const sampleIndustryComparisons = [
        {
            industry: 'technology',
            metric_type: 'carbon_footprint',
            average_value: 18.7,
            top_quartile_value: 14.96,
            bottom_quartile_value: 24.31,
            unit: 'tons CO2e/month',
            updated_at: new Date().toISOString(),
        },
        {
            industry: 'manufacturing',
            metric_type: 'carbon_footprint',
            average_value: 35.2,
            top_quartile_value: 28.16,
            bottom_quartile_value: 45.76,
            unit: 'tons CO2e/month',
            updated_at: new Date().toISOString(),
        },
        {
            industry: 'retail',
            metric_type: 'carbon_footprint',
            average_value: 22.5,
            top_quartile_value: 18.0,
            bottom_quartile_value: 29.25,
            unit: 'tons CO2e/month',
            updated_at: new Date().toISOString(),
        },
        {
            industry: 'healthcare',
            metric_type: 'carbon_footprint',
            average_value: 28.3,
            top_quartile_value: 22.64,
            bottom_quartile_value: 36.79,
            unit: 'tons CO2e/month',
            updated_at: new Date().toISOString(),
        },
        {
            industry: 'finance',
            metric_type: 'carbon_footprint',
            average_value: 15.8,
            top_quartile_value: 12.64,
            bottom_quartile_value: 20.54,
            unit: 'tons CO2e/month',
            updated_at: new Date().toISOString(),
        },
    ];

    await db.insert(industryComparisons).values(sampleIndustryComparisons);
    
    console.log('✅ Industry comparisons seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});