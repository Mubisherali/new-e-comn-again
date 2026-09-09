import { Resend } from 'resend';
import { NextResponse } from 'next/server';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request) {
  try {
    const { name, email, subject, message } = await request.json();

    // Validate required fields
    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { success: false, message: 'All fields are required' },
        { status: 400 }
      );
    }

    // Send email to admin
    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'Nova Store <onboarding@resend.dev>',
      to: [process.env.ADMIN_EMAIL_1 || 'mubisherali934@gmail.com'],
      subject: `📩 New Contact Message: ${subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f9fafb; border-radius: 12px;">
          <div style="background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.05);">
            <h2 style="color: #4f46e5; margin-bottom: 20px;">📩 New Contact Message</h2>
            
            <div style="margin-bottom: 20px; padding-bottom: 20px; border-bottom: 1px solid #e5e7eb;">
              <p style="margin: 5px 0; color: #6b7280; font-size: 12px;">From</p>
              <p style="margin: 0; font-weight: 600; color: #1f2937;">${name}</p>
            </div>
            
            <div style="margin-bottom: 20px; padding-bottom: 20px; border-bottom: 1px solid #e5e7eb;">
              <p style="margin: 5px 0; color: #6b7280; font-size: 12px;">Email</p>
              <p style="margin: 0; font-weight: 600; color: #1f2937;">
                <a href="mailto:${email}" style="color: #4f46e5; text-decoration: none;">${email}</a>
              </p>
            </div>
            
            <div style="margin-bottom: 20px; padding-bottom: 20px; border-bottom: 1px solid #e5e7eb;">
              <p style="margin: 5px 0; color: #6b7280; font-size: 12px;">Subject</p>
              <p style="margin: 0; font-weight: 600; color: #1f2937;">${subject}</p>
            </div>
            
            <div style="margin-bottom: 20px;">
              <p style="margin: 5px 0; color: #6b7280; font-size: 12px;">Message</p>
              <p style="margin: 0; color: #1f2937; background: #f3f4f6; padding: 15px; border-radius: 6px; white-space: pre-wrap;">${message}</p>
            </div>
            
            <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
              <p style="color: #9ca3af; font-size: 12px; margin: 0;">
                Reply directly to: <a href="mailto:${email}" style="color: #4f46e5;">${email}</a>
              </p>
              <p style="color: #9ca3af; font-size: 12px; margin: 5px 0 0;">
                From Nova Store Contact Form
              </p>
            </div>
          </div>
        </div>
      `,
    });

    if (error) {
      console.error('Email error:', error);
      return NextResponse.json(
        { success: false, message: 'Failed to send message' },
        { status: 500 }
      );
    }

    // ✅ Also send auto-reply to the customer (optional)
    try {
      await resend.emails.send({
        from: process.env.EMAIL_FROM || 'Nova Store <onboarding@resend.dev>',
        to: [email],
        subject: `Thank you for contacting Nova!`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.05);">
              <h2 style="color: #4f46e5;">Thank You, ${name}! 🙌</h2>
              <p style="color: #1f2937;">We've received your message and will get back to you within 24 hours.</p>
              <p style="color: #6b7280; font-size: 14px;">Your message: "${subject}"</p>
              <p style="color: #9ca3af; font-size: 12px; margin-top: 20px;">- The Nova Team</p>
            </div>
          </div>
        `,
      });
    } catch (autoReplyError) {
      console.error('Auto-reply error:', autoReplyError);
      // Don't fail the request if auto-reply fails
    }

    return NextResponse.json(
      { success: true, message: 'Message sent successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Contact API error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}