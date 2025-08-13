import express from 'express';
import rateLimit from 'express-rate-limit';
import { storage } from './storage';

// Rate limiting for WhatsApp webhook
const webhookLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many webhook requests from this IP'
});

// Types for WhatsApp webhook
interface WhatsAppMessage {
  from: string;
  text?: {
    body: string;
  };
  image?: {
    id: string;
    mime_type: string;
    sha256: string;
    caption?: string;
  };
  video?: {
    id: string;
    mime_type: string;
    sha256: string;
    caption?: string;
  };
  document?: {
    id: string;
    mime_type: string;
    sha256: string;
    filename?: string;
    caption?: string;
  };
  timestamp: string;
}

interface WhatsAppWebhookPayload {
  object: string;
  entry: Array<{
    id: string;
    changes: Array<{
      value: {
        messaging_product: string;
        metadata: {
          display_phone_number: string;
          phone_number_id: string;
        };
        messages?: WhatsAppMessage[];
      };
    }>;
  }>;
}

// Chat session state
interface ChatSession {
  phoneNumber: string;
  tenantId: string;
  currentStep: number;
  data: Partial<ServiceRequestData>;
  createdAt: Date;
  lastActivity: Date;
}

interface ServiceRequestData {
  type: 'service' | 'breakdown';
  customerName: string;
  chassisNumber: string;
  currentLocation: string;
  customerPhone: string;
  alternatePhone: string;
  kmsDriven: number;
  description: string;
  vehicleModel?: string;
  yearOfPurchase?: number;
  attachments?: Array<{
    type: 'image' | 'video' | 'document';
    id: string;
    mimeType: string;
    caption?: string;
    filename?: string;
  }>;
}

// In-memory chat sessions (in production, use Redis or database)
const chatSessions = new Map<string, ChatSession>();

// Enhanced session persistence for production
function saveSessionToMemory(phoneNumber: string, session: ChatSession): void {
  chatSessions.set(phoneNumber, {
    ...session,
    lastActivity: new Date() // Always update last activity
  });
}

// Chat flow steps
const CHAT_STEPS = [
  {
    key: 'serviceType',
    question: '🚜 Welcome to Adwitha Agros Support!\n\nIs this for:\n\n1️⃣ Regular Service\n2️⃣ Breakdown/Emergency\n\nPlease reply with 1 or 2.',
    field: 'type',
    validation: (input: string) => {
      const choice = input.trim();
      if (choice === '1' || choice.toLowerCase() === 'service') return { valid: true, value: 'service' };
      if (choice === '2' || choice.toLowerCase() === 'breakdown') return { valid: true, value: 'breakdown' };
      return { valid: false, error: 'Please reply with 1 for Service or 2 for Breakdown' };
    }
  },
  {
    key: 'chassisNumber',
    question: '🏷️ Please provide your Machine\'s chassis number.\nIt should start with "WDH" followed by 10 digits (e.g., WDH1234567890)',
    field: 'chassisNumber',
    validation: (input: string) => {
      const chassis = input.trim().toUpperCase();
      const regex = /^WDH\d{10}$/;
      if (regex.test(chassis)) return { valid: true, value: chassis };
      return { valid: false, error: 'Chassis number must be WDH followed by 10 digits (e.g., WDH1234567890)' };
    }
  },
  {
    key: 'kmsDriven',
    question: '⏱️ What is the current meter reading (hours) of your Machine?',
    field: 'kmsDriven',
    validation: (input: string) => {
      const reading = parseInt(input.trim());
      if (!isNaN(reading) && reading >= 0) return { valid: true, value: reading };
      return { valid: false, error: 'Please provide a valid meter reading (numbers only)' };
    }
  },
  {
    key: 'alternatePhone',
    question: '📞 Please provide an alternate contact number (if different from your WhatsApp number).\n\nType "same" if no alternate number.',
    field: 'alternatePhone',
    validation: (input: string) => {
      const phone = input.trim();
      if (phone.toLowerCase() === 'same' || phone.toLowerCase() === 'no') return { valid: true, value: 'same' };
      if (phone.length >= 10) return { valid: true, value: phone };
      return { valid: false, error: 'Please provide a valid phone number or type "same"' };
    }
  },
  {
    key: 'description',
    question: '📝 Please describe the problem or service needed in detail.\n\nInclude:\n- Specific symptoms\n- When the problem started\n- Any unusual sounds or behaviors',
    field: 'description',
    validation: (input: string) => {
      const desc = input.trim();
      if (desc.length >= 20) return { valid: true, value: desc };
      return { valid: false, error: 'Please provide a detailed description (at least 20 characters)' };
    }
  },
  {
    key: 'attachments',
    question: '📷 You can now send photos or videos of the problem (optional).\n\nSend images/videos or type "skip" to continue.',
    field: 'attachments',
    validation: (input: string) => {
      const skipWords = ['skip', 'no', 'continue', 'done'];
      if (skipWords.includes(input.trim().toLowerCase())) {
        return { valid: true, value: 'skip' };
      }
      // For media messages, validation will be handled in processChatMessage
      return { valid: true, value: input };
    }
  },

];

