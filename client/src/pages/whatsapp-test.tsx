import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MessageCircle, Send, Phone } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function WhatsAppTest() {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [message, setMessage] = useState("");
  const [chatHistory, setChatHistory] = useState<Array<{ from: string; message: string; timestamp: Date; type: 'user' | 'bot' }>>([]);
  const [botResponses, setBotResponses] = useState<Array<{ message: string; timestamp: string }>>([]);
  const { toast } = useToast();

  const simulateWebhook = async () => {
    if (!phoneNumber || !message) {
      toast({
        title: "Missing Information",
        description: "Please provide both phone number and message",
        variant: "destructive"
      });
      return;
    }

    try {
      // Simulate WhatsApp webhook payload
      const webhookPayload = {
        object: "whatsapp_business_account",
        entry: [{
          id: "test-entry",
          changes: [{
            value: {
              messaging_product: "whatsapp",
              metadata: {
                display_phone_number: "1234567890",
                phone_number_id: "test-phone-id"
              },
              messages: [{
                from: phoneNumber,
                text: {
                  body: message
                },
                timestamp: new Date().toISOString()
              }]
            }
          }]
        }]
      };

      const response = await fetch('/webhook/whatsapp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(webhookPayload)
      });

      if (response.ok) {
        setChatHistory(prev => [...prev, {
          from: phoneNumber,
          message: message,
          timestamp: new Date(),
          type: 'user'
        }]);
        
        setMessage("");
        
        // Add processing indicator immediately
        setChatHistory(prev => [...prev, {
          from: 'Cubott Bot',
          message: '⏳ Processing...',
          timestamp: new Date(),
          type: 'bot' as const
        }]);

        // Poll for bot responses with faster timing
        const pollForResponse = async (attempts = 0) => {
          try {
            const botResponse = await fetch(`/api/whatsapp/responses/${phoneNumber}`);
            if (botResponse.ok) {
              const responses = await botResponse.json();
              const newBotMessages = responses.slice(botResponses.length).map((resp: any) => ({
                from: 'Cubott Bot',
                message: resp.message,
                timestamp: new Date(resp.timestamp),
                type: 'bot' as const
              }));
              
              if (newBotMessages.length > 0) {
                // Remove processing indicator and add real responses
                setChatHistory(prev => {
                  const withoutProcessing = prev.filter(msg => msg.message !== '⏳ Processing...');
                  return [...withoutProcessing, ...newBotMessages];
                });
                setBotResponses(responses);
                return;
              }
            }
            
            // Retry up to 15 times with 100ms intervals (1.5 seconds total)
            if (attempts < 15) {
              setTimeout(() => pollForResponse(attempts + 1), 100);
            } else {
              // Remove processing indicator if no response
              setChatHistory(prev => prev.filter(msg => msg.message !== '⏳ Processing...'));
            }
          } catch (error) {
            console.error('Error fetching bot responses:', error);
            setChatHistory(prev => prev.filter(msg => msg.message !== '⏳ Processing...'));
          }
        };
        
        // Start polling immediately
        setTimeout(() => pollForResponse(), 50);
        
        toast({
          title: "Message Sent",
          description: "WhatsApp webhook simulated successfully",
        });
      } else {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to simulate webhook: ${error}`,
        variant: "destructive"
      });
    }
  };

  const startNewChat = async () => {
    setMessage("Hello, I need help with my tractor");
    
    // Clear bot responses for this number
    if (phoneNumber) {
      try {
        await fetch(`/api/whatsapp/responses/${phoneNumber}`, { method: 'DELETE' });
        setBotResponses([]);
        setChatHistory([]);
      } catch (error) {
        console.error('Error clearing responses:', error);
      }
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">WhatsApp Integration Test</h1>
          <p className="text-lg text-slate-600">
            Test the WhatsApp customer request flow that replaces the traditional web form
          </p>
        </div>

        {/* Top Row: Chat Window and Typing Window Side by Side */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Chat Window */}
          <Card className="h-96">
            <CardHeader>
              <CardTitle className="flex items-center">
                <MessageCircle className="h-5 w-5 mr-2" />
                Chat Window
              </CardTitle>
              <CardDescription>
                Live conversation with WhatsApp bot
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 overflow-hidden">
              <div className="h-full overflow-y-auto space-y-3 pr-2">
                {chatHistory.length === 0 ? (
                  <div className="text-center text-slate-500 mt-8">
                    <MessageCircle className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>No messages yet. Start a new chat to begin!</p>
                  </div>
                ) : (
                  chatHistory.map((entry, index) => (
                    <div key={index} className={`p-3 rounded-lg ${entry.type === 'bot' ? 'bg-blue-50 border-l-4 border-blue-500 ml-4' : 'bg-green-50 border-l-4 border-green-500 mr-4'}`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium flex items-center text-sm">
                          {entry.type === 'bot' ? (
                            <MessageCircle className="h-4 w-4 mr-1 text-blue-600" />
                          ) : (
                            <Phone className="h-4 w-4 mr-1 text-green-600" />
                          )}
                          {entry.from}
                        </span>
                        <span className="text-xs text-slate-500">
                          {entry.timestamp.toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-sm whitespace-pre-wrap">{entry.message}</p>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Typing Window */}
          <Card className="h-96">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Send className="h-5 w-5 mr-2" />
                Message Composer
              </CardTitle>
              <CardDescription>
                Simulate sending messages to the WhatsApp webhook
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="e.g., 919876543210"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="mt-1"
                  data-testid="input-phone"
                />
              </div>
              
              <div>
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  placeholder="Type your message here..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1"
                  rows={6}
                  data-testid="input-message"
                />
              </div>
              
              <div className="flex space-x-2">
                <Button onClick={simulateWebhook} className="flex-1" data-testid="button-send">
                  <Send className="h-4 w-4 mr-2" />
                  Send Message
                </Button>
                <Button variant="outline" onClick={startNewChat} data-testid="button-new-chat">
                  Start New Chat
                </Button>
              </div>

              {/* Quick Actions */}
              <div className="pt-4 border-t">
                <Label className="text-sm text-slate-600 mb-2 block">Quick Actions</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setMessage("Hello, I need help with my tractor")}
                    data-testid="button-quick-hello"
                  >
                    Start Chat
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setMessage("1")}
                    data-testid="button-quick-service"
                  >
                    Service (1)
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setMessage("2")}
                    data-testid="button-quick-breakdown"
                  >
                    Breakdown (2)
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setMessage("WDH1234567890")}
                    data-testid="button-quick-chassis"
                  >
                    Test Chassis
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}