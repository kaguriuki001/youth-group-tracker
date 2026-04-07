/**
 * Document Templates with Letterhead Integration
 * Generates PDF documents with organization letterhead
 */

export interface Letterhead {
  organizationName: string;
  organizationSubtitle?: string;
  logoUrl?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  footerText?: string;
}

export interface MinutesDocument {
  title: string;
  date: Date;
  attendees: string[];
  content: string;
  createdBy: string;
  approvedBy?: string;
}

export interface FinancialReport {
  period: string;
  totalInflows: number;
  totalOutflows: number;
  balance: number;
  transactions: any[];
  preparedBy: string;
  approvedBy?: string;
}

export interface QuarterlyReport {
  quarter: string;
  year: number;
  summary: string;
  achievements: string[];
  challenges: string[];
  recommendations: string[];
  preparedBy: string;
  approvedBy?: string;
}

/**
 * Generate Minutes Document with Letterhead
 */
export function generateMinutesDocument(letterhead: Letterhead, minutes: MinutesDocument): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.6; }
    .letterhead { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px; }
    .letterhead-logo { max-width: 100px; margin-bottom: 10px; }
    .letterhead-title { font-size: 24px; font-weight: bold; margin: 0; }
    .letterhead-subtitle { font-size: 14px; color: #666; margin: 5px 0; }
    .letterhead-contact { font-size: 12px; color: #666; margin-top: 10px; }
    .document-title { font-size: 18px; font-weight: bold; text-align: center; margin: 30px 0; }
    .section { margin: 20px 0; }
    .section-title { font-size: 14px; font-weight: bold; background: #f0f0f0; padding: 5px; margin-top: 15px; }
    .footer { text-align: center; margin-top: 40px; border-top: 1px solid #ccc; padding-top: 10px; font-size: 12px; color: #666; }
    table { width: 100%; border-collapse: collapse; margin: 10px 0; }
    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
    th { background-color: #f0f0f0; font-weight: bold; }
  </style>
</head>
<body>
  <!-- Letterhead -->
  <div class="letterhead">
    ${letterhead.logoUrl ? `<img src="${letterhead.logoUrl}" class="letterhead-logo" alt="Logo">` : ""}
    <p class="letterhead-title">${letterhead.organizationName}</p>
    ${letterhead.organizationSubtitle ? `<p class="letterhead-subtitle">${letterhead.organizationSubtitle}</p>` : ""}
    <div class="letterhead-contact">
      ${letterhead.address ? `<p>${letterhead.address}</p>` : ""}
      ${letterhead.phone ? `<p>Phone: ${letterhead.phone}</p>` : ""}
      ${letterhead.email ? `<p>Email: ${letterhead.email}</p>` : ""}
      ${letterhead.website ? `<p>Website: ${letterhead.website}</p>` : ""}
    </div>
  </div>

  <!-- Document Content -->
  <div class="document-title">${minutes.title}</div>

  <div class="section">
    <div class="section-title">Meeting Details</div>
    <p><strong>Date:</strong> ${minutes.date.toLocaleDateString()}</p>
    <p><strong>Prepared by:</strong> ${minutes.createdBy}</p>
    ${minutes.approvedBy ? `<p><strong>Approved by:</strong> ${minutes.approvedBy}</p>` : ""}
  </div>

  <div class="section">
    <div class="section-title">Attendees</div>
    <p>${minutes.attendees.join(", ")}</p>
  </div>

  <div class="section">
    <div class="section-title">Minutes</div>
    <p>${minutes.content}</p>
  </div>

  <!-- Footer -->
  <div class="footer">
    ${letterhead.footerText ? `<p>${letterhead.footerText}</p>` : ""}
    <p>Generated on ${new Date().toLocaleDateString()}</p>
  </div>
</body>
</html>
  `;
}

/**
 * Generate Financial Report with Letterhead
 */
export function generateFinancialReport(letterhead: Letterhead, report: FinancialReport): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.6; }
    .letterhead { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px; }
    .letterhead-logo { max-width: 100px; margin-bottom: 10px; }
    .letterhead-title { font-size: 24px; font-weight: bold; margin: 0; }
    .letterhead-subtitle { font-size: 14px; color: #666; margin: 5px 0; }
    .letterhead-contact { font-size: 12px; color: #666; margin-top: 10px; }
    .document-title { font-size: 18px; font-weight: bold; text-align: center; margin: 30px 0; }
    .summary-box { background: #f9f9f9; border: 1px solid #ddd; padding: 15px; margin: 20px 0; border-radius: 5px; }
    .summary-item { display: inline-block; width: 30%; margin-right: 5%; text-align: center; }
    .summary-value { font-size: 20px; font-weight: bold; color: #333; }
    .summary-label { font-size: 12px; color: #666; margin-top: 5px; }
    .footer { text-align: center; margin-top: 40px; border-top: 1px solid #ccc; padding-top: 10px; font-size: 12px; color: #666; }
    table { width: 100%; border-collapse: collapse; margin: 10px 0; }
    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
    th { background-color: #f0f0f0; font-weight: bold; }
  </style>
</head>
<body>
  <!-- Letterhead -->
  <div class="letterhead">
    ${letterhead.logoUrl ? `<img src="${letterhead.logoUrl}" class="letterhead-logo" alt="Logo">` : ""}
    <p class="letterhead-title">${letterhead.organizationName}</p>
    ${letterhead.organizationSubtitle ? `<p class="letterhead-subtitle">${letterhead.organizationSubtitle}</p>` : ""}
    <div class="letterhead-contact">
      ${letterhead.address ? `<p>${letterhead.address}</p>` : ""}
      ${letterhead.phone ? `<p>Phone: ${letterhead.phone}</p>` : ""}
      ${letterhead.email ? `<p>Email: ${letterhead.email}</p>` : ""}
    </div>
  </div>

  <!-- Document Content -->
  <div class="document-title">Financial Report - ${report.period}</div>

  <!-- Summary -->
  <div class="summary-box">
    <div class="summary-item">
      <div class="summary-value">KES ${report.totalInflows.toLocaleString()}</div>
      <div class="summary-label">Total Inflows</div>
    </div>
    <div class="summary-item">
      <div class="summary-value">KES ${report.totalOutflows.toLocaleString()}</div>
      <div class="summary-label">Total Outflows</div>
    </div>
    <div class="summary-item">
      <div class="summary-value">KES ${report.balance.toLocaleString()}</div>
      <div class="summary-label">Balance</div>
    </div>
  </div>

  <p><strong>Prepared by:</strong> ${report.preparedBy}</p>
  ${report.approvedBy ? `<p><strong>Approved by:</strong> ${report.approvedBy}</p>` : ""}

  <!-- Footer -->
  <div class="footer">
    ${letterhead.footerText ? `<p>${letterhead.footerText}</p>` : ""}
    <p>Generated on ${new Date().toLocaleDateString()}</p>
  </div>
</body>
</html>
  `;
}

/**
 * Generate Quarterly Report with Letterhead
 */
export function generateQuarterlyReport(letterhead: Letterhead, report: QuarterlyReport): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.6; }
    .letterhead { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px; }
    .letterhead-logo { max-width: 100px; margin-bottom: 10px; }
    .letterhead-title { font-size: 24px; font-weight: bold; margin: 0; }
    .letterhead-subtitle { font-size: 14px; color: #666; margin: 5px 0; }
    .letterhead-contact { font-size: 12px; color: #666; margin-top: 10px; }
    .document-title { font-size: 18px; font-weight: bold; text-align: center; margin: 30px 0; }
    .section { margin: 20px 0; }
    .section-title { font-size: 14px; font-weight: bold; background: #f0f0f0; padding: 5px; margin-top: 15px; }
    .footer { text-align: center; margin-top: 40px; border-top: 1px solid #ccc; padding-top: 10px; font-size: 12px; color: #666; }
    ul { margin: 10px 0; padding-left: 20px; }
  </style>
</head>
<body>
  <!-- Letterhead -->
  <div class="letterhead">
    ${letterhead.logoUrl ? `<img src="${letterhead.logoUrl}" class="letterhead-logo" alt="Logo">` : ""}
    <p class="letterhead-title">${letterhead.organizationName}</p>
    ${letterhead.organizationSubtitle ? `<p class="letterhead-subtitle">${letterhead.organizationSubtitle}</p>` : ""}
    <div class="letterhead-contact">
      ${letterhead.address ? `<p>${letterhead.address}</p>` : ""}
      ${letterhead.phone ? `<p>Phone: ${letterhead.phone}</p>` : ""}
      ${letterhead.email ? `<p>Email: ${letterhead.email}</p>` : ""}
    </div>
  </div>

  <!-- Document Content -->
  <div class="document-title">Quarterly Report - ${report.quarter} ${report.year}</div>

  <div class="section">
    <div class="section-title">Executive Summary</div>
    <p>${report.summary}</p>
  </div>

  <div class="section">
    <div class="section-title">Key Achievements</div>
    <ul>
      ${report.achievements.map((achievement) => `<li>${achievement}</li>`).join("")}
    </ul>
  </div>

  <div class="section">
    <div class="section-title">Challenges</div>
    <ul>
      ${report.challenges.map((challenge) => `<li>${challenge}</li>`).join("")}
    </ul>
  </div>

  <div class="section">
    <div class="section-title">Recommendations</div>
    <ul>
      ${report.recommendations.map((rec) => `<li>${rec}</li>`).join("")}
    </ul>
  </div>

  <p><strong>Prepared by:</strong> ${report.preparedBy}</p>
  ${report.approvedBy ? `<p><strong>Approved by:</strong> ${report.approvedBy}</p>` : ""}

  <!-- Footer -->
  <div class="footer">
    ${letterhead.footerText ? `<p>${letterhead.footerText}</p>` : ""}
    <p>Generated on ${new Date().toLocaleDateString()}</p>
  </div>
</body>
</html>
  `;
}