import { getTenantFromWhatsAppConfig } from './whatsapp-config';

// Helper function to get tenant from WhatsApp context
function getTenantFromWhatsApp(phoneNumber: string, businessId?: string): string {
  const tenantId = getTenantFromWhatsAppConfig(businessId);
  console.log(`WhatsApp tenant resolution: phoneNumber=${phoneNumber}, businessId=${businessId || 'undefined'}, resolved tenantId=${tenantId}`);
  return tenantId;
}

// Helper function to send WhatsApp message
// Store responses for testing (in production, this would call WhatsApp Business API)
const testResponses = new Map<string, Array<{message: string, timestamp: Date}>>();

async function sendWhatsAppMessage(phoneNumber: string, message: string): Promise<void> {
  try {
    // Implementation depends on your WhatsApp Business API provider
    // This is a placeholder - replace with actual API call
    console.log(`Sending WhatsApp message to ${phoneNumber}: ${message}`);
    
    // Store response for testing purposes
    if (!testResponses.has(phoneNumber)) {
      testResponses.set(phoneNumber, []);
    }
    testResponses.get(phoneNumber)!.push({
      message: message,
      timestamp: new Date()
    });
    
    // Example for WhatsApp Business API:
    // const response = await axios.post(`https://graph.facebook.com/v17.0/${PHONE_NUMBER_ID}/messages`, {
    //   messaging_product: "whatsapp",
    //   to: phoneNumber,
    //   text: { body: message }
    // }, {
    //   headers: {
    //     'Authorization': `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
    //     'Content-Type': 'application/json'
    //   }
    // });
    
  } catch (error) {
    console.error('Error sending WhatsApp message:', error);
  }
}

// Function to get test responses for a phone number
function getTestResponses(phoneNumber: string) {
  return testResponses.get(phoneNumber) || [];
}

// Function to clear test responses for a phone number
function clearTestResponses(phoneNumber: string) {
  testResponses.delete(phoneNumber);
}

// Function to clear a chat session
function clearChatSession(phoneNumber: string) {
  const sessionKey = phoneNumber;
  console.log(`Clearing chat session for ${phoneNumber}`);
  chatSessions.delete(sessionKey);
  // Also clear test responses
  testResponses.delete(phoneNumber);
}

