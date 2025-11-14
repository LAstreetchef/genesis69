import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { FlaskConical, Upload, Shield, AlertTriangle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { ObjectUploader } from "@/components/ObjectUploader";
import { useEffect } from "react";

const emptyToUndefined = (val: any) => {
  if (val === "" || val === null || val === undefined) return undefined;
  return Number(val);
};

const qualityTestFormSchema = z.object({
  testDate: z.string().min(1, "Test date is required"),
  labName: z.string().min(1, "Lab name is required"),
  labCertNumber: z.string().optional(),
  testType: z.enum(["routine", "comprehensive", "epa_compliance", "emergency"]),
  phLevel: z.preprocess(emptyToUndefined, z.number().min(0).max(14).optional().nullable()),
  totalHardness: z.preprocess(emptyToUndefined, z.number().min(0).optional().nullable()),
  chlorineLevel: z.preprocess(emptyToUndefined, z.number().min(0).optional().nullable()),
  ironLevel: z.preprocess(emptyToUndefined, z.number().min(0).optional().nullable()),
  bacteriaCount: z.preprocess(emptyToUndefined, z.number().int().min(0).optional().nullable()),
  nitrateLevel: z.preprocess(emptyToUndefined, z.number().min(0).optional().nullable()),
  leadLevel: z.preprocess(emptyToUndefined, z.number().min(0).optional().nullable()),
  arsenicLevel: z.preprocess(emptyToUndefined, z.number().min(0).optional().nullable()),
  tdsLevel: z.preprocess(emptyToUndefined, z.number().int().min(0).optional().nullable()),
  turbidity: z.preprocess(emptyToUndefined, z.number().min(0).optional().nullable()),
  notes: z.string().optional(),
  reportUrl: z.string().url().optional().or(z.literal("")),
  testStripPhotoUrl: z.string().url().optional().or(z.literal("")),
});

type QualityTestFormValues = z.infer<typeof qualityTestFormSchema>;

export default function AdminQualityTests() {
  const { user, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const form = useForm<QualityTestFormValues>({
    resolver: zodResolver(qualityTestFormSchema),
    defaultValues: {
      testType: "comprehensive",
      testDate: new Date().toISOString().split('T')[0],
      labName: "",
      labCertNumber: "",
      notes: "",
      reportUrl: "",
      testStripPhotoUrl: "",
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (data: QualityTestFormValues) => {
      const res = await apiRequest("POST", "/api/admin/quality-tests", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/quality-tests/genesis'] });
      toast({
        title: "Quality Test Submitted",
        description: "Water quality test has been recorded for Genesis Well.",
      });
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit quality test",
        variant: "destructive",
      });
    },
  });

  const handleGetUploadParameters = async () => {
    const res = await apiRequest("POST", "/api/objects/upload");
    const data = await res.json();
    return {
      method: "PUT" as const,
      url: data.uploadURL,
    };
  };

  const handleReportUploadComplete = (result: any) => {
    if (result.successful && result.successful.length > 0) {
      const uploadedFile = result.successful[0];
      const uploadedUrl = uploadedFile.uploadURL || '';
      if (uploadedUrl) {
        form.setValue('reportUrl', uploadedUrl);
        toast({
          title: "Report Uploaded",
          description: "Test report uploaded successfully.",
        });
      } else {
        toast({
          title: "Upload Error",
          description: "Failed to get upload URL for report.",
          variant: "destructive",
        });
      }
    }
  };

  const handlePhotoUploadComplete = (result: any) => {
    if (result.successful && result.successful.length > 0) {
      const uploadedFile = result.successful[0];
      const uploadedUrl = uploadedFile.uploadURL || '';
      if (uploadedUrl) {
        form.setValue('testStripPhotoUrl', uploadedUrl);
        toast({
          title: "Photo Uploaded",
          description: "Test strip photo uploaded successfully.",
        });
      } else {
        toast({
          title: "Upload Error",
          description: "Failed to get upload URL for photo.",
          variant: "destructive",
        });
      }
    }
  };

  const onSubmit = (data: QualityTestFormValues) => {
    submitMutation.mutate(data);
  };

  const reportUrl = form.watch('reportUrl');

  useEffect(() => {
    if (!authLoading && (!user || (user as any).role !== 'admin')) {
      navigate("/");
    }
  }, [authLoading, user, navigate]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!user || (user as any).role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Redirecting...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Admin: Quality Test Management
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-300">
            Add water quality test results for Genesis Well
          </p>
        </div>

        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
          <div className="flex items-center">
            <AlertTriangle className="w-5 h-5 text-yellow-700 mr-3" />
            <p className="text-sm text-yellow-700">
              <strong>Admin Access:</strong> Tests submitted here will be automatically assigned to the Genesis Well and published on the public water quality page.
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FlaskConical className="w-5 h-5" />
              Submit Water Quality Test
            </CardTitle>
            <CardDescription>
              Upload test results for Genesis Well (Colebrook, NH)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="testDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Test Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} data-testid="input-test-date" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="testType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Test Type</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-test-type">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="routine">Routine</SelectItem>
                            <SelectItem value="comprehensive">Comprehensive</SelectItem>
                            <SelectItem value="epa_compliance">EPA Compliance</SelectItem>
                            <SelectItem value="emergency">Emergency</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="labName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Laboratory Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., EPA Certified Water Lab" {...field} data-testid="input-lab-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="labCertNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Lab Certification Number (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., EPA-CERT-12345" {...field} data-testid="input-lab-cert" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="border-t pt-4">
                  <h3 className="text-lg font-semibold mb-4">Test Report (Optional)</h3>
                  <div className="space-y-4">
                    <div>
                      <ObjectUploader
                        maxNumberOfFiles={1}
                        maxFileSize={10485760}
                        onGetUploadParameters={handleGetUploadParameters}
                        onComplete={handleReportUploadComplete}
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        Upload Test Report (PDF/Image)
                      </ObjectUploader>
                    </div>
                    {reportUrl && (
                      <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-md border border-green-200 dark:border-green-800">
                        <p className="text-sm text-green-800 dark:text-green-200 font-medium">
                          ✓ Report uploaded successfully
                        </p>
                        <p className="text-xs text-green-600 dark:text-green-400 mt-1 break-all">
                          {reportUrl}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h3 className="text-lg font-semibold mb-4">Water Quality Parameters</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="phLevel"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>pH Level (0-14)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              step="0.1"
                              placeholder="6.5 - 8.5"
                              name={field.name}
                              onBlur={field.onBlur}
                              ref={field.ref}
                              onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : null)}
                              value={field.value ?? ""}
                              data-testid="input-ph"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="totalHardness"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Total Hardness (ppm)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="0 - 300"
                              name={field.name}
                              onBlur={field.onBlur}
                              ref={field.ref}
                              onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : null)}
                              value={field.value ?? ""}
                              data-testid="input-hardness"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="chlorineLevel"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Chlorine (mg/L)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              step="0.01"
                              placeholder="0 - 4"
                              name={field.name}
                              onBlur={field.onBlur}
                              ref={field.ref}
                              onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : null)}
                              value={field.value ?? ""}
                              data-testid="input-chlorine"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="ironLevel"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Iron (mg/L)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              step="0.01"
                              placeholder="0 - 1"
                              name={field.name}
                              onBlur={field.onBlur}
                              ref={field.ref}
                              onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : null)}
                              value={field.value ?? ""}
                              data-testid="input-iron"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="bacteriaCount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Bacteria (CFU/100mL)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="0"
                              name={field.name}
                              onBlur={field.onBlur}
                              ref={field.ref}
                              onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : null)}
                              value={field.value ?? ""}
                              data-testid="input-bacteria"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="nitrateLevel"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nitrate (mg/L)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              step="0.1"
                              placeholder="0 - 10"
                              name={field.name}
                              onBlur={field.onBlur}
                              ref={field.ref}
                              onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : null)}
                              value={field.value ?? ""}
                              data-testid="input-nitrate"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="leadLevel"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Lead (ppb)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              step="0.1"
                              placeholder="0 - 15"
                              name={field.name}
                              onBlur={field.onBlur}
                              ref={field.ref}
                              onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : null)}
                              value={field.value ?? ""}
                              data-testid="input-lead"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="arsenicLevel"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Arsenic (ppb)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              step="0.1"
                              placeholder="0 - 10"
                              name={field.name}
                              onBlur={field.onBlur}
                              ref={field.ref}
                              onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : null)}
                              value={field.value ?? ""}
                              data-testid="input-arsenic"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="tdsLevel"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>TDS (ppm)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="0 - 500"
                              name={field.name}
                              onBlur={field.onBlur}
                              ref={field.ref}
                              onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : null)}
                              value={field.value ?? ""}
                              data-testid="input-tds"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="turbidity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Turbidity (NTU)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              step="0.01"
                              placeholder="0 - 5"
                              name={field.name}
                              onBlur={field.onBlur}
                              ref={field.ref}
                              onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : null)}
                              value={field.value ?? ""}
                              data-testid="input-turbidity"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes (Optional)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Any additional observations or notes about this test..."
                          {...field}
                          data-testid="input-notes"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="space-y-4">
                  <div className="border-t pt-4">
                    <h3 className="text-sm font-medium mb-3">Test Strip Photo (Optional)</h3>
                    <ObjectUploader
                      maxNumberOfFiles={1}
                      maxFileSize={10 * 1024 * 1024}
                      onGetUploadParameters={async () => {
                        const res = await apiRequest("POST", "/api/objects/upload");
                        const data = await res.json();
                        return {
                          method: "PUT" as const,
                          url: data.uploadURL,
                        };
                      }}
                      onComplete={(result) => {
                        if (result.successful && result.successful.length > 0) {
                          const uploadedFile = result.successful[0];
                          const uploadedUrl = uploadedFile.uploadURL || '';
                          if (uploadedUrl) {
                            form.setValue('testStripPhotoUrl', uploadedUrl);
                            toast({
                              title: "Photo Uploaded",
                              description: "Test strip photo uploaded successfully.",
                            });
                          }
                        }
                      }}
                    >
                      <Upload className="w-4 h-4 mr-2 inline" />
                      Upload Test Strip Photo
                    </ObjectUploader>
                    {form.watch('testStripPhotoUrl') && (
                      <div className="mt-3">
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Preview:</p>
                        <img
                          src={form.watch('testStripPhotoUrl')}
                          alt="Test strip preview"
                          className="max-w-md rounded-lg border"
                          data-testid="img-test-strip-preview"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => form.reset()}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={submitMutation.isPending}
                    data-testid="button-submit-test"
                  >
                    {submitMutation.isPending ? "Submitting..." : "Submit Test Results"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
