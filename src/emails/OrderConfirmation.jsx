import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Text,
  Hr,
  Img,
  Row,
  Column,
  Button,
} from '@react-email/components';

export default function OrderConfirmationEmail({ order }) {
  if (!order) return null;

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <Html>
      <Head />
      <Body style={{ fontFamily: 'Arial, sans-serif', backgroundColor: '#f6f9fc', padding: '20px' }}>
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
            <Text style={{ fontSize: '28px', fontWeight: 'bold', color: '#4f46e5', margin: '0' }}>
              ✦ Nova
            </Text>
            <Text style={{ color: '#666', fontSize: '14px', margin: '5px 0 0' }}>
              Premium Online Shopping
            </Text>
          </Section>

          <Hr style={{ borderColor: '#e5e7eb' }} />

          {/* Success Message */}
          <Section style={{ textAlign: 'center', padding: '20px 0' }}>
            <Text style={{ fontSize: '32px', margin: '0' }}>🎉</Text>
           
            <Text style={{ color: '#6b7280', fontSize: '14px', margin: '0' }}>
              We'll send you a confirmation when it ships.
            </Text>
             <Text style={{ fontSize:''}}>
              Thank You for Your Order!
            </Text>
          </Section>

          <Hr style={{ borderColor: '#e5e7eb' }} />

          {/* Order Details */}
          <Section style={{ padding: '15px 0' }}>
            <Text style={{ fontWeight: 'bold', fontSize: '16px', color: '#1f2937' }}>
              Order Details
            </Text>
            <Row>
              <Column style={{ width: '50%' }}>
                <Text style={{ margin: '5px 0', color: '#6b7280', fontSize: '12px' }}>Order Number</Text>
                <Text style={{ margin: '0 0 10px', fontWeight: '600', color: '#1f2937' }}>
                  #{order.orderNumber || 'N/A'}
                </Text>
              </Column>
              <Column style={{ width: '50%' }}>
                <Text style={{ margin: '5px 0', color: '#6b7280', fontSize: '12px' }}>Order Date</Text>
                <Text style={{ margin: '0 0 10px', fontWeight: '600', color: '#1f2937' }}>
                  {formatDate(order.createdAt)}
                </Text>
              </Column>
            </Row>
            <Row>
              <Column style={{ width: '50%' }}>
                <Text style={{ margin: '5px 0', color: '#6b7280', fontSize: '12px' }}>Payment Method</Text>
                <Text style={{ margin: '0 0 10px', fontWeight: '600', color: '#1f2937' }}>
                  {order.paymentMethod || 'Cash on Delivery'}
                </Text>
              </Column>
              <Column style={{ width: '50%' }}>
                <Text style={{ margin: '5px 0', color: '#6b7280', fontSize: '12px' }}>Order Status</Text>
                <Text style={{ margin: '0 0 10px', fontWeight: '600', color: '#f59e0b' }}>
                  {order.status || 'Pending'}
                </Text>
              </Column>
            </Row>
          </Section>

          <Hr style={{ borderColor: '#e5e7eb' }} />

          {/* Items */}
          <Section style={{ padding: '15px 0' }}>
            <Text style={{ fontWeight: 'bold', fontSize: '16px', color: '#1f2937' }}>
              Order Items ({order.totalItems || order.items?.length || 0})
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
                    padding: '10px 0',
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

          {/* Shipping Address */}
          <Section style={{ padding: '15px 0' }}>
            <Text style={{ fontWeight: 'bold', fontSize: '16px', color: '#1f2937' }}>
              Shipping Address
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
            <Text style={{ margin: '2px 0', color: '#6b7280' }}>
              📞 {order.shippingAddress?.phone}
            </Text>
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

          {/* Footer */}
          <Section style={{ textAlign: 'center', padding: '20px 0 0' }}>
            <Button
              href={`${process.env.NEXTAUTH_URL}/orders/${order._id}`}
              style={{
                backgroundColor: '#4f46e5',
                color: '#ffffff',
                padding: '12px 30px',
                borderRadius: '8px',
                textDecoration: 'none',
                fontWeight: '600',
                fontSize: '14px',
                display: 'inline-block',
              }}
            >
              View Your Order
            </Button>
            <Text style={{ color: '#9ca3af', fontSize: '12px', marginTop: '20px' }}>
              Need help? Contact us at{' '}
              <a href="mailto:support@nova.com" style={{ color: '#4f46e5' }}>
                support@nova.com
              </a>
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