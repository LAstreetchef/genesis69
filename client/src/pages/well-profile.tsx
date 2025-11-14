import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import NavigationHeader from "@/components/navigation-header";
import { 
  Droplet, 
  FlaskConical, 
  Calendar, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  FileText,
  MapPin,
  Gauge
} from "lucide-react";
import { format } from "date-fns";

interface QualityTest {
  id: string;
  testDate: string;
  labName: string;
  labCertNumber?: string;
  testType: string;
  phLevel?: number;
  totalHardness?: number;
  chlorineLevel?: number;
  ironLevel?: number;
  bacteriaCount?: number;
  nitrateLevel?: number;
  leadLevel?: number;
  arsenicLevel?: number;
  tdsLevel?: number;
  turbidity?: number;
  overallGrade: string;
  epaCompliant: boolean;
  whoCompliant: boolean;
  notes?: string;
  reportUrl?: string;
}

interface TestingSchedule {
  id: string;
  frequency: string;
  testType: string;
  nextTestDate: string;
  labName: string;
  isActive: boolean;
}

interface QualityAlert {
  id: string;
  severity: string;
  alertType: string;
  description: string;
  actionTaken?: string;
  resolvedAt?: string;
  createdAt: string;
}

interface Well {
  id: string;
  location: string;
  flowRateGpm: number;
  establishmentYear?: number;
  qualityGrade: string;
  phLevel?: number;
  totalHardness?: number;
  chlorineLevel?: number;
  ironLevel?: number;
  isVerified: boolean;
  createdAt: string;
}

interface WellProfile {
  well: Well;
  latestTest: QualityTest | null;
  testHistory: QualityTest[];
  schedules: TestingSchedule[];
  alerts: QualityAlert[];
}