// Helper function to process chat message
async function processChatMessage(phoneNumber: string, message: WhatsAppMessage | string, businessId?: string): Promise<void> {
  // Handle backward compatibility
  const messageText = typeof message === 'string' ? message : (message.text?.body || '');
  const hasMedia = typeof message === 'object' && !!(message.image || message.video || message.document);
  const mediaInfo = typeof message === 'object' ? {
    image: message.image,
    video: message.video,
    document: message.document
  } : null;
  const sessionKey = phoneNumber;
  let session = chatSessions.get(sessionKey);
  
  if (!session) {
    // Start new session
    const tenantId = getTenantFromWhatsApp(phoneNumber, businessId);
    // Add tenant validation
    const tenantExists = await storage.getTenant(tenantId);
    if (!tenantExists) {
      console.error(`Invalid tenant ID ${tenantId} resolved for WhatsApp session`);
      throw new Error('Invalid tenant configuration');
    }
    session = {
      phoneNumber,
      currentStep: 0,
      tenantId,
      data: {},
      createdAt: new Date(),
      lastActivity: new Date()
    };
    saveSessionToMemory(sessionKey, session);
    
    // Send first question (service type)
    await sendWhatsAppMessage(phoneNumber, CHAT_STEPS[0].question);
    return; // No processing lock set yet for new sessions
  } else {
    session.lastActivity = new Date();
    // Update session immediately to prevent any race conditions
    saveSessionToMemory(sessionKey, session);
  }
  
  // Check if session is already completed
  if ((session as any).completed) {
    console.log('Session already completed, ignoring further messages');
    return;
  }

  // Add processing lock to prevent race conditions
  if ((session as any).processing) {
    console.log('Session currently processing, ignoring duplicate message');
    return;
  }
  (session as any).processing = true;
  saveSessionToMemory(sessionKey, session);
  
  // Add session timeout check (30 minutes) and session recovery
  const sessionTimeout = 30 * 60 * 1000; // 30 minutes
  if (Date.now() - session.lastActivity.getTime() > sessionTimeout) {
    console.log('Session timed out, clearing session and starting fresh');
    chatSessions.delete(sessionKey);
    // Release processing lock before timeout
    (session as any).processing = false;
    saveSessionToMemory(sessionKey, session);
    await sendWhatsAppMessage(phoneNumber, '⏰ Your session has timed out. Please start again by typing any message.');
    return;
  }
  
  // Production-specific: Validate session integrity
  if (!session.tenantId || !session.data) {
    console.error('Corrupted session detected, recreating session');
    chatSessions.delete(sessionKey);
    // Release processing lock before recreating
    (session as any).processing = false;
    const tenantId = getTenantFromWhatsApp(phoneNumber, businessId);
    session = {
      phoneNumber,
      currentStep: 0,
      tenantId,
      data: {},
      createdAt: new Date(),
      lastActivity: new Date()
    };
    saveSessionToMemory(sessionKey, session);
    await sendWhatsAppMessage(phoneNumber, CHAT_STEPS[0].question);
    return;
  }
  
  if (session.currentStep < CHAT_STEPS.length) {
    // Validate current step input
    const stepConfig = CHAT_STEPS[session.currentStep];
    console.log(`Validating step ${session.currentStep} (${stepConfig.key}) with input: "${messageText}"`);
    const validation = stepConfig.validation(messageText);
    
    if (validation.valid) {
      // Store the validated data
      (session.data as any)[stepConfig.field] = validation.value;
      console.log(`Step ${session.currentStep} (${stepConfig.field}) validated successfully, stored value:`, validation.value, `(type: ${typeof validation.value})`);
      
      // Move to next step IMMEDIATELY - before any async operations
      session.currentStep++;
      saveSessionToMemory(sessionKey, session); // Save state immediately
      console.log(`Moved to step ${session.currentStep} of ${CHAT_STEPS.length}`);
      
      // Now handle special cases like customer lookup AFTER moving to next step
      if (stepConfig.field === 'chassisNumber') {
        try {
          const result = await storage.lookupCustomerByChassisNumber(session.tenantId, validation.value as string);
          if (result && result.name) {
            // Pre-populate known customer data
            session.data.customerName = result.name;
            session.data.customerPhone = result.phone || '';
            session.data.currentLocation = result.address || 'To be confirmed';
            
            // Show found customer details
            let skipMessage = `✅ Found your details:\n📝 Name: ${result.name}`;
            if (result.phone) {
              skipMessage += `\n📱 Phone: ${result.phone}`;
            }
            if (result.alternatePhone) {
              skipMessage += `\n📞 Alt Phone: ${result.alternatePhone}`;
              session.data.alternatePhone = result.alternatePhone;
            }
            
            await sendWhatsAppMessage(phoneNumber, skipMessage);
            saveSessionToMemory(sessionKey, session); // Save updated data
          }
        } catch (error) {
          console.error('Error looking up customer:', error);
        }
        // Don't return here - let normal flow continue to send next question
      }
      
      // Special handling for attachments step
      if (stepConfig.key === 'attachments') {
        if (validation.value === 'skip') {
          // User wants to skip attachments - proceed to next step
          console.log('User chose to skip attachments, proceeding to complete service request');
          // Don't return here, let the normal flow continue to move to next step
        } else if (hasMedia) {
          // Process media attachment
          if (!session.data.attachments) {
            session.data.attachments = [];
          }
          
          if (mediaInfo?.image) {
            session.data.attachments.push({
              type: 'image',
              id: mediaInfo.image.id,
              mimeType: mediaInfo.image.mime_type,
              caption: mediaInfo.image.caption
            });
            await sendWhatsAppMessage(phoneNumber, '✅ Image received! Send more images/videos or type "done" to finish.');
            // Release processing lock before returning
            (session as any).processing = false;
            saveSessionToMemory(sessionKey, session);
            return; // Stay on same step to allow multiple attachments
          }
          
          if (mediaInfo?.video) {
            session.data.attachments.push({
              type: 'video',
              id: mediaInfo.video.id,
              mimeType: mediaInfo.video.mime_type,
              caption: mediaInfo.video.caption
            });
            await sendWhatsAppMessage(phoneNumber, '✅ Video received! Send more images/videos or type "done" to finish.');
            // Release processing lock before returning
            (session as any).processing = false;
            saveSessionToMemory(sessionKey, session);
            return; // Stay on same step to allow multiple attachments
          }
          
          if (mediaInfo?.document) {
            session.data.attachments.push({
              type: 'document',
              id: mediaInfo.document.id,
              mimeType: mediaInfo.document.mime_type,
              caption: mediaInfo.document.caption,
              filename: mediaInfo.document.filename
            });
            await sendWhatsAppMessage(phoneNumber, '✅ Document received! Send more images/videos or type "done" to finish.');
            // Release processing lock before returning
            (session as any).processing = false;
            saveSessionToMemory(sessionKey, session);
            return; // Stay on same step to allow multiple attachments
          }
        }
      }
      
      // Continue to next step or complete
      console.log(`Checking next step: currentStep=${session.currentStep}, totalSteps=${CHAT_STEPS.length}`);
      if (session.currentStep < CHAT_STEPS.length) {
        const nextStep = CHAT_STEPS[session.currentStep];
        console.log(`Moving to next step: ${nextStep.key}`);
        await sendWhatsAppMessage(phoneNumber, nextStep.question);
      } else {
        // All steps completed - create service request
        console.log('All steps completed, creating service request');
        await completeServiceRequest(session);
      }
    } else {
      // Invalid input - ask again
      const errorMessage = 'error' in validation ? validation.error : 'Invalid input';
      await sendWhatsAppMessage(phoneNumber, `❌ ${errorMessage}\n\n${stepConfig.question}`);
    }
  }

  // Release processing lock
  (session as any).processing = false;
  saveSessionToMemory(sessionKey, session);
}

