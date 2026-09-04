import { Resend } from 'resend';
import { render } from '@react-email/components';
import OrderConfirmationEmail from '@/emails/OrderConfirmation';
import AdminOrderNotification from '@/emails/AdminOrderNotification';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendOrderConfirmation(order) {
  try {
    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'Nova Store <onboarding@resend.dev>',
      to: [order.shippingAddress.email],
      subject: `Order Confirmation #${order.orderNumber || order._id.slice(-8).toUpperCase()}`,
      html: await render(OrderConfirmationEmail({ order })),
    });

    if (error) {
      console.error('Email error:', error);
      return { success: false, error };
    }

    console.log('✅ Email sent:', data);
    return { success: true, data };
  } catch (error) {
    console.error('Send email error:', error);
    return { success: false, error };
  }
}

export async function sendAdminNotification(order) {
  try {
    // You can add multiple admin emails here
    const adminEmails = [
      process.env.ADMIN_EMAIL_1 || 'admin1@nova.com',
      process.env.ADMIN_EMAIL_2 || 'admin2@nova.com',
    ].filter(Boolean);

    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'Nova Store <onboarding@resend.dev>',
      to: adminEmails,
      subject: `🔔 New Order #${order.orderNumber || order._id.slice(-8).toUpperCase()}`,
      html: await render(AdminOrderNotification({ order })),
    });

    if (error) {
      console.error('Admin email error:', error);
      return { success: false, error };
    }

    console.log('✅ Admin notification sent:', data);
    return { success: true, data };
  } catch (error) {
    console.error('Send admin email error:', error);
    return { success: false, error };
  }
}