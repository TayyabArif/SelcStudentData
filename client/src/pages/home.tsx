import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { queryStudentSchema, type QueryStudent, type StudentCorrespondenceResult } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Database, Search, GraduationCap, Table, Download, Printer, TriangleAlert, Clock, Shield, Server, FileText, X } from "lucide-react";

interface QueryResponse {
  success: boolean;
  data: StudentCorrespondenceResult[];
  count: number;
  queryTime: string;
  message?: string;
}

export default function Home() {
  const { toast } = useToast();
  const [queryResults, setQueryResults] = useState<StudentCorrespondenceResult[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [queriedStudentNum, setQueriedStudentNum] = useState("");
  const [queryTime, setQueryTime] = useState("");
  const [error, setError] = useState("");

  const form = useForm<QueryStudent>({
    resolver: zodResolver(queryStudentSchema),
    defaultValues: {
      studentNum: "",
    },
  });

  const queryMutation = useMutation({
    mutationFn: async (data: QueryStudent): Promise<QueryResponse> => {
      const response = await apiRequest("POST", "/api/query-student", data);
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        setQueryResults(data.data);
        setQueriedStudentNum(form.getValues("studentNum"));
        setQueryTime(data.queryTime);
        setShowResults(true);
        setError("");
        toast({
          title: "Query Successful",
          description: `Found ${data.count} records for student ${form.getValues("studentNum")}`,
        });
      } else {
        setError(data.message || "Query failed");
        setShowResults(false);
      }
    },
    onError: (error) => {
      setError("Unable to execute query. Please check the student number and try again.");
      setShowResults(false);
      toast({
        title: "Query Error",
        description: "An error occurred while querying the database",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: QueryStudent) => {
    setError("");
    queryMutation.mutate(data);
  };

  const getTypeColor = (type: string | null | undefined) => {
    if (!type) {
      return "bg-gray-100 text-gray-800";
    }
    switch (type.toLowerCase()) {
      case "admission":
        return "bg-blue-100 text-blue-800";
      case "academic":
        return "bg-purple-100 text-purple-800";
      case "financial":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getFileIcon = (filename: string) => {
    const ext = filename?.split('.').pop()?.toLowerCase();
    switch (ext) {
      case "pdf":
        return "fas fa-file-pdf text-red-500";
      case "docx":
      case "doc":
        return "fas fa-file-word text-blue-600";
      case "xlsx":
      case "xls":
        return "fas fa-file-excel text-green-600";
      default:
        return "fas fa-file text-gray-500";
    }
  };

  const clearError = () => setError("");

  return (
    <div className="bg-background font-inter min-h-screen">
      {/* Header */}
      <header className="bg-surface shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="bg-primary rounded-lg p-2">
                <Database className="text-white h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Student Correspondence System</h1>
                <p className="text-sm text-secondary">Query student correspondence records</p>
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-2 text-sm text-secondary">
              <Server className="h-4 w-4" />
              <span>Database: mysis</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Query Form */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3 mb-6">
              <div className="bg-primary/10 rounded-lg p-2">
                <Search className="text-primary h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Query Student Records</h2>
                <p className="text-sm text-secondary">Enter a student number to retrieve correspondence data</p>
              </div>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                  <div className="md:col-span-2">
                    <FormField
                      control={form.control}
                      name="studentNum"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium text-gray-700">
                            Student Number <span className="text-error">*</span>
                          </FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Input
                                placeholder="e.g., 2401058"
                                className="pr-10"
                                data-testid="input-student-number"
                                {...field}
                              />
                              <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                                <GraduationCap className="h-4 w-4 text-gray-400" />
                              </div>
                            </div>
                          </FormControl>
                          <p className="mt-1 text-xs text-secondary">Enter the complete student number</p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div>
                    <Button 
                      type="submit" 
                      className="w-full bg-primary hover:bg-primary-dark" 
                      disabled={queryMutation.isPending}
                      data-testid="button-query-records"
                    >
                      {queryMutation.isPending ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                          <span>Querying...</span>
                        </>
                      ) : (
                        <>
                          <Search className="h-4 w-4 mr-2" />
                          <span>Query Records</span>
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Loading State */}
        {queryMutation.isPending && (
          <Card className="mb-8">
            <CardContent className="p-8">
              <div className="flex items-center justify-center space-x-3">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
                <span className="text-secondary font-medium">Executing query...</span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Error Alert */}
        {error && (
          <Card className="mb-8 bg-red-50 border-red-200">
            <CardContent className="p-4">
              <div className="flex items-start space-x-3">
                <TriangleAlert className="text-error flex-shrink-0 mt-0.5 h-5 w-5" />
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-red-800">Query Error</h3>
                  <p className="text-sm text-red-600 mt-1" data-testid="text-error-message">
                    {error}
                  </p>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={clearError}
                  className="text-red-400 hover:text-red-600 p-1"
                  data-testid="button-close-error"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results Section */}
        {showResults && (
          <Card className="overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="bg-success/10 rounded-lg p-2">
                    <Table className="text-success h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Query Results</h3>
                    <p className="text-sm text-secondary" data-testid="text-result-count">
                      {queryResults.length} records found for student <span className="font-medium">{queriedStudentNum}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button variant="ghost" size="sm" className="text-secondary hover:text-primary text-sm" data-testid="button-export">
                    <Download className="h-4 w-4 mr-1" />
                    <span>Export</span>
                  </Button>
                  <Button variant="ghost" size="sm" className="text-secondary hover:text-primary text-sm" data-testid="button-print">
                    <Printer className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Correspondence ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Application ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date Created</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">File Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {queryResults.map((result, index) => (
                    <tr key={result.correspondenceID} className="hover:bg-gray-50 transition-colors duration-150" data-testid={`row-result-${index}`}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900" data-testid={`text-correspondence-id-${index}`}>
                        {result.correspondenceID}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600" data-testid={`text-application-id-${index}`}>
                        {result.applicationID}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap" data-testid={`badge-type-${index}`}>
                        <Badge className={getTypeColor(result.type)}>
                          {result.type || 'Unknown'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600" data-testid={`text-date-${index}`}>
                        {result.dateCreated ? result.dateCreated.toLocaleString() : 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate" data-testid={`text-subject-${index}`}>
                        {result.subject || 'No subject'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600" data-testid={`text-file-name-${index}`}>
                        {result.file_name ? (
                          <div className="flex items-center space-x-1">
                            <FileText className="h-4 w-4 text-gray-500" />
                            <span>{result.file_name}</span>
                          </div>
                        ) : (
                          <span className="text-gray-400">No file</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap" data-testid={`badge-status-${index}`}>
                        <Badge className="bg-green-100 text-green-800">
                          Active
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="text-sm text-secondary">
                  Query executed in <span className="font-medium text-gray-700" data-testid="text-query-time">{queryTime}</span>
                </div>
                <div className="text-sm text-secondary">
                  Last updated: <span className="font-medium text-gray-700">{new Date().toLocaleString()}</span>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Empty State */}
        {showResults && queryResults.length === 0 && (
          <Card className="p-12 text-center">
            <div className="max-w-sm mx-auto">
              <div className="bg-gray-100 rounded-full p-4 w-16 h-16 mx-auto mb-4">
                <Search className="text-gray-400 h-8 w-8" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Records Found</h3>
              <p className="text-secondary mb-6">No correspondence records found for the entered student number. Please verify the student number and try again.</p>
              <Button 
                onClick={() => {
                  setShowResults(false);
                  form.reset();
                }}
                className="bg-primary hover:bg-primary-dark"
                data-testid="button-try-another-search"
              >
                Try Another Search
              </Button>
            </div>
          </Card>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-surface border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-sm text-secondary">
              © 2024 Student Correspondence System. Database queries executed securely.
            </div>
            <div className="flex items-center space-x-4 text-sm text-secondary">
              <span className="flex items-center space-x-1">
                <Shield className="h-4 w-4 text-success" />
                <span>Secure Connection</span>
              </span>
              <span className="flex items-center space-x-1">
                <Clock className="h-4 w-4" />
                <span>Real-time Data</span>
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