// Function to complete service request
async function completeServiceRequest(session: ChatSession): Promise<void> {
  try {
    console.log('Creating service request from completed chat session');
    console.log('Session data:', JSON.stringify(session.data, null, 2));
    
    // Validate required fields
    const missingFields = [];
    if (!session.data.type) missingFields.push('type');
    if (!session.data.chassisNumber) missingFields.push('chassisNumber');
    if (!session.data.description) missingFields.push('description');
    
    // Check that kmsDriven is available (either as number or parseable string)
    if (session.data.kmsDriven === undefined || session.data.kmsDriven === null) {
      missingFields.push('kmsDriven');
    }
    
    if (missingFields.length > 0) {
      console.error('Missing required fields:', missingFields);
      await sendWhatsAppMessage(session.phoneNumber, 
        `❌ Missing required information: ${missingFields.join(', ')}. Please start the process again.`
      );
      return;
    }
    
    // Check for duplicate service request in the last 5 minutes to prevent rapid submissions
    const existingRequests = await storage.getServiceRequestsByTenant(session.tenantId);
    const recentDuplicate = existingRequests.find((req: any) => 
      req.chassisNumber === session.data.chassisNumber && 
      req.customerPhone === session.phoneNumber &&
      // Check if created within the last 5 minutes
      new Date().getTime() - new Date(req.createdAt).getTime() < 5 * 60 * 1000
    );

    if (recentDuplicate) {
      console.log('Duplicate service request detected, skipping creation');
      await sendWhatsAppMessage(session.phoneNumber, `✅ Your service request ${recentDuplicate.ticketNumber} was already created successfully!`);
      (session as any).completed = true;
      saveSessionToMemory(session.phoneNumber, session);
      return;
    }
    
    // Create the service request using the correct schema
    const serviceRequestData = {
      tenantId: session.tenantId,
      type: (session.data.type === 'breakdown' ? 'breakdown' : 'service') as 'service' | 'breakdown',
      description: session.data.description || '',
      priority: (session.data.type === 'breakdown' ? 'urgent' : 'normal') as 'normal' | 'high' | 'urgent',
      currentLocation: session.data.currentLocation || 'Not specified',
      customerPhone: session.phoneNumber,
      alternatePhone: session.data.alternatePhone === 'same' ? null : (session.data.alternatePhone || null),
      meterReading: typeof session.data.kmsDriven === 'number' ? session.data.kmsDriven : parseInt(String(session.data.kmsDriven)) || 0,
      chassisNumber: session.data.chassisNumber || '',
      customerName: session.data.customerName || 'WhatsApp Customer',
      warrantyStatus: 'unknown' as const
    };
    
    console.log('Creating service request with data:', serviceRequestData);
    
    // Save to database
    const createdServiceRequest = await storage.createServiceRequest(serviceRequestData);
    
    // Mark session as completed and release processing lock
    (session as any).completed = true;
    (session as any).processing = false;
    saveSessionToMemory(session.phoneNumber, session);
    
    // Send confirmation message
    const confirmationMessage = `✅ Service request created successfully!\n\n` +
      `📋 Ticket: ${createdServiceRequest.ticketNumber}\n` +
      `🚜 Machine: ${session.data.chassisNumber}\n` +
      `📱 Contact: ${session.phoneNumber}\n` +
      `📍 Location: ${session.data.currentLocation}\n\n` +
      `Our team will contact you soon for service scheduling.\n\n` +
      `Thank you for choosing Adwitha Agros!`;
    
    await sendWhatsAppMessage(session.phoneNumber, confirmationMessage);
    
    console.log(`Service request ${createdServiceRequest.ticketNumber} created successfully from WhatsApp chat with ID: ${createdServiceRequest.id}`);
    
  } catch (error) {
    console.error('Error completing service request:', error);
    // Release processing lock on error
    (session as any).processing = false;
    saveSessionToMemory(session.phoneNumber, session);
    await sendWhatsAppMessage(session.phoneNumber, 
      '❌ There was an error creating your service request. Please try again or contact our support team directly.'
    );
  }
}

// Note: Ticket number generation is now handled by storage.createServiceRequest()

// Export functions for use in routes
export { 
  webhookLimiter, 
  processChatMessage, 
  getTestResponses, 
  clearTestResponses,
  clearChatSession,
  WhatsAppWebhookPayload,
  WhatsAppMessage
};