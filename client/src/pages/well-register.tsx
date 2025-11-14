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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import NavigationHeader from "@/components/navigation-header";

const wellRegistrationSchema = z.object({
  name: z.string().min(3, "Well name must be at least 3 characters"),
  location: z.string().min(5, "Location must be at least 5 characters"),
  coordinates: z.string().regex(/^-?\d+\.?\d*,\s*-?\d+\.?\d*$/, "Coordinates must be in format: latitude,longitude"),
  flowRateGpm: z.number().min(1, "Flow rate must be at least 1 GPM").max(1000, "Flow rate cannot exceed 1000 GPM"),
  qualityGrade: z.enum(["excellent", "good", "fair", "poor"]),
  description: z.string().min(10, "Description must be at least 10 characters"),
});

type WellRegistrationForm = z.infer<typeof wellRegistrationSchema>;

export default function WellRegister() {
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
        <NavigationHeader />
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="bg-white shadow-lg">
            <CardContent className="p-8 text-center">
              <i className="fas fa-check-circle text-green-500 text-6xl mb-6"></i>
              <h2 className="text-2xl font-bold text-gray-900 mb-4" data-testid="text-success-title">
                Well Registration Successful!
              </h2>
              <p className="text-gray-600 mb-6" data-testid="text-success-message">
                Your well has been submitted to the Genesis6:9 network and is now pending community verification. 
                Token holders will vote on whether to verify your well and add it to the trusted network.
              </p>
              <div className="space-y-3">
                <Button 
                  onClick={() => setIsSubmitted(false)}
                  className="bg-facebook-blue hover:bg-facebook-light-blue text-white mr-3"
                  data-testid="button-register-another"
                >
                  Register Another Well
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => window.location.href = "/voting"}
                  data-testid="button-view-voting"
                >
                  View Voting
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
      <NavigationHeader />
      
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="bg-white shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900 flex items-center">
              <i className="fas fa-water text-facebook-blue mr-3"></i>
              Register Your Water Well
            </CardTitle>
            <p className="text-gray-600">
              Submit your well to the Genesis6:9 network for verification and tokenization. Once verified by the community, 
              you can start earning from your water equity.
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
                          placeholder="e.g., Smith Family Well"
                          data-testid="input-well-name"
                          {...field} 
                        />
                      </FormControl>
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
                          placeholder="e.g., Manchester, NH"
                          data-testid="input-location"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="coordinates"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>GPS Coordinates</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="e.g., 42.9956,-71.4548"
                          data-testid="input-coordinates"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="flowRateGpm"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Flow Rate (GPM)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number"
                          placeholder="10"
                          data-testid="input-flow-rate"
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                        />
                      </FormControl>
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
                          <SelectItem value="excellent">Excellent</SelectItem>
                          <SelectItem value="good">Good</SelectItem>
                          <SelectItem value="fair">Fair</SelectItem>
                          <SelectItem value="poor">Poor</SelectItem>
                        </SelectContent>
                      </Select>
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
                          placeholder="Describe your well, its history, and any relevant details..."
                          data-testid="textarea-description"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  disabled={registerMutation.isPending}
                  className="w-full bg-facebook-blue hover:bg-facebook-light-blue"
                  data-testid="button-submit-well"
                >
                  {registerMutation.isPending ? (
                    <>
                      <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                      Registering Well...
                    </>
                  ) : (
                    "Register Well"
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}