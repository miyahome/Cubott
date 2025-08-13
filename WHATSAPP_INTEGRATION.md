# WhatsApp Integration for Customer Service Requests

## Overview

AgriFlow now supports WhatsApp integration as an alternative to the traditional web-based customer request form. Farmers can send messages to your WhatsApp Business number and get guided through an interactive chat flow to submit service requests.

## How It Works

### Interactive Chat Flow

When a farmer sends a message to your WhatsApp Business number, they are automatically guided through collecting all the same information as the web form:

1. **Service Type**: Service/Oil Change or Vehicle Breakdown
2. **Customer Name**: Full name validation (minimum 2 characters)
3. **Chassis Number**: WDH + 10 digits format with validation
4. **Primary Phone**: 10-digit phone number
5. **Alternate Phone**: Secondary contact number
6. **Current Location**: Detailed address including village, district, landmarks
7. **Meter Reading**: Current tractor hours
8. **Problem Description**: Detailed issue description (minimum 20 characters)

### Smart Features

- **Auto-lookup**: If chassis number is found in the system, customer details are pre-filled
- **Step Skipping**: Known customer data automatically skips relevant questions
- **Validation**: Each input is validated with helpful error messages
- **Session Management**: Conversation state is maintained for up to 1 hour
- **Multi-tenant Support**: Automatically routes to correct dealer based on phone number

### Example Chat Flow

```
🚜 Welcome to AgriFlow Support!

I'll help you submit a service request. Is this for:

1️⃣ Regular Service
2️⃣ Breakdown/Emergency

Please reply with 1 or 2.

---

👤 What is your full name?

---

🏷️ Please provide your tractor's chassis number.

It should start with "WDH" followed by 10 digits (e.g., WDH1234567890)

---

✅ Found your details:
📝 Name: John Farmer
📱 Phone: 9876543210

---

📍 Where is your tractor currently located?

Please provide detailed address including:
- Village/Town
- District
- Nearby landmarks

---

⏱️ What is the current meter reading (hours) of your tractor?

---

📝 Please describe the problem or service needed in detail.

Include:
- Specific symptoms
- When the problem started
- Any unusual sounds or behaviors

---

✅ Service request submitted successfully!

🎫 Ticket Number: SR-A001

Our team will contact you shortly to schedule the service.

Thank you for choosing AgriFlow! 🚜
```

## Technical Implementation

### Backend Components

1. **WhatsApp Webhook Handler** (`server/whatsappWebhook.ts`)
   - Processes incoming WhatsApp messages
   - Manages chat session state
   - Validates user inputs
   - Handles customer data lookup

2. **Webhook Endpoints** (`server/routes.ts`)
   - `GET /webhook/whatsapp` - Webhook verification
   - `POST /webhook/whatsapp` - Message processing

3. **Session Management**
   - In-memory chat sessions (use Redis in production)
   - Automatic cleanup after 1 hour of inactivity
   - State preservation across conversation steps

### Configuration

The system includes the following configurable elements:

- **Tenant Mapping**: Associates phone numbers with specific dealers
- **Verification Token**: WhatsApp webhook verification
- **Rate Limiting**: Prevents abuse with 100 requests per 15 minutes
- **Message Templates**: Customizable question flows

## Production Setup

### Prerequisites

1. **WhatsApp Business API Account**
   - Facebook Business Manager account
   - WhatsApp Business API access
   - Phone number verification

2. **Facebook App Configuration**
   - Create Facebook App
   - Enable WhatsApp Business API
   - Configure webhook URL
   - Generate access tokens

3. **Environment Variables**
   ```env
   WHATSAPP_VERIFY_TOKEN=your_verification_token
   WHATSAPP_ACCESS_TOKEN=your_access_token
   WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
   ```

### Webhook Setup

1. **Verification URL**: `https://yourdomain.com/webhook/whatsapp`
2. **Verify Token**: Set in environment variables
3. **Subscription Fields**: `messages`

### Message Sending Integration

Update the `sendWhatsAppMessage` function in `server/whatsappWebhook.ts` with your WhatsApp Business API credentials:

```typescript
async function sendWhatsAppMessage(phoneNumber: string, message: string): Promise<void> {
  const response = await axios.post(
    `https://graph.facebook.com/v17.0/${PHONE_NUMBER_ID}/messages`,
    {
      messaging_product: "whatsapp",
      to: phoneNumber,
      text: { body: message }
    },
    {
      headers: {
        'Authorization': `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      }
    }
  );
}
```

## Testing

### Local Testing

Use the WhatsApp Test page at `/whatsapp-test` to simulate webhook messages and test the chat flow without requiring actual WhatsApp Business API setup.

### Production Testing

1. Send a message to your WhatsApp Business number
2. Follow the interactive prompts
3. Verify service request creation in the AgriFlow dashboard

## Benefits

### For Farmers
- **Familiar Interface**: Uses WhatsApp, which most farmers already use
- **No App Installation**: Works directly in WhatsApp
- **Guided Process**: Step-by-step assistance prevents errors
- **Language Support**: Can be easily localized

### For Dealers
- **Reduced Support Load**: Automated data collection
- **Better Data Quality**: Validation ensures complete information
- **Same Backend**: Uses existing service request system
- **Multi-channel Support**: Web form and WhatsApp options

## Customization

### Message Templates
- Modify questions in `CHAT_STEPS` array
- Add/remove validation rules
- Customize success messages

### Tenant Routing
- Update `getTenantFromPhoneNumber` function
- Implement custom routing logic
- Support multiple dealers per phone number

### Validation Rules
- Modify field validation functions
- Add custom business rules
- Implement conditional logic

## Troubleshooting

### Common Issues

1. **Webhook Not Receiving Messages**
   - Verify webhook URL is accessible
   - Check verification token matches
   - Ensure HTTPS is enabled

2. **Message Sending Fails**
   - Verify WhatsApp access token
   - Check phone number ID
   - Ensure proper permissions

3. **Session State Lost**
   - Check session cleanup intervals
   - Verify memory usage
   - Consider Redis for production

### Debug Logging

The system includes comprehensive logging for troubleshooting:
- Webhook message reception
- Chat session state changes
- Validation errors
- Service request creation

## Security Considerations

- **Rate Limiting**: Prevents webhook abuse
- **Input Validation**: All user inputs are validated
- **Session Isolation**: Each chat session is independent
- **Tenant Security**: Data is properly scoped to dealers

## Future Enhancements

### Planned Features
- **Media Support**: Photo uploads for chassis and problem images
- **Multi-language**: Support for local languages
- **Voice Messages**: Audio input processing
- **Scheduling**: Direct appointment booking
- **Status Updates**: Automatic progress notifications

### Integration Opportunities
- **Payment Processing**: WhatsApp Pay integration
- **Location Services**: GPS coordinates for service location
- **Document Sharing**: Warranty and service history
- **Video Calls**: Remote diagnosis support