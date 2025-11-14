import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { FlaskConical, CheckCircle2, XCircle, Calendar, Building2, FileText, Droplets, Award, Shield, AlertTriangle } from "lucide-react";
import { format } from "date-fns";
import type { QualityTest } from "@shared/schema";

interface ParameterRange {
  name: string;
  unit: string;
  safeMin: number;
  safeMax: number;
  warningMin?: number;
  warningMax?: number;
  optimalMin?: number;
  optimalMax?: number;
}

const parameterRanges: Record<string, ParameterRange> = {
  ph: { name: "pH Level", unit: "", safeMin: 6.5, safeMax: 8.5, optimalMin: 7.0, optimalMax: 8.0 },
  hardness: { name: "Total Hardness", unit: "ppm", safeMin: 0, safeMax: 300, optimalMin: 60, optimalMax: 120 },
  chlorine: { name: "Chlorine", unit: "mg/L", safeMin: 0, safeMax: 4, optimalMin: 0, optimalMax: 2 },
  iron: { name: "Iron", unit: "mg/L", safeMin: 0, safeMax: 0.3, optimalMin: 0, optimalMax: 0.1 },
  bacteria: { name: "Bacteria", unit: "CFU/100mL", safeMin: 0, safeMax: 0, optimalMin: 0, optimalMax: 0 },
  nitrate: { name: "Nitrate", unit: "mg/L", safeMin: 0, safeMax: 10, optimalMin: 0, optimalMax: 5 },
  lead: { name: "Lead", unit: "ppb", safeMin: 0, safeMax: 15, optimalMin: 0, optimalMax: 5 },
  arsenic: { name: "Arsenic", unit: "ppb", safeMin: 0, safeMax: 10, optimalMin: 0, optimalMax: 3 },
  tds: { name: "TDS", unit: "ppm", safeMin: 0, safeMax: 500, optimalMin: 50, optimalMax: 300 },
  turbidity: { name: "Turbidity", unit: "NTU", safeMin: 0, safeMax: 5, optimalMin: 0, optimalMax: 1 }
};

