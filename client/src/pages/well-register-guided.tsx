import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { AlertCircle, CheckCircle2, MapPin, Droplets, Info } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

const wellRegistrationSchema = z.object({
  name: z.string().min(3, "Well name must be at least 3 characters"),
  location: z.string().min(5, "Location must be at least 5 characters"),
  coordinates: z.string().regex(/^-?\d+\.?\d*,\s*-?\d+\.?\d*$/, "Coordinates must be in format: latitude,longitude"),
  flowRateGpm: z.number().min(1, "Flow rate must be at least 1 GPM").max(1000, "Flow rate cannot exceed 1000 GPM"),
  qualityGrade: z.enum(["excellent", "good", "fair", "poor"]),
  description: z.string().min(10, "Description must be at least 10 characters"),
});

type WellRegistrationForm = z.infer<typeof wellRegistrationSchema>;

export default function WellRegisterGuided() {
  const { toast } = useToast();
  const [isSubmitted, setIsSubmitted] = useState(false);

  const form = useForm<WellRegistrationForm>({
    resolver: zodResolver(wellRegistrationSchema),
    defaultValues: {
      name: "",
      location: "",
      coordinates: "",
      flowRateGpm: 10,
      qualityGrade: "good",
      description: "",
    },
  });

  const registerMutation = useMutation({
    mutationFn: (data: WellRegistrationForm) => apiRequest("POST", "/api/wells", data),
    onSuccess: () => {
      setIsSubmitted(true);
      toast({
        title: "Well Registered Successfully",
        description: "Your well has been submitted for community verification.",
      });
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Registration Failed",
        description: error.message || "Failed to register well. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: WellRegistrationForm) => {
    registerMutation.mutate(data);
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-facebook-gray">
        {/* Simple Header */}
        <header className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center">
            <div className="text-facebook-blue text-2xl mr-2">💧</div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Genesis 6:9</h1>
              <p className="text-xs text-gray-600">Pure Water. Pure Walk.</p>
            </div>
          </div>
        </header>

        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="bg-white shadow-lg border-2 border-green-500">
            <CardContent className="p-8">
              <div className="text-center mb-8">
                <div className="inline-block p-4 bg-green-100 rounded-full mb-4">
                  <CheckCircle2 className="w-16 h-16 text-green-600" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-4" data-testid="text-success-title">
                  You're All Set! 🎉
                </h2>
                <p className="text-xl text-gray-600 mb-8" data-testid="text-success-message">
                  Your well has been submitted to the Genesis 6:9 network. Here's what happens next:
                </p>
              </div>

              {/* Timeline */}
              <div className="space-y-6 mb-8">
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 text-blue-600 font-bold">
                      1
                    </div>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-semibold text-gray-900">Community Verification (1-2 weeks)</h3>
                    <p className="text-gray-600">
                      Other well owners will verify that your well is legitimate. You'll receive an email when the verification is complete.
                    </p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-green-100 text-green-600 font-bold">
                      2
                    </div>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-semibold text-gray-900">Start Earning</h3>
                    <p className="text-gray-600">
                      Once verified, people can purchase water from your well. You'll receive 97% of every sale, deposited directly to your bank account.
                    </p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-purple-100 text-purple-600 font-bold">
                      3
                    </div>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-semibold text-gray-900">Manage Your Well</h3>
                    <p className="text-gray-600">
                      Use your dashboard to view earnings, confirm water pickups, and update availability anytime.
                    </p>
                  </div>
                </div>
              </div>

              <Alert className="bg-blue-50 border-blue-200 mb-6">
                <Info className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-blue-900">
                  <strong>What to expect:</strong> We'll send you an email at each step. Check your inbox for updates on the verification process.
                </AlertDescription>
              </Alert>

              <div className="space-y-3">
                <Button 
                  onClick={() => window.location.href = "/"}
                  className="w-full bg-facebook-blue hover:bg-facebook-light-blue text-white text-lg py-6"
                  data-testid="button-goto-dashboard"
                >
                  Go to Dashboard
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => setIsSubmitted(false)}
                  className="w-full"
                  data-testid="button-register-another"
                >
                  Register Another Well
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-facebook-gray">
      {/* Simple Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center">
          <div className="text-facebook-blue text-2xl mr-2">💧</div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Genesis 6:9</h1>
            <p className="text-xs text-gray-600">Pure Water. Pure Walk.</p>
          </div>
        </div>
      </header>

      {/* Progress Indicator */}
      <div className="bg-white border-b">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-center space-x-4">
            <div className="flex items-center">
              <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center font-bold">
                ✓
              </div>
              <span className="ml-2 text-sm font-medium text-gray-900">Account Created</span>
            </div>
            <div className="w-16 h-1 bg-facebook-blue"></div>
            <div className="flex items-center">
              <div className="w-8 h-8 rounded-full bg-facebook-blue text-white flex items-center justify-center font-bold">
                2
              </div>
              <span className="ml-2 text-sm font-medium text-facebook-blue">Register Well</span>
            </div>
            <div className="w-16 h-1 bg-gray-300"></div>
            <div className="flex items-center">
              <div className="w-8 h-8 rounded-full bg-gray-300 text-gray-600 flex items-center justify-center font-bold">
                3
              </div>
              <span className="ml-2 text-sm font-medium text-gray-500">Done</span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="bg-white shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900 flex items-center">
              <Droplets className="text-facebook-blue mr-3 w-8 h-8" />
              Register Your Water Well
            </CardTitle>
            <p className="text-gray-600">
              Tell us about your well so we can add it to the network. This takes about 5 minutes.
            </p>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Well Name</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="e.g., Smith Family Well or Johnson Farm Well"
                          data-testid="input-well-name"
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>
                        A friendly name to identify your well
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="e.g., Colebrook, NH or Manchester, NH"
                          data-testid="input-location"
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>
                        City and state where your well is located
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="coordinates"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center">
                        <MapPin className="w-4 h-4 mr-2" />
                        GPS Coordinates
                      </FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="e.g., 44.8951,-71.4989"
                          data-testid="input-coordinates"
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>
                        <a 
                          href="https://www.google.com/maps" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline font-medium"
                        >
                          📍 Click here to get coordinates from Google Maps
                        </a>
                        <br />
                        Right-click your well location → Click the coordinates at the bottom to copy
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="flowRateGpm"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Flow Rate (Gallons Per Minute)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number"
                          placeholder="10"
                          data-testid="input-flow-rate"
                          {...field}
                          onChange={(e) => field.onChange(parseFloat(e.target.value))}
                        />
                      </FormControl>
                      <FormDescription>
                        💡 <strong>Don't know your flow rate?</strong> Enter <strong>10</strong> as a typical average for residential wells. 
                        <br />
                        (This is how many gallons your well pumps per minute)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="qualityGrade"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Water Quality</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-water-quality">
                            <SelectValue placeholder="Select water quality" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="excellent">Excellent - Crystal clear, great taste</SelectItem>
                          <SelectItem value="good">Good - Clear and drinkable</SelectItem>
                          <SelectItem value="fair">Fair - Usable but may need filtering</SelectItem>
                          <SelectItem value="poor">Poor - Needs treatment</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Your honest assessment of the water quality
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="e.g., Drilled well on 5-acre property, tested annually, great for drinking and cooking"
                          className="min-h-[100px]"
                          data-testid="input-description"
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>
                        Tell people about your well - age, depth, testing history, etc.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Alert className="bg-blue-50 border-blue-200">
                  <AlertCircle className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-blue-900">
                    After submitting, your well will be reviewed by other well owners in the community (usually 1-2 weeks). 
                    We'll email you when verification is complete!
                  </AlertDescription>
                </Alert>

                <Button
                  type="submit"
                  className="w-full bg-facebook-blue hover:bg-facebook-light-blue text-white text-lg py-6"
                  disabled={registerMutation.isPending}
                  data-testid="button-submit-well"
                >
                  {registerMutation.isPending ? "Submitting..." : "Submit Well for Verification"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
