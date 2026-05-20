import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { queryStudentSchema, type QueryStudent, type StudentCorrespondenceResult, type StudentGradesResult, type StudentTransactionsResult, type StudentApplicationResult, type StudentRequirementsResult } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Database, Search, GraduationCap, Table, Download, Printer, TriangleAlert, Clock, Shield, Server, FileText, X, FileDown, Copy, CheckCircle, BookOpen, Award, Receipt, User, ClipboardList } from "lucide-react";

interface QueryResponse {
  success: boolean;
  data: StudentCorrespondenceResult[];
  count: number;
  queryTime: string;
  message?: string;
}

interface GradesQueryResponse {
  success: boolean;
  data: StudentGradesResult[];
  count: number;
  queryTime: string;
  studentNum: string;
  message?: string;
}

export default function Home() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'correspondence' | 'grades' | 'transactions' | 'application' | 'requirements'>('correspondence');
  const [queryResults, setQueryResults] = useState<StudentCorrespondenceResult[]>([]);
  const [gradesResults, setGradesResults] = useState<StudentGradesResult[]>([]);
  const [transactionsResults, setTransactionsResults] = useState<StudentTransactionsResult[]>([]);
  const [applicationResults, setApplicationResults] = useState<StudentApplicationResult[]>([]);
  const [requirementsResults, setRequirementsResults] = useState<StudentRequirementsResult[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [showGradesResults, setShowGradesResults] = useState(false);
  const [showTransactionsResults, setShowTransactionsResults] = useState(false);
  const [showApplicationResults, setShowApplicationResults] = useState(false);
  const [showRequirementsResults, setShowRequirementsResults] = useState(false);
  const [queriedStudentNum, setQueriedStudentNum] = useState("");
  const [queryTime, setQueryTime] = useState("");
  const [gradesQueryTime, setGradesQueryTime] = useState("");
  const [transactionsQueryTime, setTransactionsQueryTime] = useState("");
  const [applicationQueryTime, setApplicationQueryTime] = useState("");
  const [requirementsQueryTime, setRequirementsQueryTime] = useState("");
  const [error, setError] = useState("");
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const form = useForm<QueryStudent>({
    resolver: zodResolver(queryStudentSchema),
    defaultValues: {
      studentNum: "",
    },
  });

  const queryMutation = useMutation({
    mutationFn: async (data: QueryStudent): Promise<QueryResponse> => {
      const endpoint = activeTab === 'correspondence' ? '/api/query-student' :
                       activeTab === 'grades' ? '/api/query-student-grades' :
                       activeTab === 'transactions' ? '/api/query-student-transactions' :
                       activeTab === 'application' ? '/api/query-student-application' :
                       '/api/query-student-requirements';
      const response = await apiRequest("POST", endpoint, data);
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        setShowResults(false);
        setShowGradesResults(false);
        setShowTransactionsResults(false);
        setShowApplicationResults(false);
        setShowRequirementsResults(false);
        if (activeTab === 'correspondence') {
          setQueryResults(data.data);
          setShowResults(true);
        } else if (activeTab === 'grades') {
          setGradesResults((data as any).data);
          setGradesQueryTime((data as any).queryTime);
          setShowGradesResults(true);
        } else if (activeTab === 'transactions') {
          setTransactionsResults((data as any).data);
          setTransactionsQueryTime((data as any).queryTime);
          setShowTransactionsResults(true);
        } else if (activeTab === 'application') {
          setApplicationResults((data as any).data);
          setApplicationQueryTime((data as any).queryTime);
          setShowApplicationResults(true);
        } else {
          setRequirementsResults((data as any).data);
          setRequirementsQueryTime((data as any).queryTime);
          setShowRequirementsResults(true);
        }
        setQueriedStudentNum(form.getValues("studentNum"));
        setQueryTime(data.queryTime);
        setError("");
        toast({
          title: "Query Successful",
          description: `Found ${data.count} ${activeTab === 'correspondence' ? 'correspondence records' : activeTab === 'grades' ? 'courses' : activeTab === 'transactions' ? 'transactions' : activeTab === 'application' ? 'application records' : 'requirements'} for student ${form.getValues("studentNum")}`,
        });
      } else {
        setError(data.message || "Query failed");
        setShowResults(false);
        setShowGradesResults(false);
        setShowTransactionsResults(false);
        setShowApplicationResults(false);
        setShowRequirementsResults(false);
      }
    },
    onError: (error) => {
      setError("Unable to execute query. Please check the student number and try again.");
      setShowResults(false);
      setShowGradesResults(false);
      setShowApplicationResults(false);
      setShowRequirementsResults(false);
      setShowTransactionsResults(false);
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

  const copyToClipboard = async (text: string | null, fieldType: string, index: number) => {
    if (!text) return;
    
    try {
      await navigator.clipboard.writeText(text);
      const fieldId = `${fieldType}-${index}`;
      setCopiedField(fieldId);
      
      toast({
        title: "Copied to Clipboard",
        description: `${fieldType} content copied successfully`,
      });
      
      // Reset copied state after 2 seconds
      setTimeout(() => {
        setCopiedField(null);
      }, 2000);
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Unable to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const handleDownload = (result: StudentCorrespondenceResult) => {
    const hasFile = result.stored_filename || (result.documentID && parseInt(result.documentID) > 0);
    
    if (!hasFile) {
      toast({
        title: "No File Available",
        description: "This record doesn't have an associated file to download.",
        variant: "destructive",
      });
      return;
    }

    let fileUrl: string;
    
    // Create the correct URL based on file type
    if (result.stored_filename && result.stored_filename !== 'null') {
      // For correspondence files
      fileUrl = `http://67.211.220.106:8080/files/correspondence/${result.stored_filename}`;
    } else if (result.documentID && parseInt(result.documentID) > 0) {
      // For generated files
      fileUrl = `http://67.211.220.106:8080/files/generated/generated/${result.documentID}.pdf`;
    } else {
      toast({
        title: "No File Available",
        description: "Unable to determine file location.",
        variant: "destructive",
      });
      return;
    }

    // Open file URL in new tab
    window.open(fileUrl, '_blank');

    toast({
      title: "Opening File",
      description: `Opening ${result.name || 'document'} in new tab...`,
    });
  };

  const handleRequirementDownload = (result: StudentRequirementsResult) => {
    const hasFile = result.stored_filename || (result.documentID && parseInt(result.documentID) > 0);

    if (!hasFile) {
      toast({
        title: "No File Available",
        description: "This requirement doesn't have an associated file to download.",
        variant: "destructive",
      });
      return;
    }

    let fileUrl: string;

    if (result.stored_filename && result.stored_filename !== 'null') {
      fileUrl = `http://67.211.220.106:8080/files/requirements/requirements/${result.stored_filename}`;
    } else if (result.documentID && parseInt(result.documentID) > 0) {
      fileUrl = `http://67.211.220.106:8080/files/generated/generated/${result.documentID}.pdf`;
    } else {
      toast({
        title: "No File Available",
        description: "Unable to determine file location.",
        variant: "destructive",
      });
      return;
    }

    window.open(fileUrl, '_blank');

    toast({
      title: "Opening File",
      description: `Opening ${result.name || 'document'} in new tab...`,
    });
  };

  const handleTransactionDownload = (id: string | null, type: 'receipt' | 'invoice') => {
    if (!id) {
      toast({
        title: "No File Available",
        description: `This record doesn't have a ${type} file to download.`,
        variant: "destructive",
      });
      return;
    }

    const fileUrl = `http://67.211.220.106:8080/files/generated/generated/${id}.pdf`;
    window.open(fileUrl, '_blank');

    toast({
      title: "Opening File",
      description: `Opening ${type} in new tab...`,
    });
  };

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
            {/* Tab Selection */}
            <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
              <button
                onClick={() => {
                  setActiveTab('correspondence');
                  setShowResults(false);
                  setShowGradesResults(false);
                  setShowTransactionsResults(false);
                  setShowApplicationResults(false);
                  setShowRequirementsResults(false);
                  setError('');
                }}
                className={`flex-1 flex items-center justify-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'correspondence'
                    ? 'bg-white text-primary shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
                data-testid="tab-correspondence"
              >
                <FileText className="h-4 w-4" />
                <span>Correspondence</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab('grades');
                  setShowResults(false);
                  setShowGradesResults(false);
                  setShowTransactionsResults(false);
                  setShowApplicationResults(false);
                  setShowRequirementsResults(false);
                  setError('');
                }}
                className={`flex-1 flex items-center justify-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'grades'
                    ? 'bg-white text-primary shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
                data-testid="tab-grades"
              >
                <Award className="h-4 w-4" />
                <span>Grades</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab('transactions');
                  setShowResults(false);
                  setShowGradesResults(false);
                  setShowTransactionsResults(false);
                  setShowApplicationResults(false);
                  setShowRequirementsResults(false);
                  setError('');
                }}
                className={`flex-1 flex items-center justify-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'transactions'
                    ? 'bg-white text-primary shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
                data-testid="tab-transactions"
              >
                <Receipt className="h-4 w-4" />
                <span>Transactions</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab('application');
                  setShowResults(false);
                  setShowGradesResults(false);
                  setShowTransactionsResults(false);
                  setShowApplicationResults(false);
                  setShowRequirementsResults(false);
                  setError('');
                }}
                className={`flex-1 flex items-center justify-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'application'
                    ? 'bg-white text-primary shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
                data-testid="tab-application"
              >
                <User className="h-4 w-4" />
                <span>Application</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab('requirements');
                  setShowResults(false);
                  setShowGradesResults(false);
                  setShowTransactionsResults(false);
                  setShowApplicationResults(false);
                  setShowRequirementsResults(false);
                  setError('');
                }}
                className={`flex-1 flex items-center justify-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'requirements'
                    ? 'bg-white text-primary shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
                data-testid="tab-requirements"
              >
                <ClipboardList className="h-4 w-4" />
                <span>Requirements</span>
              </button>
            </div>

            <div className="flex items-center space-x-3 mb-6">
              <div className="bg-primary/10 rounded-lg p-2">
                {activeTab === 'correspondence' ? (
                  <Search className="text-primary h-5 w-5" />
                ) : activeTab === 'grades' ? (
                  <BookOpen className="text-primary h-5 w-5" />
                ) : activeTab === 'transactions' ? (
                  <Receipt className="text-primary h-5 w-5" />
                ) : activeTab === 'application' ? (
                  <User className="text-primary h-5 w-5" />
                ) : (
                  <ClipboardList className="text-primary h-5 w-5" />
                )}
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {activeTab === 'correspondence' ? 'Query Student Correspondence' :
                   activeTab === 'grades' ? 'Query Student Grades' :
                   activeTab === 'transactions' ? 'Query Student Transactions' :
                   activeTab === 'application' ? 'Query Student Application' :
                   'Query Student Requirements'}
                </h2>
                <p className="text-sm text-secondary">
                  {activeTab === 'correspondence'
                    ? 'Enter a student number to retrieve correspondence data'
                    : activeTab === 'grades'
                    ? 'Enter a student number to retrieve course grades and marks'
                    : activeTab === 'transactions'
                    ? 'Enter a student number to retrieve transaction records'
                    : activeTab === 'application'
                    ? 'Enter a student number to retrieve application and program data'
                    : 'Enter a student number to retrieve requirement documents'
                  }
                </p>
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
                          {activeTab === 'correspondence' ? (
                            <Search className="h-4 w-4 mr-2" />
                          ) : activeTab === 'grades' ? (
                            <BookOpen className="h-4 w-4 mr-2" />
                          ) : activeTab === 'transactions' ? (
                            <Receipt className="h-4 w-4 mr-2" />
                          ) : activeTab === 'application' ? (
                            <User className="h-4 w-4 mr-2" />
                          ) : (
                            <ClipboardList className="h-4 w-4 mr-2" />
                          )}
                          <span>Query {activeTab === 'correspondence' ? 'Records' : activeTab === 'grades' ? 'Grades' : activeTab === 'transactions' ? 'Transactions' : activeTab === 'application' ? 'Application' : 'Requirements'}</span>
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

        {/* Correspondence Results Section */}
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
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Document Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Content</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Note</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Document ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">File Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stored Filename</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {queryResults.map((result, index) => (
                    <tr key={index} className="hover:bg-gray-50 transition-colors duration-150" data-testid={`row-result-${index}`}>
                      {/* Document Type */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600" data-testid={`text-document-type-${index}`}>
                        <Badge className={getTypeColor(result.document_type)}>
                          {result.document_type || 'Unknown'}
                        </Badge>
                      </td>
                      
                      {/* Name with Download Button */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600" data-testid={`text-name-${index}`}>
                        <div className="flex items-center space-x-2">
                          <span className="max-w-xs truncate block">{result.name || 'N/A'}</span>
                          {(result.stored_filename || (result.documentID && parseInt(result.documentID) > 0)) && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDownload(result)}
                              className="text-blue-600 hover:text-blue-800 p-1 h-6 w-6"
                              data-testid={`button-download-${index}`}
                              title="Download file"
                            >
                              <FileDown className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      </td>
                      
                      {/* Content with Copy Button */}
                      <td className="px-6 py-4 text-sm text-gray-600" data-testid={`text-content-${index}`}>
                        <div className="flex items-start space-x-2 max-w-xs">
                          <span className="truncate block flex-1">{result.content || 'N/A'}</span>
                          {result.content && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => copyToClipboard(result.content, 'Content', index)}
                              className="text-gray-400 hover:text-gray-600 p-1 h-6 w-6 flex-shrink-0"
                              data-testid={`button-copy-content-${index}`}
                              title="Copy content"
                            >
                              {copiedField === `Content-${index}` ? (
                                <CheckCircle className="h-3 w-3 text-green-500" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </Button>
                          )}
                        </div>
                      </td>
                      
                      {/* Note with Copy Button */}
                      <td className="px-6 py-4 text-sm text-gray-600" data-testid={`text-note-${index}`}>
                        <div className="flex items-start space-x-2 max-w-xs">
                          <span className="truncate block flex-1">{result.note || 'N/A'}</span>
                          {result.note && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => copyToClipboard(result.note, 'Note', index)}
                              className="text-gray-400 hover:text-gray-600 p-1 h-6 w-6 flex-shrink-0"
                              data-testid={`button-copy-note-${index}`}
                              title="Copy note"
                            >
                              {copiedField === `Note-${index}` ? (
                                <CheckCircle className="h-3 w-3 text-green-500" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </Button>
                          )}
                        </div>
                      </td>
                      
                      {/* Document ID */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600" data-testid={`text-document-id-${index}`}>
                        {result.documentID || 'N/A'}
                      </td>
                      
                      {/* File Name */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600" data-testid={`text-file-name-${index}`}>
                        {result.file_name ? (
                          <div className="flex items-center space-x-1">
                            <FileText className="h-4 w-4 text-gray-500" />
                            <span>{result.file_name}</span>
                          </div>
                        ) : (
                          'N/A'
                        )}
                      </td>
                      
                      {/* Stored Filename */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600" data-testid={`text-stored-filename-${index}`}>
                        {result.stored_filename || 'N/A'}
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

        {/* Grades Results Section */}
        {showGradesResults && (
          <Card className="overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="bg-success/10 rounded-lg p-2">
                    <Award className="text-success h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Student Grades</h3>
                    <p className="text-sm text-secondary" data-testid="text-grades-result-count">
                      {gradesResults.length} courses found for student <span className="font-medium">{queriedStudentNum}</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Grade</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Percent</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {gradesResults.map((result, index) => (
                    <tr key={index} className="hover:bg-gray-50 transition-colors duration-150" data-testid={`row-grade-${index}`}>
                      {/* Course Name */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium" data-testid={`text-course-name-${index}`}>
                        {result.course_name || 'N/A'}
                      </td>
                      
                      {/* Grade */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600" data-testid={`text-grade-${index}`}>
                        {result.grade ? (
                          <Badge className={result.grade.startsWith('A') ? 'bg-green-100 text-green-800' : 
                                         result.grade.startsWith('B') ? 'bg-blue-100 text-blue-800' :
                                         result.grade.startsWith('C') ? 'bg-yellow-100 text-yellow-800' :
                                         result.grade.startsWith('D') ? 'bg-orange-100 text-orange-800' :
                                         result.grade.startsWith('F') ? 'bg-red-100 text-red-800' :
                                         'bg-gray-100 text-gray-800'}>
                            {result.grade}
                          </Badge>
                        ) : (
                          'N/A'
                        )}
                      </td>
                      
                      {/* Percent */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600" data-testid={`text-percent-${index}`}>
                        {result.percent !== null ? `${result.percent}%` : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="text-sm text-secondary">
                  Query executed in <span className="font-medium text-gray-700" data-testid="text-grades-query-time">{gradesQueryTime}</span>
                </div>
                <div className="text-sm text-secondary">
                  Last updated: <span className="font-medium text-gray-700">{new Date().toLocaleString()}</span>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Transactions Results Section */}
        {showTransactionsResults && (
          <Card className="overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="bg-success/10 rounded-lg p-2">
                    <Receipt className="text-success h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Student Transactions</h3>
                    <p className="text-sm text-secondary" data-testid="text-transactions-result-count">
                      {transactionsResults.length} transactions found for student <span className="font-medium">{queriedStudentNum}</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Receipt ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Document ID</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {transactionsResults.map((result, index) => (
                    <tr key={index} className="hover:bg-gray-50 transition-colors duration-150" data-testid={`row-transaction-${index}`}>
                      {/* Receipt ID */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600" data-testid={`text-receipt-id-${index}`}>
                        <div className="flex items-center space-x-2">
                          <span>{result.receiptID || 'N/A'}</span>
                          {result.receiptID && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleTransactionDownload(result.receiptID, 'receipt')}
                              className="text-blue-600 hover:text-blue-800 p-1 h-6 w-6"
                              data-testid={`button-download-receipt-${index}`}
                              title="Download receipt"
                            >
                              <FileDown className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      </td>
                      
                      {/* Document ID */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600" data-testid={`text-document-id-${index}`}>
                        <div className="flex items-center space-x-2">
                          <span>{result.documentID || 'N/A'}</span>
                          {result.documentID && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleTransactionDownload(result.documentID, 'invoice')}
                              className="text-blue-600 hover:text-blue-800 p-1 h-6 w-6"
                              data-testid={`button-download-invoice-${index}`}
                              title="Download invoice"
                            >
                              <FileDown className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="text-sm text-secondary">
                  Query executed in <span className="font-medium text-gray-700" data-testid="text-transactions-query-time">{transactionsQueryTime}</span>
                </div>
                <div className="text-sm text-secondary">
                  Last updated: <span className="font-medium text-gray-700">{new Date().toLocaleString()}</span>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Application Results Section */}
        {showApplicationResults && (
          <Card className="overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="bg-success/10 rounded-lg p-2">
                    <User className="text-success h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Student Application Data</h3>
                    <p className="text-sm text-secondary" data-testid="text-application-result-count">
                      {applicationResults.length} records found for student <span className="font-medium">{queriedStudentNum}</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Application ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student #</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Gender</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Birthday</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Program</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Program Start</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Program End</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {applicationResults.map((result, index) => (
                    <tr key={index} className="hover:bg-gray-50 transition-colors duration-150" data-testid={`row-application-${index}`}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {result.applicationID || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {result.studentNum || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                        {result.firstname || result.surname
                          ? `${result.firstname || ''} ${result.surname || ''}`.trim()
                          : 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {result.email || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {result.phone || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {result.gender || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {result.birthday || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {[result.city, result.province, result.postal, result.country].filter(Boolean).join(', ') || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                        {result.program_name || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {result.program_startdate || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {result.program_enddate || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        <Badge className={
                          result.application_status?.toLowerCase().includes('active') ? 'bg-green-100 text-green-800' :
                          result.application_status?.toLowerCase().includes('graduate') ? 'bg-blue-100 text-blue-800' :
                          result.application_status?.toLowerCase().includes('withdraw') ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }>
                          {result.application_status || 'N/A'}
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
                  Query executed in <span className="font-medium text-gray-700" data-testid="text-application-query-time">{applicationQueryTime}</span>
                </div>
                <div className="text-sm text-secondary">
                  Last updated: <span className="font-medium text-gray-700">{new Date().toLocaleString()}</span>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Requirements Results Section */}
        {showRequirementsResults && (
          <Card className="overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="bg-success/10 rounded-lg p-2">
                    <ClipboardList className="text-success h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Student Requirements</h3>
                    <p className="text-sm text-secondary" data-testid="text-requirements-result-count">
                      {requirementsResults.length} requirements found for student <span className="font-medium">{queriedStudentNum}</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Requirement ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Note</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Document ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">File Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stored Filename</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {requirementsResults.map((result, index) => (
                    <tr key={index} className="hover:bg-gray-50 transition-colors duration-150" data-testid={`row-requirement-${index}`}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {result.srequirementID || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                        <div className="flex items-center space-x-2">
                          <span className="max-w-xs truncate block">{result.name || 'N/A'}</span>
                          {(result.stored_filename || (result.documentID && parseInt(result.documentID) > 0)) && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleRequirementDownload(result)}
                              className="text-blue-600 hover:text-blue-800 p-1 h-6 w-6"
                              data-testid={`button-download-requirement-${index}`}
                              title="Download file"
                            >
                              <FileDown className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        <div className="flex items-start space-x-2 max-w-xs">
                          <span className="truncate block flex-1">{result.note || 'N/A'}</span>
                          {result.note && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => copyToClipboard(result.note, 'Note', index)}
                              className="text-gray-400 hover:text-gray-600 p-1 h-6 w-6 flex-shrink-0"
                              title="Copy note"
                            >
                              {copiedField === `Note-${index}` ? (
                                <CheckCircle className="h-3 w-3 text-green-500" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </Button>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {result.documentID || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {result.file_name ? (
                          <div className="flex items-center space-x-1">
                            <FileText className="h-4 w-4 text-gray-500" />
                            <span>{result.file_name}</span>
                          </div>
                        ) : (
                          'N/A'
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {result.stored_filename || 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="text-sm text-secondary">
                  Query executed in <span className="font-medium text-gray-700" data-testid="text-requirements-query-time">{requirementsQueryTime}</span>
                </div>
                <div className="text-sm text-secondary">
                  Last updated: <span className="font-medium text-gray-700">{new Date().toLocaleString()}</span>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Empty State - Requirements */}
        {showRequirementsResults && requirementsResults.length === 0 && (
          <Card className="p-12 text-center">
            <div className="max-w-sm mx-auto">
              <div className="bg-gray-100 rounded-full p-4 w-16 h-16 mx-auto mb-4">
                <ClipboardList className="text-gray-400 h-8 w-8" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Requirements Found</h3>
              <p className="text-secondary mb-6">No requirement records found for the entered student number. Please verify the student number and try again.</p>
              <Button
                onClick={() => {
                  setShowRequirementsResults(false);
                  form.reset();
                }}
                className="bg-primary hover:bg-primary-dark"
              >
                Try Another Search
              </Button>
            </div>
          </Card>
        )}

        {/* Empty State - Application */}
        {showApplicationResults && applicationResults.length === 0 && (
          <Card className="p-12 text-center">
            <div className="max-w-sm mx-auto">
              <div className="bg-gray-100 rounded-full p-4 w-16 h-16 mx-auto mb-4">
                <User className="text-gray-400 h-8 w-8" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Application Data Found</h3>
              <p className="text-secondary mb-6">No application records found for the entered student number. Please verify the student number and try again.</p>
              <Button
                onClick={() => {
                  setShowApplicationResults(false);
                  form.reset();
                }}
                className="bg-primary hover:bg-primary-dark"
              >
                Try Another Search
              </Button>
            </div>
          </Card>
        )}

        {/* Empty State - Correspondence */}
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

        {/* Empty State - Grades */}
        {showGradesResults && gradesResults.length === 0 && (
          <Card className="p-12 text-center">
            <div className="max-w-sm mx-auto">
              <div className="bg-gray-100 rounded-full p-4 w-16 h-16 mx-auto mb-4">
                <BookOpen className="text-gray-400 h-8 w-8" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Grades Found</h3>
              <p className="text-secondary mb-6">No course grades found for the entered student number. Please verify the student number and try again.</p>
              <Button 
                onClick={() => {
                  setShowGradesResults(false);
                  form.reset();
                }}
                className="bg-primary hover:bg-primary-dark"
                data-testid="button-try-another-grades-search"
              >
                Try Another Search
              </Button>
            </div>
          </Card>
        )}

        {/* Empty State - Transactions */}
        {showTransactionsResults && transactionsResults.length === 0 && (
          <Card className="p-12 text-center">
            <div className="max-w-sm mx-auto">
              <div className="bg-gray-100 rounded-full p-4 w-16 h-16 mx-auto mb-4">
                <Receipt className="text-gray-400 h-8 w-8" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Transactions Found</h3>
              <p className="text-secondary mb-6">No transaction records found for the entered student number. Please verify the student number and try again.</p>
              <Button 
                onClick={() => {
                  setShowTransactionsResults(false);
                  form.reset();
                }}
                className="bg-primary hover:bg-primary-dark"
                data-testid="button-try-another-transactions-search"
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