export default function WellProfile() {
  const [, params] = useRoute("/wells/:id");
  const wellId = params?.id;

  const { data: profile, isLoading } = useQuery<WellProfile>({
    queryKey: ["/api/wells", wellId],
    enabled: !!wellId,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <NavigationHeader />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin w-8 h-8 border-2 border-facebook-blue border-t-transparent rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50">
        <NavigationHeader />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardContent className="p-12 text-center">
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">Well Not Found</h2>
              <p className="text-gray-600">The well you're looking for doesn't exist.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const { well, latestTest, testHistory, schedules, alerts } = profile;
  const activeAlerts = alerts.filter(alert => !alert.resolvedAt);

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

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'excellent': return 'bg-green-100 text-green-800';
      case 'good': return 'bg-blue-100 text-blue-800';
      case 'fair': return 'bg-yellow-100 text-yellow-800';
      case 'poor': return 'bg-orange-100 text-orange-800';
      case 'fail': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'emergency': return 'bg-red-100 text-red-800 border-red-200';
      case 'critical': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'warning': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <NavigationHeader />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <MapPin className="w-6 h-6 text-facebook-blue" />
                <h1 className="text-3xl font-bold text-gray-900" data-testid="text-well-location">
                  {well.location}
                </h1>
              </div>
              <div className="flex items-center gap-3 mt-2">
                {well.isVerified ? (
                  <Badge className="bg-green-100 text-green-800" data-testid="badge-verified">
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    Verified Well
                  </Badge>
                ) : (
                  <Badge className="bg-yellow-100 text-yellow-800" data-testid="badge-pending">
                    <AlertTriangle className="w-3 h-3 mr-1" />
                    Pending Verification
                  </Badge>
                )}
                {latestTest && (
                  <Badge className={getGradeColor(latestTest.overallGrade)} data-testid="badge-quality-grade">
                    Quality: {latestTest.overallGrade.charAt(0).toUpperCase() + latestTest.overallGrade.slice(1)}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Active Alerts */}
        {activeAlerts.length > 0 && (
          <div className="mb-6">
            {activeAlerts.map((alert) => (
              <Card key={alert.id} className={`border-2 ${getSeverityColor(alert.severity)} mb-4`} data-testid={`alert-${alert.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-sm uppercase">
                          {alert.severity} - {alert.alertType.replace(/_/g, ' ')}
                        </span>
                        <span className="text-xs text-gray-500">
                          {format(new Date(alert.createdAt), 'MMM d, yyyy')}
                        </span>
                      </div>
                      <p className="text-sm">{alert.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Well Information */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Droplet className="w-5 h-5 text-facebook-blue" />
                Well Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Flow Rate</label>
                <div className="flex items-center gap-2 mt-1">
                  <Gauge className="w-4 h-4 text-gray-400" />
                  <p className="text-lg font-semibold" data-testid="text-flow-rate">{well.flowRateGpm} GPM</p>
                </div>
              </div>
              {well.establishmentYear && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Established</label>
                  <p className="text-lg font-semibold mt-1" data-testid="text-establishment-year">{well.establishmentYear}</p>
                </div>
              )}
              <div>
                <label className="text-sm font-medium text-gray-500">Registration Date</label>
                <p className="text-lg font-semibold mt-1" data-testid="text-registration-date">
                  {formatTestDate(well.createdAt)}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Latest Quality Test */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FlaskConical className="w-5 h-5 text-facebook-blue" />
                Latest Quality Test
              </CardTitle>
            </CardHeader>
            <CardContent>
              {latestTest ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Test Date</label>
                      <p className="text-base font-semibold mt-1" data-testid="text-test-date">
                        {formatTestDate(latestTest.testDate)}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Laboratory</label>
                      <p className="text-base font-semibold mt-1" data-testid="text-lab-name">{latestTest.labName}</p>
                      {latestTest.labCertNumber && (
                        <p className="text-xs text-gray-500 mt-0.5">Cert: {latestTest.labCertNumber}</p>
                      )}
                    </div>
                  </div>

                  <Separator />

                  <div className="grid grid-cols-3 gap-4">
                    {latestTest.phLevel !== null && latestTest.phLevel !== undefined && (
                      <div>
                        <label className="text-xs font-medium text-gray-500">pH Level</label>
                        <p className="text-lg font-semibold mt-1" data-testid="text-ph-level">{latestTest.phLevel.toFixed(1)}</p>
                      </div>
                    )}
                    {latestTest.totalHardness !== null && latestTest.totalHardness !== undefined && (
                      <div>
                        <label className="text-xs font-medium text-gray-500">Hardness (ppm)</label>
                        <p className="text-lg font-semibold mt-1" data-testid="text-hardness">{latestTest.totalHardness}</p>
                      </div>
                    )}
                    {latestTest.chlorineLevel !== null && latestTest.chlorineLevel !== undefined && (
                      <div>
                        <label className="text-xs font-medium text-gray-500">Chlorine (ppm)</label>
                        <p className="text-lg font-semibold mt-1" data-testid="text-chlorine">{latestTest.chlorineLevel.toFixed(1)}</p>
                      </div>
                    )}
                    {latestTest.tdsLevel !== null && latestTest.tdsLevel !== undefined && (
                      <div>
                        <label className="text-xs font-medium text-gray-500">TDS (ppm)</label>
                        <p className="text-lg font-semibold mt-1" data-testid="text-tds">{latestTest.tdsLevel}</p>
                      </div>
                    )}
                    {latestTest.turbidity !== null && latestTest.turbidity !== undefined && (
                      <div>
                        <label className="text-xs font-medium text-gray-500">Turbidity (NTU)</label>
                        <p className="text-lg font-semibold mt-1" data-testid="text-turbidity">{latestTest.turbidity.toFixed(1)}</p>
                      </div>
                    )}
                    {latestTest.ironLevel !== null && latestTest.ironLevel !== undefined && (
                      <div>
                        <label className="text-xs font-medium text-gray-500">Iron (ppm)</label>
                        <p className="text-lg font-semibold mt-1" data-testid="text-iron">{latestTest.ironLevel.toFixed(1)}</p>
                      </div>
                    )}
                    {latestTest.bacteriaCount !== null && latestTest.bacteriaCount !== undefined && (
                      <div>
                        <label className="text-xs font-medium text-gray-500">Bacteria (CFU/100mL)</label>
                        <p className="text-lg font-semibold mt-1" data-testid="text-bacteria">{latestTest.bacteriaCount}</p>
                      </div>
                    )}
                    {latestTest.leadLevel !== null && latestTest.leadLevel !== undefined && (
                      <div>
                        <label className="text-xs font-medium text-gray-500">Lead (ppb)</label>
                        <p className="text-lg font-semibold mt-1" data-testid="text-lead">{latestTest.leadLevel}</p>
                      </div>
                    )}
                    {latestTest.arsenicLevel !== null && latestTest.arsenicLevel !== undefined && (
                      <div>
                        <label className="text-xs font-medium text-gray-500">Arsenic (ppb)</label>
                        <p className="text-lg font-semibold mt-1" data-testid="text-arsenic">{latestTest.arsenicLevel}</p>
                      </div>
                    )}
                    {latestTest.nitrateLevel !== null && latestTest.nitrateLevel !== undefined && (
                      <div>
                        <label className="text-xs font-medium text-gray-500">Nitrate (mg/L)</label>
                        <p className="text-lg font-semibold mt-1" data-testid="text-nitrate">{latestTest.nitrateLevel}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-4 pt-2">
                    {latestTest.epaCompliant ? (
                      <div className="flex items-center gap-1 text-green-700" data-testid="badge-epa-compliant">
                        <CheckCircle2 className="w-4 h-4" />
                        <span className="text-sm font-medium">EPA Compliant</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-red-700" data-testid="badge-epa-noncompliant">
                        <XCircle className="w-4 h-4" />
                        <span className="text-sm font-medium">EPA Non-Compliant</span>
                      </div>
                    )}
                    {latestTest.whoCompliant ? (
                      <div className="flex items-center gap-1 text-green-700" data-testid="badge-who-compliant">
                        <CheckCircle2 className="w-4 h-4" />
                        <span className="text-sm font-medium">WHO Compliant</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-red-700" data-testid="badge-who-noncompliant">
                        <XCircle className="w-4 h-4" />
                        <span className="text-sm font-medium">WHO Non-Compliant</span>
                      </div>
                    )}
                  </div>

                  {latestTest.reportUrl && (
                    <div className="space-y-3 pt-2">
                      <div className="border rounded-lg p-3 bg-gray-50">
                        <p className="text-sm font-medium text-gray-700 mb-2">Test Strip Results</p>
                        <a
                          href={latestTest.reportUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block group"
                          data-testid="link-test-strip-image"
                        >
                          <img
                            src={latestTest.reportUrl}
                            alt="Water quality test strip"
                            className="w-full max-w-md rounded-lg border-2 border-gray-200 group-hover:border-facebook-blue transition-colors cursor-pointer"
                          />
                          <p className="text-xs text-gray-500 mt-2 text-center group-hover:text-facebook-blue transition-colors">
                            Click to view full size
                          </p>
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500" data-testid="text-no-tests">
                  <FlaskConical className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No quality tests on record</p>
                  <p className="text-sm mt-1">This well has not yet undergone third-party lab testing</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Testing Schedule */}
        {schedules.length > 0 && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-facebook-blue" />
                Testing Schedule
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {schedules.map((schedule) => (
                  <div key={schedule.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg" data-testid={`schedule-${schedule.id}`}>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">
                        {schedule.testType.replace(/_/g, ' ').charAt(0).toUpperCase() + schedule.testType.replace(/_/g, ' ').slice(1)}
                      </p>
                      <p className="text-sm text-gray-500">
                        {schedule.frequency.charAt(0).toUpperCase() + schedule.frequency.slice(1)} • {schedule.labName}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">Next Test</p>
                      <p className="text-sm text-gray-600" data-testid={`text-next-test-${schedule.id}`}>
                        {(() => {
                          const dateStr = schedule.nextTestDate;
                          const datePart = dateStr.split('T')[0];
                          const [year, month, day] = datePart.split('-').map(Number);
                          const localDate = new Date(year, month - 1, day);
                          return format(localDate, 'MMM d, yyyy');
                        })()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Test History */}
        {testHistory.length > 0 && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-facebook-blue" />
                Test History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {testHistory.map((test) => (
                  <div key={test.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition" data-testid={`test-history-${test.id}`}>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-gray-900">
                          {formatTestDate(test.testDate)}
                        </p>
                        <Badge className={getGradeColor(test.overallGrade)} data-testid={`badge-grade-${test.id}`}>
                          {test.overallGrade}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">
                        {test.labName} • {test.testType.replace(/_/g, ' ')}
                      </p>
                    </div>
                    {test.reportUrl && (
                      <a
                        href={test.reportUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-facebook-blue hover:underline text-sm font-medium"
                        data-testid={`link-report-${test.id}`}
                      >
                        View Report
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
