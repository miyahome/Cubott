import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";

interface ComprehensiveJobCardPrintProps {
  jobCard: {
    id: string;
    serviceRequestId: string;
    ticketNumber: string;
    customerName: string;
    customerPhone?: string;
    customerVillage?: string;
    vehicleModel: string;
    chassisNumber?: string;
    engineNumber?: string;
    batteryNumber?: string;
    hp?: string;
    meterReading?: number;
    lastServiceDate?: string;
    serviceType?: string;
    maintenanceType?: string;
    issuesReported: string;
    technicianName: string;
    supervisorName?: string;
    createdAt: string;
    // Machine details
    trackNumber?: string;
    fuelTankLevel?: string;
    meterSealAvailable?: boolean;
    sideDoorsHandOver?: boolean;
    toolBoxHandOver?: boolean;
    videoTaken?: boolean;
    // Complaint sections (both camelCase and snake_case to handle different data sources)
    cutterBarSection?: string;
    cutter_bar_section?: string;
    feederBoxSection?: string;
    feeder_box_section?: string;
    threshingSection?: string;
    threshing_section?: string;
    sieveBoxAndAugers?: string;
    sieve_box_and_augers?: string;
    grainTankAndAugers?: string;
    grain_tank_and_augers?: string;
    chassisSection?: string;
    chassis_section?: string;
    engineSection?: string;
    engine_section?: string;
    bodyParts?: string;
    body_parts?: string;
    otherComplaints?: string;
    other_complaints?: string;
    partsUsage?: string;
  };
}

