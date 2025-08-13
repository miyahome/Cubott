import { Button } from "@/components/ui/button";

interface JobCardPrintProps {
  jobCard: {
    jobCardNumber: string;
    customerName: string;
    customerPhone?: string;
    customerVillage?: string;
    vehicleModel: string;
    chassisNumber?: string;
    engineNumber?: string;
    meterReading?: number;
    serviceType: string;
    maintenanceType: string;
    complaints: string[];
    technicianName: string;
    createdAt: string;
  };
}

export function JobCardPrint({ jobCard }: JobCardPrintProps) {
  const printJobCard = () => {
    window.print();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  return (
    <div className="print-container">
      {/* Print styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-container,
          .print-container * {
            visibility: visible;
          }
          .print-container {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: white;
            font-size: 12px;
          }
          .no-print {
            display: none !important;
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
      <div className="bg-white p-6 max-w-4xl mx-auto border border-gray-300">
        {/* Header */}
        <div className="text-center border-b-2 border-black pb-4 mb-6">
          <h1 className="text-2xl font-bold">YANG MOTORS</h1>
          <p className="text-sm">Agricultural Machinery Service Center</p>
          <p className="text-xs text-gray-600">Service Job Card</p>
        </div>

        {/* Job Card Details */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <p><strong>Job Card No:</strong> {jobCard.jobCardNumber}</p>
            <p><strong>Date:</strong> {formatDate(jobCard.createdAt)}</p>
            <p><strong>Prepared By:</strong> Admin</p>
            <p><strong>Technician:</strong> {jobCard.technicianName}</p>
          </div>
          <div className="text-right">
            <div className="border border-black p-2">
              <p className="text-xs">For Office Use Only</p>
              <div className="grid grid-cols-2 gap-2 mt-2">
                <div className="border border-gray-400 h-4"></div>
                <div className="border border-gray-400 h-4"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Details */}
        <div className="mb-6">
          <h3 className="font-bold border-b border-black mb-2">CUSTOMER DETAILS</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p><strong>Name:</strong> {jobCard.customerName}</p>
              <p><strong>Village:</strong> {jobCard.customerVillage || "N/A"}</p>
              <p><strong>Phone:</strong> {jobCard.customerPhone || "N/A"}</p>
            </div>
            <div>
              <p><strong>Last Service Date:</strong> N/A</p>
            </div>
          </div>
        </div>

        {/* Machine Details */}
        <div className="mb-6">
          <h3 className="font-bold border-b border-black mb-2">MACHINE DETAILS</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p><strong>Engine No:</strong> {jobCard.engineNumber || "N/A"}</p>
              <p><strong>Chassis No:</strong> {jobCard.chassisNumber || "N/A"}</p>
              <p><strong>Track No:</strong> N/A</p>
              <p><strong>Battery No:</strong> N/A</p>
            </div>
            <div>
              <p><strong>Meter Reading:</strong> {jobCard.meterReading || "N/A"}</p>
              <p><strong>Meter Seal Available:</strong> ☐ Yes ☐ No</p>
              <p><strong>Fuel Tank Level:</strong> ___/10</p>
              <p><strong>Side Doors Hand Over:</strong> ☐ Yes ☐ No</p>
              <p><strong>Tool Box Hand Over:</strong> ☐ Yes ☐ No</p>
              <p><strong>HP:</strong> {jobCard.vehicleModel}</p>
            </div>
          </div>
        </div>

        {/* Service Details */}
        <div className="mb-6">
          <h3 className="font-bold border-b border-black mb-2">SERVICE</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p><strong>Type of Service:</strong> {jobCard.serviceType}</p>
              <p><strong>Type of Maintenance:</strong> {jobCard.maintenanceType}</p>
            </div>
            <div>
              <p><strong>Video Taken:</strong> ☐ Yes ☐ No</p>
            </div>
          </div>
        </div>

        {/* Complaints Reported */}
        <div className="mb-6">
          <h3 className="font-bold border-b border-black mb-2">COMPLAINTS REPORTED</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <p><strong>Cutter Bar Section:</strong> ________________</p>
            <p><strong>Feeder Box Section:</strong> ________________</p>
            <p><strong>Threshing Section:</strong> ________________</p>
            <p><strong>Sieve Box and Augers:</strong> ________________</p>
            <p><strong>Grain Tank and Augers:</strong> ________________</p>
            <p><strong>Chassis Section:</strong> ________________</p>
            <p><strong>Engine Section:</strong> ________________</p>
            <p><strong>Body Parts:</strong> ________________</p>
          </div>
          <p className="mt-2"><strong>Others:</strong> {jobCard.complaints.join(", ") || "________________"}</p>
        </div>

        {/* Terms & Conditions */}
        <div className="mb-6">
          <h3 className="font-bold border-b border-black mb-2">TERMS & CONDITIONS</h3>
          <div className="text-xs space-y-1">
            <p>• Work authorized by customer with own cost for additional spares/materials</p>
            <p>• No responsibility for damages due to natural causes or unforeseen risks</p>
            <p>• Estimates may vary depending on job</p>
            <p>• Welding, machining, etc. not included in estimate</p>
            <p>• Advance payment required for major parts</p>
            <p>• Delivery only after full payment</p>
            <p>• Rs 500/day applicable if vehicle is not picked up after 2 free days post-service completion</p>
          </div>
        </div>

        {/* Signatures */}
        <div className="grid grid-cols-2 gap-8 mt-8">
          <div className="text-center">
            <div className="border-t border-black pt-2">
              <p className="text-sm font-bold">Job Card Maker</p>
            </div>
          </div>
          <div className="text-center">
            <div className="border-t border-black pt-2">
              <p className="text-sm font-bold">Customer Signature</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 pt-4 border-t border-gray-300">
          <p className="text-xs text-gray-600">
            This is a computer generated job card. For any queries, contact Yang Motors Service Center.
          </p>
        </div>
      </div>
    </div>
  );
}