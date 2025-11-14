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
import { FlaskConical, Upload } from "lucide-react";
import type { Well } from "@shared/schema";
import { ObjectUploader } from "@/components/ObjectUploader";

const qualityTestFormSchema = z.object({
  wellId: z.string().min(1, "Please select a well"),
  testDate: z.string().min(1, "Test date is required"),
  labName: z.string().min(1, "Lab name is required"),
  labCertNumber: z.string().optional(),
  testType: z.enum(["routine", "comprehensive", "epa_compliance", "emergency"]),
  phLevel: z.coerce.number().min(0).max(14).optional().nullable(),
  totalHardness: z.coerce.number().min(0).optional().nullable(),
  chlorineLevel: z.coerce.number().min(0).optional().nullable(),
  ironLevel: z.coerce.number().min(0).optional().nullable(),
  bacteriaCount: z.coerce.number().int().min(0).optional().nullable(),
  nitrateLevel: z.coerce.number().min(0).optional().nullable(),
  leadLevel: z.coerce.number().min(0).optional().nullable(),
  arsenicLevel: z.coerce.number().min(0).optional().nullable(),
  tdsLevel: z.coerce.number().int().min(0).optional().nullable(),
  turbidity: z.coerce.number().min(0).optional().nullable(),
  notes: z.string().optional(),
  reportUrl: z.string().url().optional().or(z.literal("")),
});

type QualityTestFormValues = z.infer<typeof qualityTestFormSchema>;

export default function QualityTestUploadForm() {
  const { toast } = useToast();

  const { data: wells } = useQuery<Well[]>({
    queryKey: ['/api/wells/user'],
  });

  const form = useForm<QualityTestFormValues>({
    resolver: zodResolver(qualityTestFormSchema),
    defaultValues: {
      testType: "routine",
      testDate: new Date().toISOString().split('T')[0],
      labName: "",
      labCertNumber: "",
      wellId: "",
      notes: "",
      reportUrl: "",
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (data: QualityTestFormValues) => {
      const res = await apiRequest("POST", "/api/well-owner/quality-tests", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/well-owner/quality-tests'] });
      toast({
        title: "Quality Test Submitted",
        description: "Your water quality test has been recorded successfully.",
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

  const handleUploadComplete = (result: any) => {
    if (result.successful && result.successful.length > 0) {
      const uploadedFile = result.successful[0];
      const uploadedUrl = uploadedFile.uploadURL || '';
      if (uploadedUrl) {
        form.setValue('reportUrl', uploadedUrl);
        toast({
          title: "Image Uploaded",
          description: "Test strip image uploaded successfully.",
        });
      } else {
        toast({
          title: "Upload Error",
          description: "Failed to get upload URL for image.",
          variant: "destructive",
        });
      }
    }
  };

  const onSubmit = (data: QualityTestFormValues) => {
    submitMutation.mutate(data);
  };

  const reportUrl = form.watch('reportUrl');

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FlaskConical className="w-5 h-5" />
          Submit Water Quality Test
        </CardTitle>
        <CardDescription>
          Upload test strip results and enter water quality measurements
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="wellId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Select Well</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-well">
                        <SelectValue placeholder="Select a well" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {wells?.map((well) => (
                        <SelectItem key={well.id} value={well.id}>
                          {well.location}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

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
                      <Input placeholder="e.g., ABC Water Testing Lab" {...field} data-testid="input-lab-name" />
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
                      <Input placeholder="e.g., CERT-12345" {...field} data-testid="input-lab-cert" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="border-t pt-4">
              <h3 className="text-lg font-semibold mb-4">Test Strip Image (Optional)</h3>
              <div className="space-y-4">
                <div>
                  <ObjectUploader
                    maxNumberOfFiles={1}
                    maxFileSize={10485760}
                    onGetUploadParameters={handleGetUploadParameters}
                    onComplete={handleUploadComplete}
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Test Strip Image
                  </ObjectUploader>
                </div>
                {reportUrl && (
                  <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-md border border-green-200 dark:border-green-800">
                    <p className="text-sm text-green-800 dark:text-green-200 font-medium">
                      ✓ Image uploaded successfully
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
                      <FormLabel>pH Level</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.1"
                          placeholder="6.5 - 8.5"
                          {...field}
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
                          {...field}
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
                      <FormLabel>Chlorine (ppm)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.1"
                          placeholder="0 - 4"
                          {...field}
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
                      <FormLabel>Iron (ppm)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.1"
                          placeholder="0 - 1"
                          {...field}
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
                          {...field}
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
                          {...field}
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
                          {...field}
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
                          {...field}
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
                          {...field}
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
                          step="0.1"
                          placeholder="0 - 5"
                          {...field}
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
  );
}