export function ComprehensiveJobCardPrint({ jobCard }: ComprehensiveJobCardPrintProps) {
  const printJobCard = () => {
    // Debug: Log what's about to be printed
    console.log('Print Debug - Full jobCard data:', jobCard);
    console.log('Print Debug - Complaint fields check:', {
      cutter_bar_section: jobCard.cutter_bar_section,
      cutterBarSection: jobCard.cutterBarSection,
      feeder_box_section: jobCard.feeder_box_section,
      feederBoxSection: jobCard.feederBoxSection,
      other_complaints: jobCard.other_complaints,
      otherComplaints: jobCard.otherComplaints
    });
    console.log('Print Debug - Issues parsed:', issuesArray);
    console.log('Print Debug - Parts parsed:', partsArray);
    console.log('Print Debug - Work logs:', workLogs);
    
    // Small delay to ensure all content is rendered
    setTimeout(() => {
      window.print();
    }, 100);
  };

  // Fetch work logs for this service request
  const { data: workLogs = [], isLoading: workLogsLoading } = useQuery({
    queryKey: ["/api/technician-logs/request", jobCard.serviceRequestId],
  }) as { data: any[], isLoading: boolean };

  // Parse issues from JSON string if needed
  let issuesArray = [];
  try {
    if (typeof jobCard.issuesReported === 'string') {
      if (jobCard.issuesReported.startsWith('[')) {
        issuesArray = JSON.parse(jobCard.issuesReported);
      } else {
        issuesArray = [jobCard.issuesReported];
      }
    } else {
      issuesArray = jobCard.issuesReported || [];
    }
  } catch (error) {
    console.warn('Error parsing issuesReported:', error);
    issuesArray = typeof jobCard.issuesReported === 'string' ? [jobCard.issuesReported] : [];
  }

  // Parse parts usage from JSON string if needed
  let partsArray = [];
  try {
    if (jobCard.partsUsage) {
      if (typeof jobCard.partsUsage === 'string') {
        if (jobCard.partsUsage.trim() && jobCard.partsUsage !== '[]') {
          partsArray = JSON.parse(jobCard.partsUsage);
        }
      } else {
        partsArray = jobCard.partsUsage;
      }
    }
  } catch (error) {
    console.warn('Error parsing partsUsage:', error);
    partsArray = [];
  }

  console.log('Print Debug - jobCard.partsUsage:', jobCard.partsUsage);
  console.log('Print Debug - partsArray:', partsArray);
  console.log('Print Debug - workLogs:', workLogs);

  return (
    <div className="print-container">
      {/* Print styles */}
      <style>{`
        @media print {
          @page {
            margin: 0.75in;
            size: A4 portrait;
          }
          
          html, body {
            height: auto !important;
            overflow: visible !important;
            background: white !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          
          body * {
            visibility: hidden;
          }
          
          .print-container, 
          .print-container * {
            visibility: visible;
          }
          
          .print-container {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            height: auto !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 20px !important;
            background: white !important;
            font-size: 12px !important;
            line-height: 1.4 !important;
            color: black !important;
          }
          
          .no-print {
            display: none !important;
            visibility: hidden !important;
          }
          
          /* Reset all flex and grid layouts for print */
          .grid {
            display: block !important;
          }
          
          .grid > div {
            display: block !important;
            margin-bottom: 10px !important;
          }
          
          .flex {
            display: block !important;
          }
          
          /* Tables */
          table {
            width: 100% !important;
            border-collapse: collapse !important;
            margin: 10px 0 !important;
          }
          
          th, td {
            border: 1px solid black !important;
            padding: 8px !important;
            text-align: left !important;
          }
          
          th {
            background-color: #f0f0f0 !important;
            font-weight: bold !important;
          }
          
          /* Headers and sections */
          h1, h2, h3 {
            color: black !important;
            margin: 15px 0 10px 0 !important;
            page-break-after: avoid !important;
          }
          
          /* Borders */
          .border, .border-b, .border-t, .border-l, .border-r,
          .border-gray-300, .border-gray-800 {
            border-color: black !important;
            border-width: 1px !important;
          }
          
          .border-b-2, .border-gray-800 {
            border-bottom: 2px solid black !important;
          }
          
          /* Spacing */
          .mb-6 {
            margin-bottom: 20px !important;
          }
          
          .mb-4 {
            margin-bottom: 15px !important;
          }
          
          .mb-3 {
            margin-bottom: 10px !important;
          }
          
          /* Text */
          p, div, span {
            color: black !important;
          }
          
          .text-sm {
            font-size: 11px !important;
          }
          
          .text-xs {
            font-size: 10px !important;
          }
          
          /* Signature section */
          .signature-line {
            border-bottom: 1px solid black !important;
            height: 40px !important;
            margin-bottom: 5px !important;
          }
        }
      `}</style>

      {/* Print Button */}
      <div className="no-print mb-4">
        <Button onClick={printJobCard}>
          Print Job Card
        </Button>
      </div>

      {/* Job Card Content */}
      <div className="bg-white p-8 print:p-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6 border-b-2 border-gray-800 pb-4">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">SERVICE JOB CARD</h1>
          <div className="flex justify-between items-center">
            <div className="text-left">
              <p className="text-sm"><strong>Service Request No:</strong> {jobCard.ticketNumber}</p>
              <p className="text-sm"><strong>Date:</strong> {new Date(jobCard.createdAt).toLocaleDateString()}</p>
            </div>
            <div className="text-right">
              <p className="text-sm"><strong>Prepared by:</strong> {jobCard.supervisorName || 'N/A'}</p>
            </div>
          </div>
        </div>

        {/* Customer and Vehicle Information */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div>
            <h3 className="font-semibold text-gray-800 mb-3 border-b border-gray-300 pb-1">CUSTOMER INFORMATION</h3>
            <div className="space-y-2 text-sm">
              <p><strong>Name:</strong> {jobCard.customerName}</p>
              <p><strong>Phone:</strong> {jobCard.customerPhone || 'Not provided'}</p>
              <p><strong>Village:</strong> {jobCard.customerVillage || 'Not provided'}</p>
            </div>
          </div>
          
          <div>
            <h3 className="font-semibold text-gray-800 mb-3 border-b border-gray-300 pb-1">VEHICLE INFORMATION</h3>
            <div className="space-y-2 text-sm">
              <p><strong>Model:</strong> {jobCard.vehicleModel}</p>
              <p><strong>Chassis No:</strong> {jobCard.chassisNumber}</p>
              <p><strong>Engine No:</strong> {jobCard.engineNumber || 'Not provided'}</p>
              <p><strong>Battery No:</strong> {jobCard.batteryNumber || 'Not provided'}</p>
              <p><strong>HP:</strong> {jobCard.hp || 'Not provided'}</p>
              <p><strong>Meter Reading:</strong> {jobCard.meterReading ? `${jobCard.meterReading} km` : 'Not provided'}</p>
              <p><strong>Last Service:</strong> {jobCard.lastServiceDate ? new Date(jobCard.lastServiceDate).toLocaleDateString() : 'Not provided'}</p>
            </div>
          </div>
        </div>

        {/* Service Information */}
        <div className="mb-6">
          <h3 className="font-semibold text-gray-800 mb-3 border-b border-gray-300 pb-1">SERVICE INFORMATION</h3>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <p><strong>Service Type:</strong> {jobCard.serviceType || 'Standard'}</p>
            <p><strong>Maintenance Type:</strong> {jobCard.maintenanceType || 'Corrective'}</p>
            <p><strong>Assigned Technician:</strong> {jobCard.technicianName}</p>
          </div>
        </div>

        {/* Machine Handover Details */}
        <div className="mb-6">
          <h3 className="font-semibold text-gray-800 mb-3 border-b border-gray-300 pb-1">MACHINE HANDOVER DETAILS</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p><strong>Track Number:</strong> {jobCard.trackNumber || 'Not provided'}</p>
              <p><strong>Fuel Tank Level:</strong> {jobCard.fuelTankLevel || 'Not provided'}</p>
            </div>
            <div className="space-y-1">
              <p><strong>Meter Seal Available:</strong> {jobCard.meterSealAvailable ? '✓ Yes' : '✗ No'}</p>
              <p><strong>Side Doors Hand Over:</strong> {jobCard.sideDoorsHandOver ? '✓ Yes' : '✗ No'}</p>
              <p><strong>Tool Box Hand Over:</strong> {jobCard.toolBoxHandOver ? '✓ Yes' : '✗ No'}</p>
              <p><strong>Video Taken:</strong> {jobCard.videoTaken ? '✓ Yes' : '✗ No'}</p>
            </div>
          </div>
        </div>

        {/* Issues Reported */}
        <div className="mb-6">
          <h3 className="font-semibold text-gray-800 mb-3 border-b border-gray-300 pb-1">ISSUES REPORTED</h3>
          <div className="text-sm">
            {issuesArray.length > 0 ? (
              <ul className="list-disc list-inside space-y-1">
                {issuesArray.map((issue: string, index: number) => (
                  <li key={index}>{issue}</li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 italic">No issues reported</p>
            )}
          </div>
        </div>

        {/* Complaints by Section */}
        <div className="mb-6">
          <h3 className="font-semibold text-gray-800 mb-3 border-b border-gray-300 pb-1">COMPLAINTS BY SECTION</h3>
          <div className="text-sm">
            {/* Always show all sections for debugging, with fallback content */}
            <div className="mb-2">
              <p><strong>Cutter Bar Section:</strong> {jobCard.cutter_bar_section || jobCard.cutterBarSection || 'No complaints reported'}</p>
            </div>
            <div className="mb-2">
              <p><strong>Feeder Box Section:</strong> {jobCard.feeder_box_section || jobCard.feederBoxSection || 'No complaints reported'}</p>
            </div>
            <div className="mb-2">
              <p><strong>Threshing Section:</strong> {jobCard.threshing_section || jobCard.threshingSection || 'No complaints reported'}</p>
            </div>
            <div className="mb-2">
              <p><strong>Sieve Box and Augers:</strong> {jobCard.sieve_box_and_augers || jobCard.sieveBoxAndAugers || 'No complaints reported'}</p>
            </div>
            <div className="mb-2">
              <p><strong>Grain Tank and Augers:</strong> {jobCard.grain_tank_and_augers || jobCard.grainTankAndAugers || 'No complaints reported'}</p>
            </div>
            <div className="mb-2">
              <p><strong>Chassis Section:</strong> {jobCard.chassis_section || jobCard.chassisSection || 'No complaints reported'}</p>
            </div>
            <div className="mb-2">
              <p><strong>Engine Section:</strong> {jobCard.engine_section || jobCard.engineSection || 'No complaints reported'}</p>
            </div>
            <div className="mb-2">
              <p><strong>Body Parts:</strong> {jobCard.body_parts || jobCard.bodyParts || 'No complaints reported'}</p>
            </div>
            <div className="mt-3">
              <p><strong>Other Complaints:</strong> {jobCard.other_complaints || jobCard.otherComplaints || 'No complaints reported'}</p>
            </div>
            
            {/* Debug information - will be hidden in print */}

          </div>
        </div>

        {/* Work Description Section */}
        <div className="mb-6">
          <h3 className="font-semibold text-gray-800 mb-3 border-b border-gray-300 pb-1">WORK PERFORMED</h3>
          <div className="border border-gray-300 p-4 min-h-[100px]">
            {workLogsLoading ? (
              <div className="text-center py-4">
                <p className="text-gray-500">Loading work logs...</p>
              </div>
            ) : workLogs.length > 0 ? (
              <div className="space-y-4">
                {workLogs.map((log: any, index: number) => (
                  <div key={log.id || index} className="border-b border-gray-200 pb-3 last:border-b-0">
                    <div className="grid grid-cols-4 gap-4 text-sm mb-2">
                      <div>
                        <p><strong>Date:</strong> {new Date(log.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p><strong>Time Spent:</strong> {(log.timeSpent / 60).toFixed(1)} hours</p>
                      </div>
                      <div>
                        <p><strong>Technician:</strong> {jobCard.technicianName}</p>
                      </div>
                      <div>
                        <p><strong>Log #{index + 1}</strong></p>
                      </div>
                    </div>
                    <div>
                      <p className="font-medium mb-1">Work Description:</p>
                      <p className="text-sm text-gray-700 bg-gray-50 p-2 rounded">
                        {log.workDescription || 'No description provided'}
                      </p>
                    </div>
                  </div>
                ))}
                <div className="mt-3 pt-3 border-t border-gray-300">
                  <p className="font-semibold text-sm">
                    <strong>Total Hours Worked:</strong> {(workLogs.reduce((total: number, log: any) => total + (log.timeSpent || 0), 0) / 60).toFixed(1)} hours
                  </p>
                </div>
              </div>
            ) : (
              <div>
                <div className="grid grid-cols-4 gap-4 text-sm mb-4">
                  <div>
                    <p><strong>Start Time:</strong> ___________</p>
                  </div>
                  <div>
                    <p><strong>End Time:</strong> ___________</p>
                  </div>
                  <div>
                    <p><strong>Total Hours:</strong> ___________</p>
                  </div>
                  <div>
                    <p><strong>Date:</strong> ___________</p>
                  </div>
                </div>
                <div>
                  <p className="font-medium mb-2">Work Description:</p>
                  <div className="border-b border-gray-300 mb-2 h-6"></div>
                  <div className="border-b border-gray-300 mb-2 h-6"></div>
                  <div className="border-b border-gray-300 mb-2 h-6"></div>
                  <div className="border-b border-gray-300 mb-2 h-6"></div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Parts Used Section */}
        <div className="mb-6">
          <h3 className="font-semibold text-gray-800 mb-3 border-b border-gray-300 pb-1">PARTS USED</h3>
          <table className="w-full border border-gray-300 text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="border border-gray-300 p-2 text-left">Part Number</th>
                <th className="border border-gray-300 p-2 text-left">Part Name</th>
                <th className="border border-gray-300 p-2 text-left">Quantity</th>
              </tr>
            </thead>
            <tbody>
              {partsArray.length > 0 ? (
                partsArray.map((part: any, index: number) => (
                  <tr key={index}>
                    <td className="border border-gray-300 p-2">{part.partNumber || ''}</td>
                    <td className="border border-gray-300 p-2">{part.partName || ''}</td>
                    <td className="border border-gray-300 p-2">{part.quantity || 0}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="border border-gray-300 p-2 text-center italic text-gray-500" colSpan={3}>
                    No parts used
                  </td>
                </tr>
              )}
              {/* Add empty rows if less than 4 parts */}
              {partsArray.length < 4 && Array.from({ length: 4 - partsArray.length }).map((_, index) => (
                <tr key={`empty-${index}`}>
                  <td className="border border-gray-300 p-2 h-8"></td>
                  <td className="border border-gray-300 p-2 h-8"></td>
                  <td className="border border-gray-300 p-2 h-8"></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Signatures */}
        <div className="mt-8 pt-6 border-t border-gray-300">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px' }}>
            <div style={{ textAlign: 'center', flex: 1 }}>
              <div className="signature-line border-b border-gray-400 mb-2" style={{ height: '40px', borderBottom: '1px solid #666' }}></div>
              <p className="text-sm font-semibold">Technician Signature</p>
              <p className="text-xs text-gray-600">Date: ___________</p>
            </div>
            <div style={{ textAlign: 'center', flex: 1 }}>
              <div className="signature-line border-b border-gray-400 mb-2" style={{ height: '40px', borderBottom: '1px solid #666' }}></div>
              <p className="text-sm font-semibold">Supervisor Signature</p>
              <p className="text-xs text-gray-600">Date: ___________</p>
            </div>
            <div style={{ textAlign: 'center', flex: 1 }}>
              <div className="signature-line border-b border-gray-400 mb-2" style={{ height: '40px', borderBottom: '1px solid #666' }}></div>
              <p className="text-sm font-semibold">Customer Signature</p>
              <p className="text-xs text-gray-600">Date: ___________</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}