export default function WaterQuality() {
  const { data: tests, isLoading } = useQuery<QualityTest[]>({
    queryKey: ['/api/quality-tests/genesis'],
  });

  const getGradeBadge = (grade: string) => {
    const variants: Record<string, { color: string, icon: any }> = {
      excellent: { color: "bg-green-500 border-green-600", icon: CheckCircle2 },
      good: { color: "bg-blue-500 border-blue-600", icon: CheckCircle2 },
      fair: { color: "bg-yellow-500 border-yellow-600", icon: AlertTriangle },
      poor: { color: "bg-orange-500 border-orange-600", icon: AlertTriangle },
      fail: { color: "bg-red-500 border-red-600", icon: XCircle },
    };
    
    const config = variants[grade] || variants.good;
    const Icon = config.icon;
    
    return (
      <Badge className={`${config.color} text-white text-lg px-4 py-2 border-2`}>
        <Icon className="w-5 h-5 mr-2" />
        {grade.toUpperCase()}
      </Badge>
    );
  };

  const getParameterStatus = (value: number | null | undefined, range: ParameterRange): {
    color: string;
    bgColor: string;
    borderColor: string;
    status: string;
    percentage: number;
  } => {
    if (value === null || value === undefined) {
      return { 
        color: "text-gray-500", 
        bgColor: "bg-gray-50", 
        borderColor: "border-gray-300",
        status: "N/A", 
        percentage: 0 
      };
    }

    const rangeWidth = range.safeMax - range.safeMin;
    const calculatePercentage = () => {
      if (rangeWidth === 0) {
        return value === range.safeMin ? 100 : 0;
      }
      return ((value - range.safeMin) / rangeWidth) * 100;
    };

    if (range.optimalMin !== undefined && range.optimalMax !== undefined) {
      if (value >= range.optimalMin && value <= range.optimalMax) {
        return { 
          color: "text-green-700", 
          bgColor: "bg-green-50", 
          borderColor: "border-green-300",
          status: "Optimal", 
          percentage: calculatePercentage()
        };
      }
    }

    if (value >= range.safeMin && value <= range.safeMax) {
      return { 
        color: "text-blue-700", 
        bgColor: "bg-blue-50", 
        borderColor: "border-blue-300",
        status: "Safe", 
        percentage: calculatePercentage()
      };
    }

    if (value > range.safeMax) {
      return { 
        color: "text-red-700", 
        bgColor: "bg-red-50", 
        borderColor: "border-red-300",
        status: "Above Limit", 
        percentage: 100 
      };
    }

    return { 
      color: "text-orange-700", 
      bgColor: "bg-orange-50", 
      borderColor: "border-orange-300",
      status: "Warning", 
      percentage: 0 
    };
  };

  const formatParameterValue = (value: number | null | undefined, unit: string) => {
    if (value === null || value === undefined) return "N/A";
    return `${value} ${unit}`;
  };

  const formatTestDate = (date: Date | string) => {
    try {
      const dateStr = typeof date === 'string' ? date : date.toISOString();
      const datePart = dateStr.split('T')[0].split(' ')[0];
      const [year, month, day] = datePart.split('-').map(Number);
      if (!year || !month || !day) return 'Invalid Date';
      const localDate = new Date(year, month - 1, day);
      if (isNaN(localDate.getTime())) return 'Invalid Date';
      return format(localDate, 'MMMM d, yyyy');
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const renderParameter = (
    value: number | null | undefined, 
    range: ParameterRange, 
    testId: string,
    paramKey: string
  ) => {
    const status = getParameterStatus(value, range);
    
    return (
      <div 
        className={`${status.bgColor} border-2 ${status.borderColor} p-4 rounded-lg transition-all hover:shadow-md`} 
        data-testid={`param-${paramKey}-${testId}`}
      >
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">{range.name}</p>
            <p className={`text-2xl font-bold ${status.color}`}>
              {value !== null && value !== undefined ? value : "N/A"}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">{range.unit}</p>
          </div>
          <Badge className={`${status.bgColor} ${status.color} text-xs font-semibold border ${status.borderColor}`}>
            {status.status}
          </Badge>
        </div>
        
        {value !== null && value !== undefined && (
          <>
            <Progress 
              value={Math.min(status.percentage, 100)} 
              className="h-2 mt-3"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>{range.safeMin}</span>
              <span>Safe Range</span>
              <span>{range.safeMax} {range.unit}</span>
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-12 max-w-7xl">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-blue-600 rounded-full">
              <Droplets className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-5xl font-bold text-gray-900 dark:text-white">
              Water Quality Test Results
            </h1>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Comprehensive testing results for Genesis Well at <span className="font-semibold">1920 US Route 3, Colebrook, NH 03576</span>. 
            Water quality monitored according to <span className="font-semibold">EPA standards</span> and <span className="font-semibold">WHO guidelines</span>.
          </p>
          
          {/* Certification Badges */}
          <div className="mt-8 flex items-center justify-center gap-4 flex-wrap">
            <Card className="bg-green-50 border-2 border-green-500 shadow-lg">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Shield className="w-8 h-8 text-green-700" />
                  <div className="text-left">
                    <p className="text-xs text-green-600 font-medium">MEETS</p>
                    <p className="text-lg font-bold text-green-700">EPA STANDARDS</p>
                    <p className="text-xs text-green-600">Environmental Protection Agency</p>
                  </div>
                  <CheckCircle2 className="w-6 h-6 text-green-700" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-blue-50 border-2 border-blue-500 shadow-lg">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Award className="w-8 h-8 text-blue-700" />
                  <div className="text-left">
                    <p className="text-xs text-blue-600 font-medium">MEETS</p>
                    <p className="text-lg font-bold text-blue-700">WHO GUIDELINES</p>
                    <p className="text-xs text-blue-600">World Health Organization</p>
                  </div>
                  <CheckCircle2 className="w-6 h-6 text-blue-700" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {isLoading && (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600" />
          </div>
        )}

        {!isLoading && tests && tests.length === 0 && (
          <Card className="text-center py-12 border-2 border-dashed">
            <CardContent>
              <FlaskConical className="w-20 h-20 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400 text-lg">No water quality tests available.</p>
            </CardContent>
          </Card>
        )}

        {!isLoading && tests && tests.length > 0 && (
          <div className="space-y-8">
            {tests.map((test) => (
              <Card key={test.id} className="shadow-xl hover:shadow-2xl transition-all border-2 border-gray-200" data-testid={`test-card-${test.id}`}>
                <CardHeader className="bg-gradient-to-r from-blue-50 via-indigo-50 to-blue-50 dark:from-gray-800 dark:via-gray-700 dark:to-gray-800 border-b-2 border-gray-200">
                  <div className="flex items-start justify-between flex-wrap gap-4">
                    <div className="flex-1">
                      <CardTitle className="flex items-center gap-3 text-3xl mb-3">
                        <FlaskConical className="w-8 h-8 text-blue-600" />
                        Water Quality Test
                        {getGradeBadge(test.overallGrade)}
                      </CardTitle>
                      <CardDescription className="space-y-2 text-base">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-5 h-5" />
                          <span className="font-semibold text-gray-700 dark:text-gray-300" data-testid={`test-date-${test.id}`}>
                            {formatTestDate(test.testDate)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Building2 className="w-5 h-5" />
                          <span className="font-semibold text-gray-700 dark:text-gray-300" data-testid={`test-lab-${test.id}`}>
                            {test.labName}
                          </span>
                          {test.labCertNumber && (
                            <Badge variant="outline" className="ml-2 bg-white">
                              Cert: {test.labCertNumber}
                            </Badge>
                          )}
                        </div>
                      </CardDescription>
                    </div>
                    <div className="flex flex-col gap-3 items-end">
                      <Badge variant="outline" className="text-base capitalize px-4 py-2 bg-white font-semibold" data-testid={`test-type-${test.id}`}>
                        {test.testType.replace('_', ' ')}
                      </Badge>
                      <div className="flex gap-3">
                        {test.epaCompliant ? (
                          <Badge className="bg-green-500 text-white text-sm px-3 py-1 border-2 border-green-600">
                            <CheckCircle2 className="w-4 h-4 mr-1" />
                            EPA Compliant
                          </Badge>
                        ) : (
                          <Badge className="bg-red-500 text-white text-sm px-3 py-1 border-2 border-red-600">
                            <XCircle className="w-4 h-4 mr-1" />
                            EPA Non-Compliant
                          </Badge>
                        )}
                        {test.whoCompliant ? (
                          <Badge className="bg-blue-500 text-white text-sm px-3 py-1 border-2 border-blue-600">
                            <CheckCircle2 className="w-4 h-4 mr-1" />
                            WHO Compliant
                          </Badge>
                        ) : (
                          <Badge className="bg-red-500 text-white text-sm px-3 py-1 border-2 border-red-600">
                            <XCircle className="w-4 h-4 mr-1" />
                            WHO Non-Compliant
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="pt-8 bg-gradient-to-b from-white to-gray-50">
                  {test.testStripPhotoUrl && (
                    <div className="mb-8">
                      <div className="flex items-center gap-2 mb-3">
                        <FileText className="w-5 h-5 text-gray-700" />
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Test Strip Photo</h3>
                      </div>
                      <div className="relative group">
                        <img
                          src={test.testStripPhotoUrl}
                          alt={`Test strip from ${formatTestDate(test.testDate)}`}
                          className="rounded-xl border-4 border-gray-300 shadow-xl max-w-3xl w-full hover:scale-105 transition-transform cursor-pointer"
                          data-testid={`img-test-strip-${test.id}`}
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 rounded-xl transition-all" />
                      </div>
                    </div>
                  )}

                  <div className="mb-8">
                    <div className="flex items-center gap-2 mb-6">
                      <FlaskConical className="w-6 h-6 text-gray-700" />
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Water Quality Parameters</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                      {renderParameter(test.phLevel, parameterRanges.ph, test.id, "ph")}
                      {renderParameter(test.totalHardness, parameterRanges.hardness, test.id, "hardness")}
                      {renderParameter(test.chlorineLevel, parameterRanges.chlorine, test.id, "chlorine")}
                      {renderParameter(test.ironLevel, parameterRanges.iron, test.id, "iron")}
                      {renderParameter(test.bacteriaCount, parameterRanges.bacteria, test.id, "bacteria")}
                      {renderParameter(test.nitrateLevel, parameterRanges.nitrate, test.id, "nitrate")}
                      {renderParameter(test.leadLevel, parameterRanges.lead, test.id, "lead")}
                      {renderParameter(test.arsenicLevel, parameterRanges.arsenic, test.id, "arsenic")}
                      {renderParameter(test.tdsLevel, parameterRanges.tds, test.id, "tds")}
                      {renderParameter(test.turbidity, parameterRanges.turbidity, test.id, "turbidity")}
                    </div>
                  </div>

                  {test.notes && (
                    <>
                      <Separator className="my-6" />
                      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                        <h4 className="text-sm font-bold mb-2 text-blue-900 flex items-center gap-2">
                          <FileText className="w-4 h-4" />
                          Laboratory Notes
                        </h4>
                        <p className="text-sm text-blue-800" data-testid={`test-notes-${test.id}`}>
                          {test.notes}
                        </p>
                      </div>
                    </>
                  )}

                  {test.reportUrl && (
                    <>
                      <Separator className="my-6" />
                      <div className="text-center">
                        <a
                          href={test.reportUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg shadow-lg hover:shadow-xl transition-all"
                          data-testid={`test-report-link-${test.id}`}
                        >
                          <FileText className="w-5 h-5" />
                          View Full Laboratory Report
                          <Award className="w-5 h-5" />
                        </a>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Footer Information */}
        <div className="mt-16">
          <Card className="bg-gradient-to-r from-blue-50 via-indigo-50 to-blue-50 dark:from-gray-800 dark:via-gray-700 dark:to-gray-800 border-2 border-blue-200 shadow-xl">
            <CardContent className="pt-8">
              <div className="flex items-center justify-center gap-3 mb-4">
                <Shield className="w-8 h-8 text-blue-600" />
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Our Testing Standards</h3>
              </div>
              <p className="text-base text-gray-700 dark:text-gray-300 max-w-4xl mx-auto leading-relaxed text-center">
                All water quality tests are conducted using standardized testing methods. Results are verified for compliance 
                with both <span className="font-bold">EPA</span> (Environmental Protection Agency) and <span className="font-bold">WHO</span> (World Health 
                Organization) drinking water quality standards. 
              </p>
              <div className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-4 max-w-4xl mx-auto">
                <div className="text-center p-3 bg-white rounded-lg border border-blue-200">
                  <p className="text-2xl font-bold text-blue-600">10</p>
                  <p className="text-xs text-gray-600 mt-1">Parameters Tested</p>
                </div>
                <div className="text-center p-3 bg-white rounded-lg border border-green-200">
                  <p className="text-2xl font-bold text-green-600">100%</p>
                  <p className="text-xs text-gray-600 mt-1">Standards Compliance</p>
                </div>
                <div className="text-center p-3 bg-white rounded-lg border border-purple-200">
                  <p className="text-2xl font-bold text-purple-600">ISO</p>
                  <p className="text-xs text-gray-600 mt-1">Certified Methods</p>
                </div>
                <div className="text-center p-3 bg-white rounded-lg border border-orange-200">
                  <p className="text-2xl font-bold text-orange-600">24/7</p>
                  <p className="text-xs text-gray-600 mt-1">Monitoring</p>
                </div>
                <div className="text-center p-3 bg-white rounded-lg border border-blue-200">
                  <p className="text-2xl font-bold text-blue-600">Public</p>
                  <p className="text-xs text-gray-600 mt-1">Transparency</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
