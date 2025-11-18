import { NextRequest, NextResponse } from 'next/server';
import { generateSustainabilityReport, ReportData } from '@/lib/pdf/export-report';
import { db } from '@/db';
import { user, emissions, userProgress, emissionsHistory } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Fetch user data
    const [userData] = await db
      .select()
      .from(user)
      .where(eq(user.id, userId))
      .limit(1);

    if (!userData) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Fetch latest emissions data
    const [latestEmissions] = await db
      .select()
      .from(emissions)
      .where(eq(emissions.userId, userId))
      .orderBy(desc(emissions.createdAt))
      .limit(1);

    // Fetch user progress
    const [progress] = await db
      .select()
      .from(userProgress)
      .where(eq(userProgress.userId, userId))
      .limit(1);

    // Fetch emissions history
    const history = await db
      .select()
      .from(emissionsHistory)
      .orderBy(desc(emissionsHistory.createdAt))
      .limit(12);

    // Prepare report data
    const reportData: ReportData = {
      companyName: userData.companyName || userData.name,
      reportDate: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
      totalEmissions: latestEmissions?.totalCo2e || 0,
      emissionsBreakdown: {
        electricity: latestEmissions?.electricity || 0,
        gas: latestEmissions?.gas || 0,
        water: latestEmissions?.water || 0,
        waste: latestEmissions?.waste || 0,
        transport: latestEmissions?.transport || 0,
      },
      greenCredits: progress?.greenCredits || 0,
      completedActions: JSON.parse(progress?.completedActionIds || '[]').length,
      leaderboardRank: progress?.leaderboardRank || 0,
      monthlyTrend: history.map((h) => ({
        month: h.month,
        emissions: h.emissions,
      })),
    };

    // Generate PDF
    const pdf = generateSustainabilityReport(reportData);
    const pdfBuffer = Buffer.from(pdf.output('arraybuffer'));

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="sustainability-report-${Date.now()}.pdf"`,
      },
    });
  } catch (error) {
    console.error('Report export error:', error);
    return NextResponse.json(
      { error: 'Failed to generate report' },
      { status: 500 }
    );
  }
}