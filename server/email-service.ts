import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
  },
});

export async function sendRedemptionRequestEmail(
  wellOwnerEmail: string,
  wellOwnerName: string,
  userEmail: string,
  tokensRedeemed: number,
  gallonsReceived: number,
  location: string
) {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: wellOwnerEmail,
    subject: 'New G69 Water Redemption Request',
    html: `
      <h2>New Redemption Request</h2>
      <p>Hi ${wellOwnerName},</p>
      <p>You have a new water redemption request at your well location:</p>
      <ul>
        <li><strong>Location:</strong> ${location}</li>
        <li><strong>User:</strong> ${userEmail}</li>
        <li><strong>Tokens to Redeem:</strong> ${tokensRedeemed} G69 (${gallonsReceived.toFixed(2)} gallons)</li>
      </ul>
      <p>Please log in to your Well Owner Dashboard to confirm or decline this request.</p>
      <p>Best regards,<br>Genesis6:9 Platform</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Redemption request email sent to well owner:', wellOwnerEmail);
  } catch (error) {
    console.error('Failed to send redemption request email:', error);
    throw error;
  }
}

export async function sendRedemptionConfirmedEmail(
  userEmail: string,
  userName: string,
  tokensRedeemed: number,
  gallonsReceived: number,
  location: string,
  pickupDate?: Date
) {
  const pickupInfo = pickupDate 
    ? `<p><strong>Pickup Date:</strong> ${pickupDate.toLocaleString()}</p>` 
    : '';

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: userEmail,
    subject: 'G69 Redemption Confirmed!',
    html: `
      <h2>Your Redemption Has Been Confirmed</h2>
      <p>Hi ${userName},</p>
      <p>Great news! The well owner has confirmed your water redemption:</p>
      <ul>
        <li><strong>Location:</strong> ${location}</li>
        <li><strong>Tokens Redeemed:</strong> ${tokensRedeemed} G69</li>
        <li><strong>Water Amount:</strong> ${gallonsReceived.toFixed(2)} gallons</li>
      </ul>
      ${pickupInfo}
      <p>Please visit the location to collect your water.</p>
      <p>Best regards,<br>Genesis6:9 Platform</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Redemption confirmed email sent to user:', userEmail);
  } catch (error) {
    console.error('Failed to send redemption confirmed email:', error);
    throw error;
  }
}

export async function sendRedemptionDeclinedEmail(
  userEmail: string,
  userName: string,
  tokensRedeemed: number,
  location: string
) {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: userEmail,
    subject: 'G69 Redemption Request Declined',
    html: `
      <h2>Redemption Request Not Available</h2>
      <p>Hi ${userName},</p>
      <p>Unfortunately, the well owner was unable to fulfill your redemption request at this time:</p>
      <ul>
        <li><strong>Location:</strong> ${location}</li>
        <li><strong>Tokens:</strong> ${tokensRedeemed} G69</li>
      </ul>
      <p>Your tokens have been refunded to your account. You can try redeeming at a different location or at a later time.</p>
      <p>Best regards,<br>Genesis6:9 Platform</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Redemption declined email sent to user:', userEmail);
  } catch (error) {
    console.error('Failed to send redemption declined email:', error);
    throw error;
  }
}

export async function sendContactFormEmail(
  name: string,
  email: string,
  message: string
) {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: process.env.EMAIL_USER,
    replyTo: email,
    subject: `G69 Contact Form: Message from ${name}`,
    html: `
      <h2>New Contact Form Submission</h2>
      <p><strong>From:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Message:</strong></p>
      <p>${message.replace(/\n/g, '<br>')}</p>
      <hr>
      <p><em>Sent via Genesis6:9 contact form</em></p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Contact form email sent from:', email);
  } catch (error) {
    console.error('Failed to send contact form email:', error);
    throw error;
  }
}

