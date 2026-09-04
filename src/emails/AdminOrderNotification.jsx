import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Text,
  Hr,
  Row,
  Column,
  Button,
} from '@react-email/components';

export default function AdminOrderNotification({ order }) {
  if (!order) return null;

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Html>
      <Head />
      <Body style={{ fontFamily: 'Arial, sans-serif', backgroundColor: '#fef3c7', padding: '20px' }}>
        <Container
          style={{
            maxWidth: '600px',
            margin: '0 auto',
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            padding: '40px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
          }}
        >
          {/* Header */}
          <Section style={{ textAlign: 'center', marginBottom: '30px' }}>
            <Text style={{ fontSize: '28px', fontWeight: 'bold', color: '#dc2626', margin: '0' }}>
              🔔 New Order Alert!
            </Text>
            <Text style={{ color: '#666', fontSize: '14px', margin: '5px 0 0' }}>
              A customer just placed an order on Nova
            </Text>
          </Section>

          <Hr style={{ borderColor: '#e5e7eb' }} />

          {/* Order Number */}
          <Section style={{ textAlign: 'center', padding: '10px 0' }}>
            <Text style={{ fontSize: '12px', color: '#6b7280', margin: '0' }}>Order Number</Text>
            <Text style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937', margin: '5px 0 0' }}>
              #{order.orderNumber || 'N/A'}
            </Text>
            <Text style={{ fontSize: '12px', color: '#6b7280', margin: '5px 0 0' }}>
              Placed on {formatDate(order.createdAt)}
            </Text>
          </Section>

          <Hr style={{ borderColor: '#e5e7eb' }} />

          {/* Customer Info */}
          <Section style={{ padding: '15px 0' }}>
            <Text style={{ fontWeight: 'bold', fontSize: '16px', color: '#1f2937' }}>
              👤 Customer Information
            </Text>
            <Row>
              <Column style={{ width: '50%' }}>
                <Text style={{ margin: '5px 0', color: '#6b7280', fontSize: '12px' }}>Full Name</Text>
                <Text style={{ margin: '0 0 10px', fontWeight: '600', color: '#1f2937' }}>
                  {order.shippingAddress?.fullName}
                </Text>
              </Column>
              <Column style={{ width: '50%' }}>
                <Text style={{ margin: '5px 0', color: '#6b7280', fontSize: '12px' }}>Email</Text>
                <Text style={{ margin: '0 0 10px', fontWeight: '600', color: '#1f2937' }}>
                  {order.shippingAddress?.email}
                </Text>
              </Column>
            </Row>
            <Row>
              <Column style={{ width: '50%' }}>
                <Text style={{ margin: '5px 0', color: '#6b7280', fontSize: '12px' }}>Phone</Text>
                <Text style={{ margin: '0 0 10px', fontWeight: '600', color: '#1f2937' }}>
                  {order.shippingAddress?.phone}
                </Text>
              </Column>
              <Column style={{ width: '50%' }}>
                <Text style={{ margin: '5px 0', color: '#6b7280', fontSize: '12px' }}>Payment Method</Text>
                <Text style={{ margin: '0 0 10px', fontWeight: '600', color: '#1f2937' }}>
                  {order.paymentMethod || 'Cash on Delivery'}
                </Text>
              </Column>
            </Row>
          </Section>

          <Hr style={{ borderColor: '#e5e7eb' }} />

          {/* Shipping Address */}
          <Section style={{ padding: '15px 0' }}>
            <Text style={{ fontWeight: 'bold', fontSize: '16px', color: '#1f2937' }}>
              📍 Shipping Address
            </Text>
            <Text style={{ margin: '2px 0', color: '#1f2937' }}>
              {order.shippingAddress?.fullName}
            </Text>
            <Text style={{ margin: '2px 0', color: '#6b7280' }}>
              {order.shippingAddress?.address}
            </Text>
            <Text style={{ margin: '2px 0', color: '#6b7280' }}>
              {order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.zipCode}
            </Text>
            <Text style={{ margin: '2px 0', color: '#6b7280' }}>
              {order.shippingAddress?.country}
            </Text>
          </Section>

          <Hr style={{ borderColor: '#e5e7eb' }} />

          {/* Order Items */}
          <Section style={{ padding: '15px 0' }}>
            <Text style={{ fontWeight: 'bold', fontSize: '16px', color: '#1f2937' }}>
              📦 Order Items ({order.totalItems || order.items?.length || 0})
            </Text>
            {order.items?.map((item, index) => {
              const name = item.productSnapshot?.name || 'Product';
              const price = item.price || 0;
              const quantity = item.quantity || 1;
              const variantDisplay = item.variant ? Object.values(item.variant).join(' / ') : '';

              return (
                <div
                  key={index}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '8px 0',
                    borderBottom: index < order.items.length - 1 ? '1px solid #f3f4f6' : 'none',
                  }}
                >
                  <div>
                    <Text style={{ margin: '0', fontWeight: '500', color: '#1f2937' }}>{name}</Text>
                    {variantDisplay && (
                      <Text style={{ margin: '2px 0 0', fontSize: '12px', color: '#6b7280' }}>
                        {variantDisplay}
                      </Text>
                    )}
                    <Text style={{ margin: '2px 0 0', fontSize: '12px', color: '#6b7280' }}>
                      Qty: {quantity}
                    </Text>
                  </div>
                  <Text style={{ margin: '0', fontWeight: '600', color: '#4f46e5' }}>
                    ${(price * quantity).toFixed(2)}
                  </Text>
                </div>
              );
            })}
          </Section>

          <Hr style={{ borderColor: '#e5e7eb' }} />

          {/* Order Summary */}
          <Section style={{ padding: '15px 0' }}>
            <Row>
              <Column>
                <Text style={{ margin: '5px 0', color: '#6b7280' }}>Subtotal</Text>
              </Column>
              <Column style={{ textAlign: 'right' }}>
                <Text style={{ margin: '5px 0', color: '#1f2937' }}>${order.totalPrice?.toFixed(2) || '0.00'}</Text>
              </Column>
            </Row>
            <Row>
              <Column>
                <Text style={{ margin: '5px 0', color: '#6b7280' }}>Shipping</Text>
              </Column>
              <Column style={{ textAlign: 'right' }}>
                <Text style={{ margin: '5px 0', color: '#22c55e' }}>Free</Text>
              </Column>
            </Row>
            <Row style={{ borderTop: '2px solid #e5e7eb', paddingTop: '10px', marginTop: '5px' }}>
              <Column>
                <Text style={{ margin: '0', fontWeight: 'bold', fontSize: '18px', color: '#1f2937' }}>
                  Total
                </Text>
              </Column>
              <Column style={{ textAlign: 'right' }}>
                <Text style={{ margin: '0', fontWeight: 'bold', fontSize: '20px', color: '#4f46e5' }}>
                  ${order.totalPrice?.toFixed(2) || '0.00'}
                </Text>
              </Column>
            </Row>
          </Section>

          <Hr style={{ borderColor: '#e5e7eb' }} />

          {/* Admin Actions */}
          <Section style={{ textAlign: 'center', padding: '15px 0' }}>
            <Text style={{ fontWeight: 'bold', color: '#1f2937' }}>📋 Admin Actions</Text>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <Button
                href={`${process.env.NEXTAUTH_URL}/admin/orders`}
                style={{
                  backgroundColor: '#4f46e5',
                  color: '#ffffff',
                  padding: '10px 20px',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  fontWeight: '600',
                  fontSize: '13px',
                  display: 'inline-block',
                }}
              >
                View All Orders
              </Button>
              <Button
                href={`${process.env.NEXTAUTH_URL}/orders/${order._id}`}
                style={{
                  backgroundColor: '#6b7280',
                  color: '#ffffff',
                  padding: '10px 20px',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  fontWeight: '600',
                  fontSize: '13px',
                  display: 'inline-block',
                }}
              >
                View Order Details
              </Button>
            </div>
          </Section>

          <Hr style={{ borderColor: '#e5e7eb' }} />

          {/* Footer */}
          <Section style={{ textAlign: 'center', padding: '20px 0 0' }}>
            <Text style={{ color: '#9ca3af', fontSize: '12px', margin: '0' }}>
              This is an automated notification from Nova Store
            </Text>
            <Text style={{ color: '#9ca3af', fontSize: '12px', marginTop: '5px' }}>
              © {new Date().getFullYear()} Nova. All rights reserved.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}