export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string | string[];
  subject: string;
  html: string;
}): Promise<{ success: boolean; id?: string; error?: any }> {
  // MOCK EMAIL SERVICE
  // In production, this would use Resend or another provider.
  // For now, we log the email details to the console to simulate sending.
  
  const recipients = Array.isArray(to) ? to.join(', ') : to;
  
  console.log('---------------------------------------------------');
  console.log(`📧 MOCK EMAIL SENT`);
  console.log(`To: ${recipients}`);
  console.log(`Subject: ${subject}`);
  console.log(`Body (HTML preview): ${html.substring(0, 100)}...`);
  console.log('---------------------------------------------------');

  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));

  return { 
    success: true, 
    id: `mock_email_${Date.now()}_${Math.random().toString(36).substring(7)}` 
  };
}