export async function sendReferralRewardEmail(
  referrerEmail: string,
  referrerName: string,
  tokensAwarded: number,
  wellName: string
) {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: referrerEmail,
    subject: 'Congratulations! You Earned Referral Rewards 🎉',
    html: `
      <h2 style="color: #16a34a;">Referral Reward Earned!</h2>
      <p>Hi ${referrerName},</p>
      <p>Great news! A well you referred has been verified by the community, and you've earned your referral reward!</p>
      <div style="background-color: #f0fdf4; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="color: #16a34a; margin-top: 0;">Reward Details</h3>
        <ul style="list-style: none; padding: 0;">
          <li><strong>Well Verified:</strong> ${wellName}</li>
          <li><strong>Tokens Awarded:</strong> ${tokensAwarded.toLocaleString()} G69</li>
          <li><strong>Estimated Value:</strong> ~$56</li>
        </ul>
      </div>
      <p>Your tokens have been automatically added to your account and are available immediately for trading or redemption.</p>
      <p><strong>Keep earning more!</strong> Share your referral link with other well owners to continue earning rewards. Each verified well earns you 100,000 tokens.</p>
      <p>Log in to your dashboard to view your tokens and get your referral link.</p>
      <p>Best regards,<br>Genesis6:9 Platform</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Referral reward email sent to:', referrerEmail);
  } catch (error) {
    console.error('Failed to send referral reward email:', error);
    throw error;
  }
}

export async function sendDeliveryConfirmationEmail(
  userEmail: string,
  userName: string,
  orderId: string,
  cases: number,
  tokensRedeemed: number,
  shippingAddress: {
    name: string;
    street: string;
    street2?: string;
    city: string;
    state: string;
    zip: string;
    phone?: string;
  },
  containerCost: number,
  shippingCost: number,
  handlingFee: number
) {
  const totalBottles = cases * 6;
  const gallons = tokensRedeemed / 128;
  const totalCost = containerCost + shippingCost + handlingFee;
  
  const addressLine2 = shippingAddress.street2 ? `<br>${shippingAddress.street2}` : '';

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: userEmail,
    subject: 'G69 Delivery Order Confirmed! 🚚',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #16a34a;">Your G69 Water Delivery is Confirmed!</h2>
        <p>Hi ${userName},</p>
        <p>Great news! Your water delivery order has been confirmed and is being processed.</p>
        
        <div style="background-color: #f0fdf4; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #16a34a; margin-top: 0;">Order Details</h3>
          <p><strong>Order ID:</strong> ${orderId}</p>
          <p><strong>Cases Ordered:</strong> ${cases} case${cases > 1 ? 's' : ''} (${totalBottles} bottles)</p>
          <p><strong>Tokens Burned:</strong> ${tokensRedeemed.toLocaleString()} G69 (${gallons.toFixed(2)} gallons)</p>
        </div>

        <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #374151; margin-top: 0;">Shipping To</h3>
          <p style="margin: 5px 0;">${shippingAddress.name}</p>
          <p style="margin: 5px 0;">${shippingAddress.street}${addressLine2}</p>
          <p style="margin: 5px 0;">${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.zip}</p>
          ${shippingAddress.phone ? `<p style="margin: 5px 0;">Phone: ${shippingAddress.phone}</p>` : ''}
        </div>

        <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #374151; margin-top: 0;">Payment Summary</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">Container Cost (${cases} case${cases > 1 ? 's' : ''})</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb; text-align: right;">$${containerCost.toFixed(2)}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">Shipping</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb; text-align: right;">$${shippingCost.toFixed(2)}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">Handling Fee</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb; text-align: right;">$${handlingFee.toFixed(2)}</td>
            </tr>
            <tr>
              <td style="padding: 12px 0; font-weight: bold;">Total Paid</td>
              <td style="padding: 12px 0; text-align: right; font-weight: bold; color: #16a34a;">$${totalCost.toFixed(2)}</td>
            </tr>
          </table>
        </div>

        <div style="background-color: #dbeafe; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6;">
          <p style="margin: 0;"><strong>What's Next?</strong></p>
          <p style="margin: 5px 0 0 0;">Your order is being prepared for shipment. You'll receive a tracking number via email once your water ships (typically within 2-3 business days).</p>
        </div>

        <p>Questions about your order? Reply to this email or visit your dashboard.</p>
        
        <p>Best regards,<br>Genesis6:9 Platform</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Delivery confirmation email sent to:', userEmail);
  } catch (error) {
    console.error('Failed to send delivery confirmation email:', error);
    throw error;
  }
}

export async function sendShipmentConfirmationEmail(
  userEmail: string,
  userName: string,
  orderId: string,
  cases: number,
  tokensRedeemed: number,
  shippingAddress: {
    name: string;
    street: string;
    street2?: string;
    city: string;
    state: string;
    zip: string;
    phone?: string;
  },
  containerCost: number,
  shippingCost: number,
  handlingFee: number,
  trackingNumber: string,
  shippingCarrier: string,
  estimatedDeliveryDate?: Date
) {
  const totalBottles = cases * 6;
  const gallons = tokensRedeemed / 128;
  const totalCost = containerCost + shippingCost + handlingFee;
  
  const addressLine2 = shippingAddress.street2 ? `<br>${shippingAddress.street2}` : '';
  const estimatedDeliveryText = estimatedDeliveryDate 
    ? `<p><strong>Estimated Delivery:</strong> ${estimatedDeliveryDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>`
    : '';

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: userEmail,
    subject: 'Your G69 Water Has Shipped! 📦',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #16a34a;">Your G69 Water is On Its Way!</h2>
        <p>Hi ${userName},</p>
        <p>Excellent news! Your water delivery has been shipped and is on its way to you.</p>
        
        <div style="background-color: #dbeafe; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6;">
          <h3 style="color: #1e40af; margin-top: 0;">📦 Tracking Information</h3>
          <p><strong>Carrier:</strong> ${shippingCarrier}</p>
          <p><strong>Tracking Number:</strong> <span style="font-family: monospace; background-color: #eff6ff; padding: 4px 8px; border-radius: 4px;">${trackingNumber}</span></p>
          ${estimatedDeliveryText}
          <p style="margin-top: 15px; font-size: 14px;">Track your shipment using the carrier's website or tracking number above.</p>
        </div>

        <div style="background-color: #f0fdf4; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #16a34a; margin-top: 0;">Order Summary</h3>
          <p><strong>Order ID:</strong> ${orderId}</p>
          <p><strong>Cases:</strong> ${cases} case${cases > 1 ? 's' : ''} (${totalBottles} bottles × 34oz)</p>
          <p><strong>Tokens Redeemed:</strong> ${tokensRedeemed.toLocaleString()} G69 (${gallons.toFixed(2)} gallons)</p>
        </div>

        <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #374151; margin-top: 0;">Shipping To</h3>
          <p style="margin: 5px 0;">${shippingAddress.name}</p>
          <p style="margin: 5px 0;">${shippingAddress.street}${addressLine2}</p>
          <p style="margin: 5px 0;">${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.zip}</p>
          ${shippingAddress.phone ? `<p style="margin: 5px 0;">Phone: ${shippingAddress.phone}</p>` : ''}
        </div>

        <div style="background-color: #fef3c7; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
          <p style="margin: 0;"><strong>💡 Delivery Tips</strong></p>
          <ul style="margin: 10px 0 0 0; padding-left: 20px;">
            <li>Someone should be available to receive the package</li>
            <li>Glass bottles - handle with care upon delivery</li>
            <li>Store in a cool, dry place away from direct sunlight</li>
          </ul>
        </div>

        <p>Questions about your shipment? Reply to this email or contact us through your dashboard.</p>
        
        <p>Thank you for choosing Genesis6:9!<br>Your trusted source for verified natural water.</p>
        
        <p style="font-size: 12px; color: #6b7280; margin-top: 30px;">
          Best regards,<br>Genesis6:9 Platform
        </p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Shipment confirmation email sent to:', userEmail);
  } catch (error) {
    console.error('Failed to send shipment confirmation email:', error);
    throw error;
  }
}
