import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertWellSchema } from "@shared/schema";
import { isUnauthorizedError } from "@/lib/authUtils";
import WellEarnings from "@/components/well-earnings";
import { ObjectUploader } from "@/components/ObjectUploader";
import type { UploadResult } from "@uppy/core";

export default function WellRegistration() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const form = useForm({
    resolver: zodResolver(insertWellSchema.omit({ ownerId: true })),
    defaultValues: {
      name: "",
      location: "",
      coordinates: "",
      description: "",
      flowRateGpm: 0,
      establishmentYear: new Date().getFullYear(),
      qualityGrade: "good" as const,
      phLevel: 7.0,
      totalHardness: 0,
      chlorineLevel: 0.0,
      ironLevel: 0.0,
    },
  });

  const { data: userWells, isLoading: wellsLoading } = useQuery({
    queryKey: ["/api/wells/user"],
  });

  const registerWellMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/wells", data);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Well Registered",
        description: "Your well has been submitted for community verification.",
      });
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/wells/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/network/stats"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/auth";
        }, 500);
        return;
      }
      toast({
        title: "Registration Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: any) => {
    registerWellMutation.mutate(data);
  };

  return (
    <>
      {/* Well Registration Form */}
      <Card className="bg-white shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900">
              <i className="fas fa-plus-circle text-facebook-blue mr-2"></i>
              Register Your Well
            </h3>
          </div>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Well Name</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Rippling Brook Genesis Well" 
                        {...field} 
                        data-testid="input-name"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Well Location</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Colebrook, NH" 
                          {...field} 
                          data-testid="input-location"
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
                          placeholder="44.8947, -71.4956" 
                          {...field} 
                          data-testid="input-coordinates"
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
                          placeholder="20" 
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                          data-testid="input-flow-rate"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Well Description</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Flowing artesian well with excellent water quality" 
                        {...field} 
                        data-testid="input-description"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="establishmentYear"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Establishment Year</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="1895" 
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                          data-testid="input-establishment-year"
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
                      <FormLabel>Water Quality Grade</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-quality-grade">
                            <SelectValue placeholder="Select quality grade" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="excellent">Excellent</SelectItem>
                          <SelectItem value="good">Good</SelectItem>
                          <SelectItem value="fair">Fair</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              {/* Water Quality Test Results */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">
                  <i className="fas fa-flask text-facebook-blue mr-2"></i>
                  Water Quality Test Results
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <FormField
                    control={form.control}
                    name="phLevel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm">pH Level</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            step="0.1"
                            placeholder="7.2"
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                            data-testid="input-ph-level"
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
                        <FormLabel className="text-sm">Total Hardness (ppm)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="120"
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                            data-testid="input-total-hardness"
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
                        <FormLabel className="text-sm">Chlorine (ppm)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            step="0.01"
                            placeholder="0.1"
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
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
                        <FormLabel className="text-sm">Iron (ppm)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            step="0.01"
                            placeholder="0.05"
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                            data-testid="input-iron"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
              
              <Button 
                type="submit" 
                className="w-full bg-facebook-blue hover:bg-facebook-light-blue text-white font-medium"
                disabled={registerWellMutation.isPending}
                data-testid="button-submit-well"
              >
                {registerWellMutation.isPending ? (
                  <>
                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <i className="fas fa-check-circle mr-2"></i>
                    Submit for Community Verification
                  </>
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {/* User's Wells */}
      {userWells && (userWells as any)?.length > 0 && (
        <Card className="bg-white shadow-lg">
          <CardContent className="p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6">
              <i className="fas fa-tint text-facebook-blue mr-2"></i>
              Your Registered Wells
            </h3>
            
            <div className="space-y-4">
              {(userWells as any)?.map((well: any) => (
                <div 
                  key={well.id} 
                  className={`border rounded-lg p-4 ${
                    well.isVerified 
                      ? 'border-green-200 bg-green-50' 
                      : 'border-yellow-200 bg-yellow-50'
                  }`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="font-bold text-gray-900">
                        Well #{well.id.slice(-8)} - {well.location}
                      </h4>
                      <p className="text-sm text-gray-600">
                        Established: {well.establishmentYear} | {well.qualityGrade} quality
                      </p>
                    </div>
                    <span 
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        well.isVerified
                          ? 'bg-green-600 text-white'
                          : 'bg-yellow-600 text-white'
                      }`}
                    >
                      {well.isVerified ? (
                        <>
                          <i className="fas fa-star mr-1"></i>VERIFIED
                        </>
                      ) : (
                        'PENDING'
                      )}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-facebook-blue">{well.flowRateGpm}</div>
                      <div className="text-xs text-gray-600">GPM Flow Rate</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {well.qualityGrade === 'excellent' ? '98.5%' : '85.2%'}
                      </div>
                      <div className="text-xs text-gray-600">Quality Score</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">{well.tokensIssued || 0}</div>
                      <div className="text-xs text-gray-600">G69 Tokens Issued</div>
                    </div>
                    <div className="text-center">
                      <WellEarnings wellId={well.id} />
                    </div>
                  </div>
                  
                  <DocumentSection wellId={well.id} />
                  
                  {well.isVerified && (
                    <div className="flex space-x-3">
                      <Button 
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white text-sm"
                        onClick={() => setLocation(`/wells/${well.id}`)}
                        data-testid={`button-view-analytics-${well.id}`}
                      >
                        <i className="fas fa-chart-line mr-2"></i>View Analytics
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}

function DocumentSection({ wellId }: { wellId: string }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: documents } = useQuery({
    queryKey: ['/api/wells', wellId, 'documents'],
  });

  const saveDocumentMutation = useMutation({
    mutationFn: async (data: { fileName: string; fileUrl: string; fileType: string }) => {
      const res = await apiRequest("POST", `/api/wells/${wellId}/documents`, data);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Document Uploaded",
        description: "Your document has been successfully uploaded.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/wells', wellId, 'documents'] });
    },
    onError: (error) => {
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteDocumentMutation = useMutation({
    mutationFn: async (documentId: string) => {
      const res = await apiRequest("DELETE", `/api/wells/${wellId}/documents/${documentId}`);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Document Deleted",
        description: "Document has been removed.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/wells', wellId, 'documents'] });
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

  const handleComplete = (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    if (result.successful && result.successful.length > 0) {
      const file = result.successful[0];
      const fileName = file.name;
      const fileUrl = file.uploadURL || '';
      const extension = fileName.split('.').pop()?.toLowerCase() || '';
      
      let fileType: 'pdf' | 'image' | 'document' | 'other' = 'other';
      if (['pdf'].includes(extension)) {
        fileType = 'pdf';
      } else if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension)) {
        fileType = 'image';
      } else if (['doc', 'docx', 'txt', 'rtf'].includes(extension)) {
        fileType = 'document';
      }
      
      saveDocumentMutation.mutate({ fileName, fileUrl, fileType });
    }
  };

  const getFileIcon = (fileType: string) => {
    switch (fileType) {
      case 'pdf':
        return 'fa-file-pdf text-red-600';
      case 'image':
        return 'fa-file-image text-blue-600';
      case 'document':
        return 'fa-file-alt text-gray-600';
      default:
        return 'fa-file text-gray-600';
    }
  };

  return (
    <div className="mt-4 border-t pt-4">
      <div className="flex items-center justify-between mb-3">
        <h5 className="font-semibold text-gray-900 text-sm">
          <i className="fas fa-paperclip mr-2"></i>
          Supporting Documents
        </h5>
        <ObjectUploader
          maxNumberOfFiles={5}
          maxFileSize={10485760}
          onGetUploadParameters={handleGetUploadParameters}
          onComplete={handleComplete}
          buttonClassName="bg-facebook-blue hover:bg-facebook-light-blue text-white text-xs h-8"
        >
          <i className="fas fa-upload mr-2"></i>Upload Documents
        </ObjectUploader>
      </div>
      
      {documents && (documents as any).length > 0 ? (
        <div className="space-y-2">
          {(documents as any).map((doc: any) => (
            <div key={doc.id} className="flex items-center justify-between bg-gray-50 p-2 rounded" data-testid={`document-${doc.id}`}>
              <div className="flex items-center space-x-3">
                <i className={`fas ${getFileIcon(doc.fileType)} text-lg`}></i>
                <div>
                  <a 
                    href={doc.fileUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-facebook-blue hover:underline"
                    data-testid={`link-document-${doc.id}`}
                  >
                    {doc.fileName}
                  </a>
                  <p className="text-xs text-gray-500">
                    Uploaded {new Date(doc.uploadedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => deleteDocumentMutation.mutate(doc.id)}
                className="text-red-600 hover:text-red-800 hover:bg-red-50"
                data-testid={`button-delete-document-${doc.id}`}
              >
                <i className="fas fa-trash"></i>
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-gray-500 italic">
          No documents uploaded yet. Add water quality reports, permits, or test results.
        </p>
      )}
    </div>
  );
}
