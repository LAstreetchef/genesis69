import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import landscapeImage from "@assets/waterwell_1760102273185.jpg";
import ModeIndicator from "@/components/mode-indicator";

export default function Flood() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const { toast } = useToast();

  const contactMutation = useMutation({
    mutationFn: async (data: { name: string; email: string; message: string }) => {
      return apiRequest('POST', '/api/contact', data);
    },
    onSuccess: () => {
      toast({
        title: "Message sent!",
        description: "We'll get back to you soon.",
      });
      setName("");
      setEmail("");
      setMessage("");
      setErrors({});
    },
    onError: (error: any) => {
      const errorMessage = error.message || "Failed to send message. Please try again.";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const validateForm = (): boolean => {
    const newErrors: { name?: string; email?: string; message?: string } = {};
    
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || trimmedName.length < 1) {
      newErrors.name = "Name is required";
    } else if (trimmedName.length > 100) {
      newErrors.name = "Name must be 100 characters or less";
    }

    if (!trimmedEmail) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      newErrors.email = "Valid email is required";
    }

    if (!trimmedMessage || trimmedMessage.length < 10) {
      newErrors.message = "Message must be at least 10 characters";
    } else if (trimmedMessage.length > 1000) {
      newErrors.message = "Message must be 1000 characters or less";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    contactMutation.mutate({ 
      name: name.trim(), 
      email: email.trim(), 
      message: message.trim() 
    });
  };
  return (
    <div className="min-h-screen bg-facebook-gray">
      {/* Simple Header - No Tech Terminology */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center">
            <div className="text-facebook-blue text-2xl mr-2">💧</div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Genesis 6:9</h1>
              <p className="text-xs text-gray-600">Pure Water. Pure Walk.</p>
            </div>
          </div>
          <Button 
            onClick={() => window.location.href = '/well-owner-auth'}
            className="bg-facebook-blue hover:bg-facebook-light-blue text-white"
            data-testid="button-header-signup"
          >
            Sign Up
          </Button>
        </div>
      </header>
      
      {/* Mode Indicator */}
      <ModeIndicator />
      
      {/* Hero Section */}
      <div 
        className="relative bg-cover bg-center py-24"
        style={{ backgroundImage: `url(${landscapeImage})` }}
      >
        <div className="absolute inset-0 bg-black bg-opacity-60"></div>
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h1 className="text-5xl md:text-7xl font-bold mb-6">
            Sell Your Water
          </h1>
          <p className="text-2xl md:text-3xl mb-8 max-w-3xl mx-auto">
            Turn your private well into a revenue source. Get paid when people buy water from your location.
          </p>
          <Button 
            onClick={() => window.location.href = '/well-owner-auth'}
            className="bg-white text-blue-600 hover:bg-gray-100 text-xl px-10 py-6 font-bold"
            data-testid="button-signup-hero"
          >
            Sign Up Your Well - It's Free
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        
        {/* How It Works */}
        <Card className="bg-white shadow-lg mb-12">
          <CardContent className="p-10">
            <h2 className="text-4xl font-bold text-center text-gray-900 mb-10">
              How It Works
            </h2>
            
            <div className="space-y-6 text-lg text-gray-700">
              <div className="flex items-start">
                <div className="bg-blue-600 text-white w-10 h-10 rounded-full flex items-center justify-center text-xl font-bold mr-4 flex-shrink-0 mt-1">1</div>
                <div>
                  <h3 className="text-xl font-bold mb-2">Register Your Well</h3>
                  <p>Tell us about your well location, water quality, and flow rate. Takes 5 minutes.</p>
                </div>
              </div>

              <div className="flex items-start">
                <div className="bg-blue-600 text-white w-10 h-10 rounded-full flex items-center justify-center text-xl font-bold mr-4 flex-shrink-0 mt-1">2</div>
                <div>
                  <h3 className="text-xl font-bold mb-2">Get Verified</h3>
                  <p>Other well owners verify your well is legitimate. Usually takes 1-2 weeks. No government paperwork required.</p>
                </div>
              </div>

              <div className="flex items-start">
                <div className="bg-blue-600 text-white w-10 h-10 rounded-full flex items-center justify-center text-xl font-bold mr-4 flex-shrink-0 mt-1">3</div>
                <div>
                  <h3 className="text-xl font-bold mb-2">Get Paid</h3>
                  <p>When someone buys water from your well, you receive 97% of the sale price. Money goes directly to your bank account.</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Benefits */}
        <Card className="bg-blue-50 border-2 border-blue-400 shadow-lg mb-12">
          <CardContent className="p-10">
            <h2 className="text-4xl font-bold text-center text-gray-900 mb-10">
              Why Join?
            </h2>
            
            <div className="space-y-4 text-lg">
              <div className="flex items-start">
                <span className="text-green-600 text-2xl mr-4">✓</span>
                <p><strong>Zero upfront cost</strong> - Free to register your well</p>
              </div>
              
              <div className="flex items-start">
                <span className="text-green-600 text-2xl mr-4">✓</span>
                <p><strong>You keep 97%</strong> - We only take 3% to run the platform</p>
              </div>
              
              <div className="flex items-start">
                <span className="text-green-600 text-2xl mr-4">✓</span>
                <p><strong>Passive income</strong> - Earn money from water you're not using</p>
              </div>
              
              <div className="flex items-start bg-yellow-50 p-3 rounded-lg border-2 border-yellow-300">
                <span className="text-yellow-600 text-2xl mr-4">🎁</span>
                <p><strong>Earn $56+ per referral</strong> - Get your own referral link and earn rewards when friends register verified wells</p>
              </div>
              
              <div className="flex items-start">
                <span className="text-green-600 text-2xl mr-4">✓</span>
                <p><strong>Help your community</strong> - Provide clean water to people who need it</p>
              </div>
              
              <div className="flex items-start">
                <span className="text-green-600 text-2xl mr-4">✓</span>
                <p><strong>No contracts or commitments</strong> - You control when water is available</p>
              </div>
              
              <div className="flex items-start">
                <span className="text-green-600 text-2xl mr-4">✓</span>
                <p><strong>Community verified</strong> - Other well owners vouch for you, no corporate middlemen</p>
              </div>
              
              <div className="flex items-start">
                <span className="text-green-600 text-2xl mr-4">✓</span>
                <p><strong>Safe & secure</strong> - Bank-level security for your information and payments</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Example */}
        <Card className="bg-green-50 border-2 border-green-400 shadow-lg mb-12">
          <CardContent className="p-10">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-6">
              Real Example
            </h2>
            <div className="bg-white rounded-lg p-6 text-center">
              <p className="text-lg text-gray-700 mb-4">
                Someone buys 100 gallons of water from your well
              </p>
              <div className="text-5xl font-bold text-green-600 mb-2">$48.50</div>
              <p className="text-xl text-gray-600 mb-4">You earn (97% of $50)</p>
              <p className="text-sm text-gray-500">
                Price automatically deposited to your bank account within 1 business day
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Who This Is For */}
        <Card className="bg-purple-50 border-2 border-purple-400 shadow-lg mb-12">
          <CardContent className="p-10">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-8">
              Perfect For:
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-lg">
              <div className="flex items-start">
                <span className="text-purple-600 text-3xl mr-3">🏡</span>
                <div>
                  <h3 className="font-bold mb-1">Homeowners</h3>
                  <p className="text-gray-700">With private wells that produce more water than you need</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <span className="text-purple-600 text-3xl mr-3">🚜</span>
                <div>
                  <h3 className="font-bold mb-1">Farmers</h3>
                  <p className="text-gray-700">Agricultural wells with excess capacity</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <span className="text-purple-600 text-3xl mr-3">🏞️</span>
                <div>
                  <h3 className="font-bold mb-1">Rural Property Owners</h3>
                  <p className="text-gray-700">Land with good water sources</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <span className="text-purple-600 text-3xl mr-3">🏢</span>
                <div>
                  <h3 className="font-bold mb-1">Small Businesses</h3>
                  <p className="text-gray-700">With wells that can serve the community</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* FAQ */}
        <Card className="bg-white shadow-lg mb-12">
          <CardContent className="p-10">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-8">
              Common Questions
            </h2>
            
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold mb-2">Do I need special equipment?</h3>
                <p className="text-gray-700">No. You just need a working well. Customers bring their own containers to collect water.</p>
              </div>
              
              <div>
                <h3 className="text-xl font-bold mb-2">What if my well runs dry?</h3>
                <p className="text-gray-700">You control when water is available. Mark your well as unavailable anytime through your dashboard.</p>
              </div>
              
              <div>
                <h3 className="text-xl font-bold mb-2">How do I get paid?</h3>
                <p className="text-gray-700">Direct deposit to your bank account. Payments process within 1 business day after each water pickup.</p>
              </div>
              
              <div>
                <h3 className="text-xl font-bold mb-2">What about water quality?</h3>
                <p className="text-gray-700">We provide free water quality testing information. You share your latest test results with customers.</p>
              </div>
              
              <div>
                <h3 className="text-xl font-bold mb-2">Can I stop anytime?</h3>
                <p className="text-gray-700">Yes. There's no contract. You can pause or stop offering water whenever you want.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Final CTA */}
        <Card className="bg-gradient-to-r from-blue-600 to-green-600 text-white shadow-lg">
          <CardContent className="p-12 text-center">
            <h2 className="text-4xl font-bold mb-4">Ready to Get Started?</h2>
            <p className="text-xl mb-8 max-w-2xl mx-auto">
              Join well owners who are earning money from water they're not using. Free to sign up, no obligations.
            </p>
            <Button 
              onClick={() => window.location.href = '/well-owner-auth'}
              className="bg-white text-blue-600 hover:bg-gray-100 text-2xl px-12 py-6 font-bold mb-4"
              data-testid="button-signup-footer"
            >
              Register Your Well Now
            </Button>
          </CardContent>
        </Card>

        {/* Contact Form */}
        <Card className="bg-white shadow-lg mt-12">
          <CardContent className="p-10">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-6">
              Questions?
            </h2>
            <p className="text-center text-gray-600 mb-8">
              Send us a message and we'll get back to you soon.
            </p>
            
            <form onSubmit={handleSubmit} className="max-w-xl mx-auto space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  Name
                </label>
                <Input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors({ ...errors, name: undefined });
                  }}
                  placeholder="Your name"
                  className={`w-full ${errors.name ? 'border-red-500' : ''}`}
                  data-testid="input-contact-name"
                />
                {errors.name && (
                  <p className="text-red-500 text-sm mt-1" data-testid="error-contact-name">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors({ ...errors, email: undefined });
                  }}
                  placeholder="your.email@example.com"
                  className={`w-full ${errors.email ? 'border-red-500' : ''}`}
                  data-testid="input-contact-email"
                />
                {errors.email && (
                  <p className="text-red-500 text-sm mt-1" data-testid="error-contact-email">
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                  Message
                </label>
                <Textarea
                  id="message"
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (errors.message) setErrors({ ...errors, message: undefined });
                  }}
                  placeholder="How can we help you?"
                  rows={5}
                  className={`w-full ${errors.message ? 'border-red-500' : ''}`}
                  data-testid="input-contact-message"
                />
                {errors.message && (
                  <p className="text-red-500 text-sm mt-1" data-testid="error-contact-message">
                    {errors.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                disabled={contactMutation.isPending}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                data-testid="button-contact-submit"
              >
                {contactMutation.isPending ? "Sending..." : "Send Message"}
              </Button>
            </form>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
